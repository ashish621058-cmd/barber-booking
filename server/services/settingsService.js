// services/settingsService.js
const { readJSON, writeJSON } = require("../utils/fileStore");

const FILE = "settings.json";

function getSettings() {
  return readJSON(FILE);
}

function updateSettings(partial) {
  const current = getSettings();
  // Shallow + nested merge for the known nested objects we allow editing.
  const updated = {
    ...current,
    ...partial,
    workingHours: partial.workingHours
      ? { ...current.workingHours, ...partial.workingHours }
      : current.workingHours,
    admin: partial.admin ? { ...current.admin, ...partial.admin } : current.admin,
  };
  writeJSON(FILE, updated);
  return updated;
}

function isHoliday(dateStr) {
  const settings = getSettings();
  return (settings.holidays || []).includes(dateStr);
}

function addHoliday(dateStr) {
  const settings = getSettings();
  const holidays = new Set(settings.holidays || []);
  holidays.add(dateStr);
  return updateSettings({ holidays: Array.from(holidays).sort() });
}

function removeHoliday(dateStr) {
  const settings = getSettings();
  const holidays = (settings.holidays || []).filter((d) => d !== dateStr);
  return updateSettings({ holidays });
}

module.exports = {
  getSettings,
  updateSettings,
  isHoliday,
  addHoliday,
  removeHoliday,
};
