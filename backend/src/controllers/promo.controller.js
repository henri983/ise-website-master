const {
  getAllPromoCodes,
  validatePromoCode,
  createPromoCode,
  updatePromoCode,
  deletePromoCode
} = require("../services/promo.service");

const listPromoCodes = async (req, res) => {
  try {
    const promoCodes = await getAllPromoCodes();

    return res.status(200).json({
      status: "SUCCESS",
      count: promoCodes.length,
      promoCodes
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération des codes promos.",
      error: error.message
    });
  }
};

const validateCode = async (req, res) => {
  try {
    const { code, cartTotal } = req.body;

    if (!code) {
      return res.status(400).json({
        status: "ERROR",
        message: "Le code promo est obligatoire."
      });
    }

    const result = await validatePromoCode(code, cartTotal);

    return res.status(200).json({
      status: "SUCCESS",
      message: "Code promo valide.",
      promo: result.promo,
      cartTotal: result.cartTotal,
      discountAmount: result.discountAmount,
      finalAmount: result.finalAmount
    });
  } catch (error) {
    return res.status(400).json({
      status: "ERROR",
      message: error.message
    });
  }
};

const createNewPromoCode = async (req, res) => {
  try {
    const {
      code,
      discountType,
      discountValue,
      maxUses,
      expiresAt,
      isActive
    } = req.body;

    if (!code || !discountType || discountValue === undefined) {
      return res.status(400).json({
        status: "ERROR",
        message: "Les champs code, discountType et discountValue sont obligatoires."
      });
    }

    if (!["percent", "fixed"].includes(discountType)) {
      return res.status(400).json({
        status: "ERROR",
        message: "discountType doit être percent ou fixed."
      });
    }

    const promoCode = await createPromoCode({
      code,
      discountType,
      discountValue,
      maxUses,
      expiresAt,
      isActive
    });

    return res.status(201).json({
      status: "SUCCESS",
      message: "Code promo créé avec succès.",
      promoCode
    });
  } catch (error) {
    return res.status(400).json({
      status: "ERROR",
      message: error.message
    });
  }
};

const updateExistingPromoCode = async (req, res) => {
  try {
    const promoCode = await updatePromoCode(req.params.id, req.body);

    if (!promoCode) {
      return res.status(404).json({
        status: "ERROR",
        message: "Code promo introuvable."
      });
    }

    return res.status(200).json({
      status: "SUCCESS",
      message: "Code promo modifié avec succès.",
      promoCode
    });
  } catch (error) {
    return res.status(400).json({
      status: "ERROR",
      message: error.message
    });
  }
};

const deleteExistingPromoCode = async (req, res) => {
  try {
    const promoCode = await deletePromoCode(req.params.id);

    if (!promoCode) {
      return res.status(404).json({
        status: "ERROR",
        message: "Code promo introuvable."
      });
    }

    return res.status(200).json({
      status: "SUCCESS",
      message: "Code promo supprimé avec succès.",
      promoCode
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la suppression du code promo.",
      error: error.message
    });
  }
};

module.exports = {
  listPromoCodes,
  validateCode,
  createNewPromoCode,
  updateExistingPromoCode,
  deleteExistingPromoCode
};