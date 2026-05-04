const {
  createOrderWithTickets,
  getOrdersByUserId,
  getOrderById
} = require("../services/order.service");

const createOrder = async (req, res) => {
  try {
    const { items, promoCode } = req.body;

    const result = await createOrderWithTickets({
      userId: req.user.id,
      items,
      promoCode
    });

    return res.status(201).json({
      status: "SUCCESS",
      message: "Commande validée avec succès.",
      order: result.order,
      tickets: result.tickets,
      originalAmount: result.originalAmount,
      finalAmount: result.finalAmount
    });
  } catch (error) {
    return res.status(400).json({
      status: "ERROR",
      message: error.message
    });
  }
};

const listMyOrders = async (req, res) => {
  try {
    const orders = await getOrdersByUserId(req.user.id);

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

const getOrderDetails = async (req, res) => {
  try {
    const order = await getOrderById(req.params.id, req.user.id, req.user.role);

    if (!order) {
      return res.status(404).json({
        status: "ERROR",
        message: "Commande introuvable."
      });
    }

    return res.status(200).json({
      status: "SUCCESS",
      order
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération de la commande.",
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  listMyOrders,
  getOrderDetails
};