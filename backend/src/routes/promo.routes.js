const express = require("express");

const {
  listPromoCodes,
  validateCode,
  createNewPromoCode,
  updateExistingPromoCode,
  deleteExistingPromoCode
} = require("../controllers/promo.controller");

const { protect } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");

const router = express.Router();

router.post("/validate", protect, validateCode);

router.get("/", protect, authorizeRoles("admin"), listPromoCodes);
router.post("/", protect, authorizeRoles("admin"), createNewPromoCode);
router.put("/:id", protect, authorizeRoles("admin"), updateExistingPromoCode);
router.delete("/:id", protect, authorizeRoles("admin"), deleteExistingPromoCode);

module.exports = router;