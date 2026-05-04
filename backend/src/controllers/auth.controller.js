const {
  findUserByEmail,
  findUserById,
  createUser,
  validatePassword
} = require("../services/auth.service");

const generateToken = require("../utils/generateToken");

const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    const user = await createUser({
      firstName,
      lastName,
      email,
      password,
      role: "user"
    });

    const token = generateToken(user);

    return res.status(201).json({
      status: "SUCCESS",
      message: "Compte créé avec succès.",
      token,
      user
    });
  } catch (error) {
    return res.status(400).json({
      status: "ERROR",
      message: error.message
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({
        status: "ERROR",
        message: "Identifiants incorrects."
      });
    }

    const isPasswordValid = await validatePassword(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        status: "ERROR",
        message: "Identifiants incorrects."
      });
    }

    const cleanUser = {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      role: user.role,
      created_at: user.created_at
    };

    const token = generateToken(cleanUser);

    return res.status(200).json({
      status: "SUCCESS",
      message: "Connexion réussie.",
      token,
      user: cleanUser
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la connexion.",
      error: error.message
    });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: "ERROR",
        message: "Utilisateur introuvable."
      });
    }

    return res.status(200).json({
      status: "SUCCESS",
      user
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération du profil.",
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getMe
};