// routes/publicRoutes.js
const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/publicController");

router.get("/services", ctrl.getServices);
router.get("/shop-info", ctrl.getShopInfo);
router.get("/available-slots", ctrl.getAvailableSlots);
router.post("/book", ctrl.createBooking);
router.get("/booking/:id", ctrl.getBookingById);

module.exports = router;
