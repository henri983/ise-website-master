const express = require("express");

const {
  getStats,
  listUsers,
  listOrders,
  listTickets
} = require("../controllers/admin.controller");

const { protect } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("admin"));

router.get("/stats", getStats);
router.get("/users", listUsers);
router.get("/orders", listOrders);
router.get("/tickets", listTickets);

module.exports = router;