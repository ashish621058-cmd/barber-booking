// utils/asyncHandler.js
// Wraps an async route handler so any thrown error/rejected promise is
// forwarded to next(err) -> our global error handler, instead of crashing
// the process or hanging the request.
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
