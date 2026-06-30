// services/bookingService.js
//
// This is the booking engine. The single most important rule in this whole
// project lives here: TWO CUSTOMERS MUST NEVER BE ABLE TO BOOK THE SAME SLOT.
//
// Because bookings.json is a plain file (no database transactions), two
// near-simultaneous requests could both read "slot is free" before either
// has written its booking, and both would then write - a double booking.
//
// We prevent this with an in-process Mutex (async-mutex). Every write path
// (create, block slot) acquires the SAME lock before reading the file,
// checking availability, and writing. While one request holds the lock, every
// other request attempting to book simply waits its turn. The check and the
// write are therefore atomic relative to each other, eliminating the race.
//
// Note: a Mutex only protects against concurrent requests handled by THIS
// Node process. Since this app is designed to run as a single Node process
// (no clustering) against a single JSON file, that's exactly the guarantee
// we need.

const { Mutex } = require("async-mutex");
const { v4: uuidv4 } = require("uuid");
const { readJSON, writeJSON } = require("../utils/fileStore");
const { getSlotsForDate, isSlotFree } = require("../utils/slotGenerator");
const { getWeekdayName, todayDateString } = require("../utils/timeUtils");
const settingsService = require("./settingsService");
const servicesService = require("./servicesService");
const { ConflictError, NotFoundError, ValidationError } = require("../utils/errors");

const FILE = "bookings.json";
const bookingMutex = new Mutex();

const ACTIVE_STATUSES = new Set(["confirmed", "completed"]); // statuses that occupy a slot
// "cancelled" bookings free up the slot. "blocked" also occupies the slot (admin block).

function getAllBookingsRaw() {
  return readJSON(FILE, []);
}

function getAllBookings({ date, status, phone, search } = {}) {
  let bookings = getAllBookingsRaw();
  if (date) bookings = bookings.filter((b) => b.date === date);
  if (status) bookings = bookings.filter((b) => b.status === status);
  if (phone) bookings = bookings.filter((b) => b.phone.includes(phone));
  if (search) {
    const term = search.toLowerCase();
    bookings = bookings.filter(
      (b) =>
        b.customerName.toLowerCase().includes(term) ||
        b.phone.includes(term) ||
        b.bookingId.toLowerCase().includes(term)
    );
  }
  // Most recent first.
  return bookings.sort((a, b) => (a.date + a.time < b.date + b.time ? 1 : -1));
}

function getBookingById(bookingId) {
  const booking = getAllBookingsRaw().find((b) => b.bookingId === bookingId);
  if (!booking) throw new NotFoundError("Booking not found");
  return booking;
}

/** Bookings on a given date that currently occupy a slot (confirmed/completed/blocked). */
function getOccupyingBookingsForDate(date, allBookings) {
  const bookings = allBookings || getAllBookingsRaw();
  return bookings.filter(
    (b) => b.date === date && (ACTIVE_STATUSES.has(b.status) || b.status === "blocked")
  );
}

/**
 * Compute available slots for a date + service. Read-only, used by the
 * customer-facing "choose a time" screen. The authoritative check still
 * happens again inside createBooking() under the lock.
 */
function getAvailableSlots({ date, serviceId }) {
  const settings = settingsService.getSettings();
  const service = servicesService.getServiceById(serviceId);
  if (!service) throw new NotFoundError("Service not found");

  const weekday = getWeekdayName(date);
  const dayHours = settings.workingHours[weekday];
  const isHoliday = (settings.holidays || []).includes(date);
  const existingBookings = getOccupyingBookingsForDate(date);

  const slots = getSlotsForDate({
    date,
    dayHours,
    interval: settings.slotIntervalMinutes || 30,
    durationMinutes: service.duration,
    existingBookings,
    isHoliday,
  });

  return {
    date,
    service: { id: service.id, name: service.name, duration: service.duration, price: service.price },
    isHoliday,
    closed: !dayHours || dayHours.closed,
    slots,
  };
}

/**
 * Create a new booking. THIS IS THE PROTECTED WRITE PATH.
 *
 * Flow (matches the brief exactly):
 *   acquire lock -> read bookings.json -> check slot -> write or reject -> release lock
 */
async function createBooking(payload) {
  const { customerName, phone, serviceId, date, time, notes } = payload;

  // Validate referenced data exists BEFORE taking the lock (cheap checks first).
  const service = servicesService.getServiceById(serviceId);
  if (!service) throw new NotFoundError("Selected service does not exist");

  const settings = settingsService.getSettings();
  const weekday = getWeekdayName(date);
  const dayHours = settings.workingHours[weekday];
  if (!dayHours || dayHours.closed) {
    throw new ValidationError("The shop is closed on the selected day.");
  }
  if ((settings.holidays || []).includes(date)) {
    throw new ValidationError("The shop is closed for a holiday on the selected date.");
  }

  // ---- CRITICAL SECTION ----
  return bookingMutex.runExclusive(() => {
    const bookings = getAllBookingsRaw(); // fresh read, inside the lock
    const occupying = getOccupyingBookingsForDate(date, bookings);

    const free = isSlotFree({
      slotTime: time,
      durationMinutes: service.duration,
      existingBookings: occupying,
    });

    if (!free) {
      throw new ConflictError("This slot was just booked by someone else. Please pick another time.");
    }

    const booking = {
      bookingId: generateBookingId(),
      customerName: customerName.trim(),
      phone: normalizePhone(phone),
      service: {
        id: service.id,
        name: service.name,
        price: service.price,
      },
      date,
      time,
      duration: service.duration,
      notes: notes ? notes.trim() : "",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    bookings.push(booking);
    writeJSON(FILE, bookings);
    return booking;
  });
  // ---- LOCK RELEASED AUTOMATICALLY BY runExclusive ----
}

/** Admin: block out a time slot (e.g. lunch break, personal appointment). */
async function blockSlot({ date, time, duration = 30, reason }) {
  return bookingMutex.runExclusive(() => {
    const bookings = getAllBookingsRaw();
    const occupying = getOccupyingBookingsForDate(date, bookings);

    const free = isSlotFree({ slotTime: time, durationMinutes: duration, existingBookings: occupying });
    if (!free) throw new ConflictError("That slot overlaps an existing booking or block.");

    const block = {
      bookingId: generateBookingId("BLK"),
      customerName: "Blocked",
      phone: "-",
      service: { id: "blocked", name: reason || "Blocked by admin", price: 0 },
      date,
      time,
      duration,
      notes: reason || "",
      status: "blocked",
      createdAt: new Date().toISOString(),
    };
    bookings.push(block);
    writeJSON(FILE, bookings);
    return block;
  });
}

/** Admin: update a booking (status, time, notes, etc.). Also lock-protected since it can change slot occupancy. */
async function updateBooking(bookingId, updates) {
  return bookingMutex.runExclusive(() => {
    const bookings = getAllBookingsRaw();
    const idx = bookings.findIndex((b) => b.bookingId === bookingId);
    if (idx === -1) throw new NotFoundError("Booking not found");

    const current = bookings[idx];
    const next = { ...current, ...updates };

    // If date/time/duration is changing, re-validate against other bookings.
    const movingSlot =
      (updates.date && updates.date !== current.date) ||
      (updates.time && updates.time !== current.time) ||
      (updates.duration && updates.duration !== current.duration);

    if (movingSlot && next.status !== "cancelled") {
      const others = getOccupyingBookingsForDate(next.date, bookings).filter(
        (b) => b.bookingId !== bookingId
      );
      const free = isSlotFree({
        slotTime: next.time,
        durationMinutes: next.duration,
        existingBookings: others,
      });
      if (!free) throw new ConflictError("The new slot is not available.");
    }

    bookings[idx] = next;
    writeJSON(FILE, bookings);
    return next;
  });
}

async function deleteBooking(bookingId) {
  return bookingMutex.runExclusive(() => {
    const bookings = getAllBookingsRaw();
    const exists = bookings.some((b) => b.bookingId === bookingId);
    if (!exists) throw new NotFoundError("Booking not found");
    const filtered = bookings.filter((b) => b.bookingId !== bookingId);
    writeJSON(FILE, filtered);
    return { bookingId };
  });
}

function generateBookingId(prefix = "BK") {
  // Short, human-readable, unique enough: prefix + date compact + random suffix.
  const suffix = uuidv4().split("-")[0].toUpperCase();
  return `${prefix}-${suffix}`;
}

function normalizePhone(phone) {
  return phone.replace(/[\s-]/g, "").replace(/^(\+?91|0)/, "");
}

/** Simple counts for the admin dashboard "today" view + basic analytics. */
function getAnalytics() {
  const bookings = getAllBookingsRaw();
  const today = todayDateString();
  const todayBookings = bookings.filter((b) => b.date === today && b.status !== "cancelled");
  const upcoming = bookings.filter((b) => b.date > today && b.status === "confirmed");
  const completed = bookings.filter((b) => b.status === "completed");
  const cancelled = bookings.filter((b) => b.status === "cancelled");

  const revenue = completed.reduce((sum, b) => sum + (b.service?.price || 0), 0);

  const byService = {};
  for (const b of bookings) {
    if (b.status === "cancelled" || b.status === "blocked") continue;
    const name = b.service?.name || "Unknown";
    byService[name] = (byService[name] || 0) + 1;
  }

  return {
    todayCount: todayBookings.length,
    upcomingCount: upcoming.length,
    completedCount: completed.length,
    cancelledCount: cancelled.length,
    totalRevenue: revenue,
    bookingsByService: byService,
  };
}

module.exports = {
  getAllBookings,
  getBookingById,
  getAvailableSlots,
  createBooking,
  blockSlot,
  updateBooking,
  deleteBooking,
  getAnalytics,
};
