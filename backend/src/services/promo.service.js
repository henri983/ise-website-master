const pool = require("../config/db");

const getAllPromoCodes = async () => {
  const result = await pool.query(
    `
    SELECT
      id,
      code,
      discount_type,
      discount_value,
      max_uses,
      used_count,
      expires_at,
      is_active
    FROM promo_codes
    ORDER BY code ASC
    `
  );

  return result.rows;
};

const getPromoCodeByCode = async (code) => {
  const result = await pool.query(
    `
    SELECT
      id,
      code,
      discount_type,
      discount_value,
      max_uses,
      used_count,
      expires_at,
      is_active
    FROM promo_codes
    WHERE LOWER(code) = LOWER($1)
    `,
    [code]
  );

  return result.rows[0];
};

const validatePromoCode = async (code, cartTotal = 0) => {
  const promo = await getPromoCodeByCode(code);

  if (!promo) {
    throw new Error("Code promo introuvable.");
  }

  if (!promo.is_active) {
    throw new Error("Ce code promo est désactivé.");
  }

  if (promo.expires_at && new Date(promo.expires_at) < new Date()) {
    throw new Error("Ce code promo est expiré.");
  }

  if (promo.max_uses !== null && promo.used_count >= promo.max_uses) {
    throw new Error("Ce code promo a atteint sa limite d’utilisation.");
  }

  const total = Number(cartTotal || 0);
  let discountAmount = 0;

  if (promo.discount_type === "percent") {
    discountAmount = total * (Number(promo.discount_value) / 100);
  }

  if (promo.discount_type === "fixed") {
    discountAmount = Number(promo.discount_value);
  }

  if (discountAmount > total) {
    discountAmount = total;
  }

  const finalAmount = Math.max(total - discountAmount, 0);

  return {
    promo,
    cartTotal: total,
    discountAmount,
    finalAmount
  };
};

const createPromoCode = async ({
  code,
  discountType,
  discountValue,
  maxUses,
  expiresAt,
  isActive
}) => {
  const result = await pool.query(
    `
    INSERT INTO promo_codes (
      code,
      discount_type,
      discount_value,
      max_uses,
      expires_at,
      is_active
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
    `,
    [
      code.toUpperCase(),
      discountType,
      discountValue,
      maxUses || null,
      expiresAt || null,
      isActive ?? true
    ]
  );

  return result.rows[0];
};

const updatePromoCode = async (id, promoData) => {
  const {
    code,
    discountType,
    discountValue,
    maxUses,
    expiresAt,
    isActive
  } = promoData;

  const result = await pool.query(
    `
    UPDATE promo_codes
    SET
      code = COALESCE($1, code),
      discount_type = COALESCE($2, discount_type),
      discount_value = COALESCE($3, discount_value),
      max_uses = COALESCE($4, max_uses),
      expires_at = COALESCE($5, expires_at),
      is_active = COALESCE($6, is_active)
    WHERE id = $7
    RETURNING *
    `,
    [
      code ? code.toUpperCase() : null,
      discountType,
      discountValue,
      maxUses,
      expiresAt,
      isActive,
      id
    ]
  );

  return result.rows[0];
};

const deletePromoCode = async (id) => {
  const result = await pool.query(
    `
    DELETE FROM promo_codes
    WHERE id = $1
    RETURNING *
    `,
    [id]
  );

  return result.rows[0];
};

const incrementPromoUsage = async (promoCodeId, client = pool) => {
  if (!promoCodeId) {
    return;
  }

  await client.query(
    `
    UPDATE promo_codes
    SET used_count = used_count + 1
    WHERE id = $1
    `,
    [promoCodeId]
  );
};

module.exports = {
  getAllPromoCodes,
  getPromoCodeByCode,
  validatePromoCode,
  createPromoCode,
  updatePromoCode,
  deletePromoCode,
  incrementPromoUsage
};