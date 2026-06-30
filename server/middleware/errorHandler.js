// middleware/errorHandler.js
const { AppError } = require("../utils/errors");

/** 404 handler - mounted after all routes. */
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/** Global error handler - mounted last. Every thrown/next(err) ends up here. */
function globalErrorHandler(err, req, res, next) {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err.message || "Something went wrong on the server.";

  if (statusCode === 500) {
    // Only log unexpected errors loudly - validation/conflict errors are normal traffic.
    console.error("[UNEXPECTED ERROR]", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || undefined,
  });
}

module.exports = { notFoundHandler, globalErrorHandler };
