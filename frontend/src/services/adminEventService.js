import api from "./api";

export const getAdminEvents = async () => {
  const response = await api.get("/events", {
    params: {
      status: "published"
    }
  });

  return response.data;
};

export const createAdminEvent = async (eventData) => {
  const response = await api.post("/events", eventData);
  return response.data;
};

export const updateAdminEvent = async (eventId, eventData) => {
  const response = await api.put(`/events/${eventId}`, eventData);
  return response.data;
};

export const deleteAdminEvent = async (eventId) => {
  const response = await api.delete(`/events/${eventId}`);
  return response.data;
};

export const createAdminTicketType = async (eventId, ticketTypeData) => {
  const response = await api.post(`/events/${eventId}/ticket-types`, ticketTypeData);
  return response.data;
};