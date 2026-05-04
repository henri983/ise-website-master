const {
  getTicketsByUserId,
  getTicketById,
  generateTicketQrCode,
  verifyTicketByQrCode,
  checkInTicket
} = require("../services/ticket.service");

const listMyTickets = async (req, res) => {
  try {
    const tickets = await getTicketsByUserId(req.user.id);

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

const getTicketDetails = async (req, res) => {
  try {
    const ticket = await getTicketById(req.params.id, req.user.id, req.user.role);

    if (!ticket) {
      return res.status(404).json({
        status: "ERROR",
        message: "Billet introuvable."
      });
    }

    return res.status(200).json({
      status: "SUCCESS",
      ticket
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération du billet.",
      error: error.message
    });
  }
};

const getTicketQrCode = async (req, res) => {
  try {
    const result = await generateTicketQrCode(
      req.params.id,
      req.user.id,
      req.user.role
    );

    if (!result) {
      return res.status(404).json({
        status: "ERROR",
        message: "Billet introuvable."
      });
    }

    return res.status(200).json({
      status: "SUCCESS",
      ticket: result.ticket,
      qrCodeDataUrl: result.qrCodeDataUrl
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la génération du QR Code.",
      error: error.message
    });
  }
};

const verifyTicket = async (req, res) => {
  try {
    const { qrCode } = req.body;

    if (!qrCode) {
      return res.status(400).json({
        status: "ERROR",
        message: "Le QR Code est obligatoire."
      });
    }

    let extractedQrCode = qrCode;

    try {
      const parsedQrCode = JSON.parse(qrCode);

      if (parsedQrCode?.qrCode) {
        extractedQrCode = parsedQrCode.qrCode;
      }
    } catch {
      extractedQrCode = qrCode;
    }

    const ticket = await verifyTicketByQrCode(extractedQrCode);

    if (!ticket) {
      return res.status(404).json({
        status: "ERROR",
        valid: false,
        message: "Billet invalide ou introuvable."
      });
    }

    return res.status(200).json({
      status: "SUCCESS",
      valid: ticket.status === "valid",
      message:
        ticket.status === "valid"
          ? "Billet valide."
          : "Billet déjà utilisé ou invalide.",
      scannedQrCode: extractedQrCode,
      ticket
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la vérification du billet.",
      error: error.message
    });
  }
};

const checkInExistingTicket = async (req, res) => {
  try {
    const ticket = await getTicketById(req.params.id, req.user.id, req.user.role);

    if (!ticket) {
      return res.status(404).json({
        status: "ERROR",
        message: "Billet introuvable."
      });
    }

    if (ticket.status !== "valid") {
      return res.status(400).json({
        status: "ERROR",
        message: "Ce billet n’est plus valide."
      });
    }

    const updatedTicket = await checkInTicket(req.params.id);

    return res.status(200).json({
      status: "SUCCESS",
      message: "Billet marqué comme utilisé.",
      ticket: updatedTicket
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors du check-in.",
      error: error.message
    });
  }
};

module.exports = {
  listMyTickets,
  getTicketDetails,
  getTicketQrCode,
  verifyTicket,
  checkInExistingTicket
};