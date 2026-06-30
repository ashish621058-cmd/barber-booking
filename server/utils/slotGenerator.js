// utils/slotGenerator.js
// Generates bookable time slots for a given date based on shop working hours,
// existing bookings, and service duration. This is pure logic with no I/O so it
// can be unit tested in isolation.

const {
  timeToMinutes,
  minutesToTime,
  todayDateString,
  nowTimeString,
} = require("./timeUtils");

/**
 * Generate every raw slot start time between open and close, stepping by `interval` minutes.
 * A slot is only included if the service can FULLY finish before closing time.
 */
function generateRawSlots(open, close, interval, durationMinutes) {
  const openMins = timeToMinutes(open);
  const closeMins = timeToMinutes(close);
  const slots = [];

  for (
    let t = openMins;
    t + durationMinutes <= closeMins;
    t += interval
  ) {
    slots.push(minutesToTime(t));
  }
  return slots;
}

/**
 * Given a slot start time + duration, return the list of "interval steps" it occupies.
 * E.g. start=10:00 duration=60 interval=30 -> ["10:00", "10:30"]
 * This is what gets blocked/checked against other bookings.
 */
function getOccupiedSteps(startTime, durationMinutes, interval) {
  const startMins = timeToMinutes(startTime);
  const steps = [];
  for (let t = startMins; t < startMins + durationMinutes; t += interval) {
    steps.push(minutesToTime(t));
  }
  return steps;
}

/**
 * Returns true if two [start, start+duration) ranges overlap at all (in minutes).
 */
function rangesOverlap(startA, durationA, startB, durationB) {
  const aStart = timeToMinutes(startA);
  const aEnd = aStart + durationA;
  const bStart = timeToMinutes(startB);
  const bEnd = bStart + durationB;
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Core availability calculator.
 *
 * @param {object} params
 * @param {string} params.date - "YYYY-MM-DD"
 * @param {object} params.dayHours - { closed, open, close } for that weekday
 * @param {number} params.interval - slot interval in minutes
 * @param {number} params.durationMinutes - duration of the service being booked
 * @param {Array}  params.existingBookings - bookings already on this date (status != cancelled)
 * @param {boolean} params.isHoliday
 * @returns {Array<{ time: string, available: boolean }>}
 */
function getSlotsForDate({
  date,
  dayHours,
  interval,
  durationMinutes,
  existingBookings,
  isHoliday,
}) {
  if (isHoliday || !dayHours || dayHours.closed) {
    return [];
  }

  const rawSlots = generateRawSlots(
    dayHours.open,
    dayHours.close,
    interval,
    durationMinutes
  );

  const isToday = date === todayDateString();
  const nowMins = isToday ? timeToMinutes(nowTimeString()) : -1;

  return rawSlots.map((slotTime) => {
    // Disable past slots for today.
    if (isToday && timeToMinutes(slotTime) <= nowMins) {
      return { time: slotTime, available: false, reason: "past" };
    }

    const conflict = existingBookings.some((b) =>
      rangesOverlap(slotTime, durationMinutes, b.time, b.duration)
    );

    return {
      time: slotTime,
      available: !conflict,
      reason: conflict ? "booked" : null,
    };
  });
}

/**
 * Checks whether a specific requested slot (start + duration) is free,
 * given the bookings already on that date. Used at write-time inside the mutex
 * to make the final authoritative decision (defense in depth vs. the read above).
 */
function isSlotFree({ slotTime, durationMinutes, existingBookings }) {
  return !existingBookings.some((b) =>
    rangesOverlap(slotTime, durationMinutes, b.time, b.duration)
  );
}

module.exports = {
  generateRawSlots,
  getOccupiedSteps,
  rangesOverlap,
  getSlotsForDate,
  isSlotFree,
};
