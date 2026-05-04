import api from "./api";

export const validatePromoCode = async ({ code, cartTotal }) => {
  const response = await api.post("/promo-codes/validate", {
    code,
    cartTotal
  });

  return response.data;
};

export const getPromoCodes = async () => {
  const response = await api.get("/promo-codes");
  return response.data;
};

export const createPromoCode = async (promoData) => {
  const response = await api.post("/promo-codes", promoData);
  return response.data;
};

export const updatePromoCode = async (promoId, promoData) => {
  const response = await api.put(`/promo-codes/${promoId}`, promoData);
  return response.data;
};

export const deletePromoCode = async (promoId) => {
  const response = await api.delete(`/promo-codes/${promoId}`);
  return response.data;
};