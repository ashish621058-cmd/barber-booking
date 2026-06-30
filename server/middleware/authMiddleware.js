// middleware/authMiddleware.js
const { verifyToken } = require("../services/authService");
const { UnauthorizedError } = require("../utils/errors");

function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) throw new UnauthorizedError("Missing admin token");

    const decoded = verifyToken(token);
    if (decoded.role !== "admin") throw new UnauthorizedError("Admin access required");

    req.admin = decoded;
    next();
  } catch (err) {
    next(new UnauthorizedError("Invalid or expired session. Please log in again."));
  }
}

module.exports = { requireAdmin };
