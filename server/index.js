// index.js - server entry point
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const publicRoutes = require("./routes/publicRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { notFoundHandler, globalErrorHandler } = require("./middleware/errorHandler");
const authService = require("./services/authService");

const app = express();
const PORT = process.env.PORT || 5000;

// ---- Middleware ----
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// ---- Health check ----
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Barber booking API is running." });
});

// ---- Routes ----
app.use("/api", publicRoutes);
app.use("/api/admin", adminRoutes);

// ---- 404 + error handling (must be last) ----
app.use(notFoundHandler);
app.use(globalErrorHandler);

// ---- Bootstrap ----
authService.ensureAdminPasswordIsSet();

app.listen(PORT, () => {
  console.log(`Barber booking server listening on http://localhost:${PORT}`);
});

module.exports = app;
