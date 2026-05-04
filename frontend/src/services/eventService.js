import api from "./api";

export const getFeaturedEvents = async () => {
  const response = await api.get("/events/featured");
  return response.data;
};

export const getEvents = async (filters = {}) => {
  const response = await api.get("/events", {
    params: filters
  });

  return response.data;
};

export const getEventById = async (eventId) => {
  const response = await api.get(`/events/${eventId}`);
  return response.data;
};

export const getTicketTypesByEventId = async (eventId) => {
  const response = await api.get(`/events/${eventId}/ticket-types`);
  return response.data;
};