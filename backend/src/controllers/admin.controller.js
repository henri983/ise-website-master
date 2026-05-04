const {
  getAdminStats,
  getAllUsers,
  getAllOrders,
  getAllTickets
} = require("../services/admin.service");

const getStats = async (req, res) => {
  try {
    const stats = await getAdminStats();

    return res.status(200).json({
      status: "SUCCESS",
      stats
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération des statistiques admin.",
      error: error.message
    });
  }
};

const listUsers = async (req, res) => {
  try {
    const users = await getAllUsers();

    return res.status(200).json({
      status: "SUCCESS",
      count: users.length,
      users
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération des utilisateurs.",
      error: error.message
    });
  }
};

const listOrders = async (req, res) => {
  try {
    const orders = await getAllOrders();

    return res.status(200).json({
      status: "SUCCESS",
      count: orders.length,
      orders
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération des commandes.",
      error: error.message
    });
  }
};

const listTickets = async (req, res) => {
  try {
    const tickets = await getAllTickets();

    return res.status(200).json({
      status: "SUCCESS",
      count: tickets.length,
      tickets
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération des billets.",
      error: error.message
    });
  }
};

module.exports = {
  getStats,
  listUsers,
  listOrders,
  listTickets
};