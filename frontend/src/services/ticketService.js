import api from "./api";

export const getMyTickets = async () => {
  const response = await api.get("/tickets/me");
  return response.data;
};

export const getTicketById = async (ticketId) => {
  const response = await api.get(`/tickets/${ticketId}`);
  return response.data;
};

export const getTicketQrCode = async (ticketId) => {
  const response = await api.get(`/tickets/${ticketId}/qrcode`);
  return response.data;
};

export const verifyTicket = async (qrCode) => {
  const response = await api.post("/tickets/verify", {
    qrCode
  });

  return response.data;
};

export const checkInTicket = async (ticketId) => {
  const response = await api.put(`/tickets/${ticketId}/check-in`);
  return response.data;
};