// services/authService.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const settingsService = require("./settingsService");
const { UnauthorizedError } = require("../utils/errors");

const DEFAULT_ADMIN_PASSWORD = "admin123";
const JWT_SECRET = process.env.JWT_SECRET || "dev_only_secret_change_me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "12h";

/**
 * On first server start, settings.json has admin.passwordHash = null.
 * We generate a real bcrypt hash for the default password so the shop owner
 * can log in immediately, then print the credentials once to the console.
 */
function ensureAdminPasswordIsSet() {
  const settings = settingsService.getSettings();
  if (!settings.admin || !settings.admin.passwordHash) {
    const hash = bcrypt.hashSync(DEFAULT_ADMIN_PASSWORD, 10);
    settingsService.updateSettings({
      admin: { username: settings.admin?.username || "admin", passwordHash: hash },
    });
    console.log("\n========================================");
    console.log(" First run detected: default admin login created");
    console.log(`   Username: ${settings.admin?.username || "admin"}`);
    console.log(`   Password: ${DEFAULT_ADMIN_PASSWORD}`);
    console.log(" Please change this from the Admin > Settings page.");
    console.log("========================================\n");
  }
}

function login(username, password) {
  const settings = settingsService.getSettings();
  const admin = settings.admin || {};

  if (username !== admin.username) {
    throw new UnauthorizedError("Invalid username or password");
  }

  const matches = bcrypt.compareSync(password, admin.passwordHash || "");
  if (!matches) {
    throw new UnauthorizedError("Invalid username or password");
  }

  const token = jwt.sign({ username, role: "admin" }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  return { token, username };
}

function changePassword(currentPassword, newPassword) {
  const settings = settingsService.getSettings();
  const admin = settings.admin || {};
  const matches = bcrypt.compareSync(currentPassword, admin.passwordHash || "");
  if (!matches) throw new UnauthorizedError("Current password is incorrect");

  const newHash = bcrypt.hashSync(newPassword, 10);
  settingsService.updateSettings({ admin: { ...admin, passwordHash: newHash } });
  return { success: true };
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { ensureAdminPasswordIsSet, login, changePassword, verifyToken };
