const express = require("express");
const { healthCheck } = require("../controllers/health.controller");

const authRoutes = require("./auth.routes");
const eventRoutes = require("./event.routes");
const orderRoutes = require("./order.routes");
const ticketRoutes = require("./ticket.routes");
const adminRoutes = require("./admin.routes");
const promoRoutes = require("./promo.routes");

const router = express.Router();

router.get("/health", healthCheck);

router.use("/auth", authRoutes);
router.use("/events", eventRoutes);
router.use("/orders", orderRoutes);
router.use("/tickets", ticketRoutes);
router.use("/admin", adminRoutes);
router.use("/promo-codes", promoRoutes);

module.exports = router;