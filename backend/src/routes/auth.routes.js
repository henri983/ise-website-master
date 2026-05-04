const express = require("express");
const { register, login, getMe } = require("../controllers/auth.controller");
const { protect } = require("../middlewares/auth.middleware");

const {
  validateRegisterInput,
  validateLoginInput
} = require("../middlewares/validate.middleware");

const { authRateLimiter } = require("../middlewares/security.middleware");

const router = express.Router();

router.post("/register", authRateLimiter, validateRegisterInput, register);
router.post("/login", authRateLimiter, validateLoginInput, login);
router.get("/me", protect, getMe);

module.exports = router;