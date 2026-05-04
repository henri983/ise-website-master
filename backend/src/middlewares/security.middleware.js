const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const securityHeaders = helmet({
  crossOriginResourcePolicy: {
    policy: "cross-origin"
  }
});

const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "ERROR",
    message: "Trop de requêtes. Réessaie dans quelques minutes."
  }
});

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "ERROR",
    message: "Trop de tentatives de connexion. Réessaie plus tard."
  }
});

module.exports = {
  securityHeaders,
  globalRateLimiter,
  authRateLimiter
};