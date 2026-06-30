// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/adminController");
const { requireAdmin } = require("../middleware/authMiddleware");

// Public (no token yet)
router.post("/login", ctrl.login);

// Everything below requires a valid admin JWT
router.use(requireAdmin);

router.post("/change-password", ctrl.changePassword);
router.get("/bookings", ctrl.getBookings);
router.get("/analytics", ctrl.getAnalytics);
router.put("/booking/:id", ctrl.updateBooking);
router.delete("/booking/:id", ctrl.deleteBooking);
router.post("/block-slot", ctrl.blockSlot);
router.get("/settings", ctrl.getSettingsAdmin);
router.put("/settings", ctrl.updateSettings);
router.put("/services", ctrl.updateServices);
router.get("/export-csv", ctrl.exportCsv);

module.exports = router;
