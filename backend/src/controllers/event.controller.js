const {
  getAllEvents,
  getFeaturedEvents,
  getEventById,
  getTicketTypesByEventId,
  createEvent,
  updateEvent,
  deleteEvent,
  createTicketType
} = require("../services/event.service");

const listEvents = async (req, res) => {
  try {
    const events = await getAllEvents(req.query);

    return res.status(200).json({
      status: "SUCCESS",
      count: events.length,
      events
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération des événements.",
      error: error.message
    });
  }
};

const listFeaturedEvents = async (req, res) => {
  try {
    const events = await getFeaturedEvents();

    return res.status(200).json({
      status: "SUCCESS",
      count: events.length,
      events
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération des événements à la une.",
      error: error.message
    });
  }
};

const getEventDetails = async (req, res) => {
  try {
    const event = await getEventById(req.params.id);

    if (!event) {
      return res.status(404).json({
        status: "ERROR",
        message: "Événement introuvable."
      });
    }

    const ticketTypes = await getTicketTypesByEventId(req.params.id);

    return res.status(200).json({
      status: "SUCCESS",
      event,
      ticketTypes
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération de l’événement.",
      error: error.message
    });
  }
};

const listTicketTypes = async (req, res) => {
  try {
    const ticketTypes = await getTicketTypesByEventId(req.params.id);

    return res.status(200).json({
      status: "SUCCESS",
      count: ticketTypes.length,
      ticketTypes
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la récupération des billets.",
      error: error.message
    });
  }
};

const createNewEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      address,
      city,
      startDate,
      endDate,
      imageUrl,
      status,
      totalCapacity
    } = req.body;

    if (!title || !location || !startDate || !totalCapacity) {
      return res.status(400).json({
        status: "ERROR",
        message: "Les champs title, location, startDate et totalCapacity sont obligatoires."
      });
    }

    const event = await createEvent({
      title,
      description,
      location,
      address,
      city,
      startDate,
      endDate,
      imageUrl,
      status,
      totalCapacity,
      createdBy: req.user.id
    });

    return res.status(201).json({
      status: "SUCCESS",
      message: "Événement créé avec succès.",
      event
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la création de l’événement.",
      error: error.message
    });
  }
};

const updateExistingEvent = async (req, res) => {
  try {
    const existingEvent = await getEventById(req.params.id);

    if (!existingEvent) {
      return res.status(404).json({
        status: "ERROR",
        message: "Événement introuvable."
      });
    }

    const updatedEvent = await updateEvent(req.params.id, req.body);

    return res.status(200).json({
      status: "SUCCESS",
      message: "Événement modifié avec succès.",
      event: updatedEvent
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la modification de l’événement.",
      error: error.message
    });
  }
};

const deleteExistingEvent = async (req, res) => {
  try {
    const existingEvent = await getEventById(req.params.id);

    if (!existingEvent) {
      return res.status(404).json({
        status: "ERROR",
        message: "Événement introuvable."
      });
    }

    const deletedEvent = await deleteEvent(req.params.id);

    return res.status(200).json({
      status: "SUCCESS",
      message: "Événement supprimé avec succès.",
      event: deletedEvent
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la suppression de l’événement.",
      error: error.message
    });
  }
};

const createNewTicketType = async (req, res) => {
  try {
    const existingEvent = await getEventById(req.params.id);

    if (!existingEvent) {
      return res.status(404).json({
        status: "ERROR",
        message: "Événement introuvable."
      });
    }

    const {
      name,
      description,
      price,
      ticketKind,
      quantityAvailable,
      saleStart,
      saleEnd
    } = req.body;

    if (!name || price === undefined || !ticketKind || !quantityAvailable) {
      return res.status(400).json({
        status: "ERROR",
        message: "Les champs name, price, ticketKind et quantityAvailable sont obligatoires."
      });
    }

    const ticketType = await createTicketType({
      eventId: req.params.id,
      name,
      description,
      price,
      ticketKind,
      quantityAvailable,
      saleStart,
      saleEnd
    });

    return res.status(201).json({
      status: "SUCCESS",
      message: "Type de billet créé avec succès.",
      ticketType
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERROR",
      message: "Erreur lors de la création du type de billet.",
      error: error.message
    });
  }
};

module.exports = {
  listEvents,
  listFeaturedEvents,
  getEventDetails,
  listTicketTypes,
  createNewEvent,
  updateExistingEvent,
  deleteExistingEvent,
  createNewTicketType
};