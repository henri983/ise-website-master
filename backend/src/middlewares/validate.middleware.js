const {
  isValidEmail,
  isStrongEnoughPassword,
  sanitizeString,
  normalizeEmail
} = require("../utils/validators");

const validateRegisterInput = (req, res, next) => {
  const { firstName, lastName, email, password } = req.body;

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({
      status: "ERROR",
      message: "Tous les champs sont obligatoires."
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      status: "ERROR",
      message: "Adresse email invalide."
    });
  }

  if (!isStrongEnoughPassword(password)) {
    return res.status(400).json({
      status: "ERROR",
      message:
        "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre."
    });
  }

  req.body.firstName = sanitizeString(firstName);
  req.body.lastName = sanitizeString(lastName);
  req.body.email = normalizeEmail(email);

  next();
};

const validateLoginInput = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      status: "ERROR",
      message: "Email et mot de passe obligatoires."
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      status: "ERROR",
      message: "Adresse email invalide."
    });
  }

  req.body.email = normalizeEmail(email);

  next();
};

const validateEventInput = (req, res, next) => {
  const { title, location, startDate, totalCapacity } = req.body;

  if (!title || !location || !startDate || !totalCapacity) {
    return res.status(400).json({
      status: "ERROR",
      message:
        "Les champs title, location, startDate et totalCapacity sont obligatoires."
    });
  }

  if (Number(totalCapacity) <= 0) {
    return res.status(400).json({
      status: "ERROR",
      message: "La capacité totale doit être supérieure à 0."
    });
  }

  const date = new Date(startDate);

  if (Number.isNaN(date.getTime())) {
    return res.status(400).json({
      status: "ERROR",
      message: "La date de début est invalide."
    });
  }

  req.body.title = sanitizeString(req.body.title);
  req.body.location = sanitizeString(req.body.location);
  req.body.city = sanitizeString(req.body.city || "Lille");
  req.body.address = sanitizeString(req.body.address || "");

  next();
};

module.exports = {
  validateRegisterInput,
  validateLoginInput,
  validateEventInput
};