// controllers/adminController.js
const asyncHandler = require("../utils/asyncHandler");
const authService = require("../services/authService");
const bookingService = require("../services/bookingService");
const settingsService = require("../services/settingsService");
const servicesService = require("../services/servicesService");
const { ValidationError } = require("../utils/errors");
const { isValidDateFormat, isValidTimeFormat } = require("../utils/timeUtils");

/** POST /api/admin/login */
const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    throw new ValidationError("Username and password are required.");
  }
  const result = authService.login(username, password);
  res.json({ success: true, data: result });
});

/** POST /api/admin/change-password */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    throw new ValidationError("New password must be at least 6 characters.");
  }
  const result = authService.changePassword(currentPassword, newPassword);
  res.json({ success: true, data: result });
});

/** GET /api/admin/bookings?date=&status=&search= */
const getBookings = asyncHandler(async (req, res) => {
  const { date, status, search } = req.query;
  const bookings = bookingService.getAllBookings({ date, status, search });
  res.json({ success: true, data: bookings });
});

/** GET /api/admin/analytics */
const getAnalytics = asyncHandler(async (req, res) => {
  res.json({ success: true, data: bookingService.getAnalytics() });
});

/** PUT /api/admin/booking/:id */
const updateBooking = asyncHandler(async (req, res) => {
  const updates = { ...req.body };

  if (updates.date && !isValidDateFormat(updates.date)) {
    throw new ValidationError("Invalid date format.");
  }
  if (updates.time && !isValidTimeFormat(updates.time)) {
    throw new ValidationError("Invalid time format.");
  }
  if (updates.status && !["confirmed", "completed", "cancelled", "blocked"].includes(updates.status)) {
    throw new ValidationError("Invalid status value.");
  }

  const booking = await bookingService.updateBooking(req.params.id, updates);
  res.json({ success: true, data: booking });
});

/** DELETE /api/admin/booking/:id */
const deleteBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.deleteBooking(req.params.id);
  res.json({ success: true, data: result });
});

/** POST /api/admin/block-slot */
const blockSlot = asyncHandler(async (req, res) => {
  const { date, time, duration, reason } = req.body;
  if (!isValidDateFormat(date) || !isValidTimeFormat(time)) {
    throw new ValidationError("Valid date and time are required.");
  }
  const block = await bookingService.blockSlot({ date, time, duration, reason });
  res.status(201).json({ success: true, data: block });
});

/** PUT /api/admin/settings */
const updateSettings = asyncHandler(async (req, res) => {
  // Never allow admin credentials to be changed through this generic endpoint.
  const { admin, ...safeUpdates } = req.body;
  const updated = settingsService.updateSettings(safeUpdates);
  const { admin: _omit, ...publicSettings } = updated;
  res.json({ success: true, data: publicSettings });
});

/** GET /api/admin/settings (full settings incl. working hours, for the admin UI) */
const getSettingsAdmin = asyncHandler(async (req, res) => {
  const settings = settingsService.getSettings();
  const { admin, ...rest } = settings;
  res.json({ success: true, data: { ...rest, adminUsername: admin?.username } });
});

/** PUT /api/admin/services - replace the whole services list */
const updateServices = asyncHandler(async (req, res) => {
  const { services } = req.body;
  if (!Array.isArray(services)) {
    throw new ValidationError("services must be an array.");
  }
  for (const s of services) {
    if (!s.id || !s.name || typeof s.price !== "number" || typeof s.duration !== "number") {
      throw new ValidationError("Each service needs id, name, price (number), duration (number).");
    }
  }
  const saved = servicesService.saveAllServices(services);
  res.json({ success: true, data: saved });
});

/** GET /api/admin/export-csv */
const exportCsv = asyncHandler(async (req, res) => {
  const bookings = bookingService.getAllBookings({});
  const header = ["Booking ID", "Customer", "Phone", "Service", "Date", "Time", "Duration", "Price", "Status", "Notes", "Created At"];
  const rows = bookings.map((b) => [
    b.bookingId,
    b.customerName,
    b.phone,
    b.service?.name || "",
    b.date,
    b.time,
    b.duration,
    b.service?.price || 0,
    b.status,
    (b.notes || "").replace(/,/g, ";"),
    b.createdAt,
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="bookings-${Date.now()}.csv"`);
  res.send(csv);
});

module.exports = {
  login,
  changePassword,
  getBookings,
  getAnalytics,
  updateBooking,
  deleteBooking,
  blockSlot,
  updateSettings,
  getSettingsAdmin,
  updateServices,
  exportCsv,
};
