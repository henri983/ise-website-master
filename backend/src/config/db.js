const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.on("connect", () => {
  console.log("Connexion PostgreSQL établie");
});

pool.on("error", (error) => {
  console.error("Erreur PostgreSQL :", error);
});

module.exports = pool;
