const validator = require("validator");

const isValidEmail = (email) => {
  return typeof email === "string" && validator.isEmail(email);
};

const isStrongEnoughPassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
};

const sanitizeString = (value) => {
  if (typeof value !== "string") {
    return value;
  }

  return validator.escape(value.trim());
};

const normalizeEmail = (email) => {
  if (typeof email !== "string") {
    return "";
  }

  return validator.normalizeEmail(email.trim()) || email.trim().toLowerCase();
};

module.exports = {
  isValidEmail,
  isStrongEnoughPassword,
  sanitizeString,
  normalizeEmail
};