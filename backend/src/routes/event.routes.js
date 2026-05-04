const express = require("express");

const {
  listEvents,
  listFeaturedEvents,
  getEventDetails,
  listTicketTypes,
  createNewEvent,
  updateExistingEvent,
  deleteExistingEvent,
  createNewTicketType
} = require("../controllers/event.controller");

const { protect } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");
const { validateEventInput } = require("../middlewares/validate.middleware");

const router = express.Router();

router.get("/", listEvents);
router.get("/featured", listFeaturedEvents);
router.get("/:id", getEventDetails);
router.get("/:id/ticket-types", listTicketTypes);

router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  validateEventInput,
  createNewEvent
);

router.put("/:id", protect, authorizeRoles("admin"), updateExistingEvent);
router.delete("/:id", protect, authorizeRoles("admin"), deleteExistingEvent);

router.post(
  "/:id/ticket-types",
  protect,
  authorizeRoles("admin"),
  createNewTicketType
);

module.exports = router;