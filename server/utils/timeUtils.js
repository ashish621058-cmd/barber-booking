// utils/timeUtils.js
// Small set of pure helper functions for working with "HH:MM" time strings.
// Kept dependency-free and pure so they're trivial to unit test.

/** Convert "HH:MM" -> minutes since midnight. */
function timeToMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Convert minutes since midnight -> "HH:MM" (zero padded, 24h). */
function minutesToTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (totalMinutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

/** Strict "HH:MM" format check (00-23 : 00-59). */
function isValidTimeFormat(time) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);
}

/** Strict "YYYY-MM-DD" format + real calendar date check. */
function isValidDateFormat(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

/** Returns lowercase weekday name ("monday" ... "sunday") for a YYYY-MM-DD date string. */
function getWeekdayName(dateStr) {
  const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return days[date.getUTCDay()];
}

/** Today's date as "YYYY-MM-DD" in server-local time. */
function todayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = (now.getMonth() + 1).toString().padStart(2, "0");
  const d = now.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Current time as "HH:MM" in server-local time. */
function nowTimeString() {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
}

module.exports = {
  timeToMinutes,
  minutesToTime,
  isValidTimeFormat,
  isValidDateFormat,
  getWeekdayName,
  todayDateString,
  nowTimeString,
};
