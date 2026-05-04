const bcrypt = require("bcryptjs");
const pool = require("../config/db");

const findUserByEmail = async (email) => {
  const result = await pool.query(
    `
    SELECT id, first_name, last_name, email, password_hash, role, created_at
    FROM users
    WHERE email = $1
    `,
    [email]
  );

  return result.rows[0];
};

const findUserById = async (id) => {
  const result = await pool.query(
    `
    SELECT id, first_name, last_name, email, role, created_at
    FROM users
    WHERE id = $1
    `,
    [id]
  );

  return result.rows[0];
};

const createUser = async ({ firstName, lastName, email, password, role = "user" }) => {
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new Error("Un compte existe déjà avec cette adresse email.");
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const result = await pool.query(
    `
    INSERT INTO users (first_name, last_name, email, password_hash, role)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, first_name, last_name, email, role, created_at
    `,
    [firstName, lastName, email, passwordHash, role]
  );

  return result.rows[0];
};

const validatePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  validatePassword
};