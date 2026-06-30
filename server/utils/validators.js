// utils/validators.js
// Centralised validation helpers used by controllers before any business logic runs.

const { isValidDateFormat, isValidTimeFormat, todayDateString } = require("./timeUtils");

/** Indian-style phone validation: 10 digits, optionally prefixed with +91 / 91 / 0. */
function isValidPhone(phone) {
  if (typeof phone !== "string") return false;
  const cleaned = phone.replace(/[\s-]/g, "");
  return /^(\+?91|0)?[6-9]\d{9}$/.test(cleaned);
}

function isNonEmptyString(value, maxLen = 200) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLen;
}

/**
 * Validates a new booking payload.
 * Returns { valid: boolean, errors: string[] }
 */
function validateBookingPayload(body, advanceBookingDays = 30) {
  const errors = [];
  const { customerName, phone, serviceId, date, time, notes } = body;

  if (!isNonEmptyString(customerName, 80)) {
    errors.push("Customer name is required (max 80 characters).");
  }

  if (!isValidPhone(phone)) {
    errors.push("Enter a valid 10-digit phone number.");
  }

  if (!isNonEmptyString(serviceId, 50)) {
    errors.push("A service must be selected.");
  }

  if (!isValidDateFormat(date)) {
    errors.push("Date must be in YYYY-MM-DD format and a real calendar date.");
  } else {
    const today = todayDateString();
    if (date < today) {
      errors.push("Date cannot be in the past.");
    }
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + advanceBookingDays);
    const maxDateStr = maxDate.toISOString().slice(0, 10);
    if (date > maxDateStr) {
      errors.push(`Bookings can only be made up to ${advanceBookingDays} days in advance.`);
    }
  }

  if (!isValidTimeFormat(time)) {
    errors.push("Time must be in HH:MM 24-hour format.");
  }

  if (notes !== undefined && notes !== null) {
    if (typeof notes !== "string" || notes.length > 300) {
      errors.push("Notes must be plain text under 300 characters.");
    }
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { isValidPhone, isNonEmptyString, validateBookingPayload };
