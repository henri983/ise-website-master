const express = require("express");

const {
  listMyTickets,
  getTicketDetails,
  getTicketQrCode,
  verifyTicket,
  checkInExistingTicket
} = require("../controllers/ticket.controller");

const { protect } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");

const router = express.Router();

router.get("/me", protect, listMyTickets);
router.get("/:id", protect, getTicketDetails);
router.get("/:id/qrcode", protect, getTicketQrCode);

router.post(
  "/verify",
  protect,
  authorizeRoles("admin", "scanner"),
  verifyTicket
);

router.put(
  "/:id/check-in",
  protect,
  authorizeRoles("admin", "scanner"),
  checkInExistingTicket
);

module.exports = router;