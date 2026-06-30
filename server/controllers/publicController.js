// controllers/publicController.js
const asyncHandler = require("../utils/asyncHandler");
const servicesService = require("../services/servicesService");
const settingsService = require("../services/settingsService");
const bookingService = require("../services/bookingService");
const { validateBookingPayload } = require("../utils/validators");
const { isValidDateFormat } = require("../utils/timeUtils");
const { ValidationError } = require("../utils/errors");

/** GET /api/services */
const getServices = asyncHandler(async (req, res) => {
  const services = servicesService.getAllServices();
  res.json({ success: true, data: services });
});

/** GET /api/shop-info - everything the home page needs in one call */
const getShopInfo = asyncHandler(async (req, res) => {
  const settings = settingsService.getSettings();
  // Never leak the password hash to the public.
  const { admin, ...publicSettings } = settings;
  res.json({ success: true, data: publicSettings });
});

/** GET /api/available-slots?date=YYYY-MM-DD&serviceId=haircut */
const getAvailableSlots = asyncHandler(async (req, res) => {
  const { date, serviceId } = req.query;

  if (!isValidDateFormat(date)) {
    throw new ValidationError("A valid date (YYYY-MM-DD) is required.");
  }
  if (!serviceId) {
    throw new ValidationError("serviceId is required.");
  }

  const result = bookingService.getAvailableSlots({ date, serviceId });
  res.json({ success: true, data: result });
});

/** POST /api/book */
const createBooking = asyncHandler(async (req, res) => {
  const settings = settingsService.getSettings();
  const { valid, errors } = validateBookingPayload(req.body, settings.advanceBookingDays || 30);
  if (!valid) {
    throw new ValidationError("Please fix the highlighted fields.", errors);
  }

  const booking = await bookingService.createBooking(req.body);
  res.status(201).json({ success: true, data: booking });
});

/** GET /api/booking/:id */
const getBookingById = asyncHandler(async (req, res) => {
  const booking = bookingService.getBookingById(req.params.id);
  res.json({ success: true, data: booking });
});

module.exports = {
  getServices,
  getShopInfo,
  getAvailableSlots,
  createBooking,
  getBookingById,
};
