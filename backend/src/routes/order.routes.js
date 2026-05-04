const express = require("express");

const {
  createOrder,
  listMyOrders,
  getOrderDetails
} = require("../controllers/order.controller");

const { protect } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/me", protect, listMyOrders);
router.get("/:id", protect, getOrderDetails);

module.exports = router;