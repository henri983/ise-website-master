const pool = require("../config/db");

const healthCheck = async (req, res) => {
  try {
    const dbResponse = await pool.query("SELECT NOW()");

    res.status(200).json({
      status: "OK",
      message: "API ISE opérationnelle",
      database: "connected",
      timestamp: dbResponse.rows[0].now
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      message: "API disponible mais base de données inaccessible",
      database: "disconnected",
      error: error.message
    });
  }
};

module.exports = {
  healthCheck
};
