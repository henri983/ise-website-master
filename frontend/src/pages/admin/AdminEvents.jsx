import React, { useEffect, useState } from "react";
import LoadingSpinner from "../../components/LoadingSpinner";
import {
  createAdminEvent,
  createAdminTicketType,
  deleteAdminEvent,
  getAdminEvents,
  updateAdminEvent
} from "../../services/adminEventService";

const initialEventForm = {
  title: "",
  description: "",
  location: "",
  address: "",
  city: "Lille",
  startDate: "",
  endDate: "",
  imageUrl: "",
  status: "published",
  totalCapacity: 100
};

const initialTicketForm = {
  eventId: "",
  name: "",
  description: "",
  price: 0,
  ticketKind: "free",
  quantityAvailable: 100,
  saleStart: "",
  saleEnd: ""
};

function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [eventForm, setEventForm] = useState(initialEventForm);
  const [ticketForm, setTicketForm] = useState(initialTicketForm);
  const [editingEventId, setEditingEventId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [savingEvent, setSavingEvent] = useState(false);
  const [savingTicket, setSavingTicket] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await getAdminEvents();
      setEvents(data.events || []);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger les événements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleEventChange = (event) => {
    setEventForm({
      ...eventForm,
      [event.target.name]: event.target.value
    });
  };

  const handleTicketChange = (event) => {
    setTicketForm({
      ...ticketForm,
      [event.target.name]: event.target.value
    });
  };

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const resetEventForm = () => {
    setEventForm(initialEventForm);
    setEditingEventId(null);
  };

  const resetTicketForm = () => {
    setTicketForm(initialTicketForm);
  };

  const handleSubmitEvent = async (event) => {
    event.preventDefault();
    resetMessages();

    try {
      setSavingEvent(true);

      const payload = {
        ...eventForm,
        totalCapacity: Number(eventForm.totalCapacity)
      };

      if (editingEventId) {
        await updateAdminEvent(editingEventId, payload);
        setSuccess("Événement modifié avec succès.");
      } else {
        await createAdminEvent(payload);
        setSuccess("Événement créé avec succès.");
      }

      resetEventForm();
      await loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l’enregistrement de l’événement.");
    } finally {
      setSavingEvent(false);
    }
  };

  const handleEditEvent = (eventItem) => {
    setEditingEventId(eventItem.id);

    setEventForm({
      title: eventItem.title || "",
      description: eventItem.description || "",
      location: eventItem.location || "",
      address: eventItem.address || "",
      city: eventItem.city || "Lille",
      startDate: eventItem.start_date ? eventItem.start_date.slice(0, 16) : "",
      endDate: eventItem.end_date ? eventItem.end_date.slice(0, 16) : "",
      imageUrl: eventItem.image_url || "",
      status: eventItem.status || "published",
      totalCapacity: eventItem.total_capacity || 100
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleDeleteEvent = async (eventId) => {
    resetMessages();

    const confirmed = window.confirm("Supprimer cet événement ? Cette action est définitive.");

    if (!confirmed) {
      return;
    }

    try {
      await deleteAdminEvent(eventId);
      setSuccess("Événement supprimé avec succès.");
      await loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression de l’événement.");
    }
  };

  const handleSubmitTicketType = async (event) => {
    event.preventDefault();
    resetMessages();

    if (!ticketForm.eventId) {
      setError("Sélectionne un événement avant d’ajouter un billet.");
      return;
    }

    try {
      setSavingTicket(true);

      const payload = {
        name: ticketForm.name,
        description: ticketForm.description,
        price: Number(ticketForm.price),
        ticketKind: ticketForm.ticketKind,
        quantityAvailable: Number(ticketForm.quantityAvailable),
        saleStart: ticketForm.saleStart || null,
        saleEnd: ticketForm.saleEnd || null
      };

      await createAdminTicketType(ticketForm.eventId, payload);

      setSuccess("Type de billet ajouté avec succès.");
      resetTicketForm();
      await loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la création du billet.");
    } finally {
      setSavingTicket(false);
    }
  };

  if (loading) {
    return (
      <main className="page">
        <LoadingSpinner label="Chargement des événements admin..." />
      </main>
    );
  }

  return (
    <main className="page">
      <section className="admin-header">
        <div>
          <span className="section-kicker">Admin</span>
          <h1>Gestion des événements</h1>
          <p>
            Crée, modifie et supprime les événements ISE. Ajoute aussi les types de billets associés.
          </p>
        </div>
      </section>

      <section className="admin-events-layout">
        <div className="admin-form-card">
          <span className="section-kicker">
            {editingEventId ? "Modification" : "Création"}
          </span>

          <h2>{editingEventId ? "Modifier l’événement" : "Créer un événement"}</h2>

          {error && <div className="alert-error">{error}</div>}
          {success && <div className="alert-success">{success}</div>}

          <form onSubmit={handleSubmitEvent} className="admin-event-form">
            <div className="field">
              <label>Titre</label>
              <input
                type="text"
                name="title"
                value={eventForm.title}
                onChange={handleEventChange}
                required
              />
            </div>

            <div className="field">
              <label>Description</label>
              <textarea
                name="description"
                value={eventForm.description}
                onChange={handleEventChange}
                required
              />
            </div>

            <div className="field-grid">
              <div className="field">
                <label>Lieu</label>
                <input
                  type="text"
                  name="location"
                  value={eventForm.location}
                  onChange={handleEventChange}
                  required
                />
              </div>

              <div className="field">
                <label>Ville</label>
                <input
                  type="text"
                  name="city"
                  value={eventForm.city}
                  onChange={handleEventChange}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label>Adresse</label>
              <input
                type="text"
                name="address"
                value={eventForm.address}
                onChange={handleEventChange}
              />
            </div>

            <div className="field-grid">
              <div className="field">
                <label>Date début</label>
                <input
                  type="datetime-local"
                  name="startDate"
                  value={eventForm.startDate}
                  onChange={handleEventChange}
                  required
                />
              </div>

              <div className="field">
                <label>Date fin</label>
                <input
                  type="datetime-local"
                  name="endDate"
                  value={eventForm.endDate}
                  onChange={handleEventChange}
                />
              </div>
            </div>

            <div className="field">
              <label>Image URL</label>
              <input
                type="url"
                name="imageUrl"
                value={eventForm.imageUrl}
                onChange={handleEventChange}
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            <div className="field-grid">
              <div className="field">
                <label>Statut</label>
                <select
                  name="status"
                  value={eventForm.status}
                  onChange={handleEventChange}
                >
                  <option value="published">Publié</option>
                  <option value="draft">Brouillon</option>
                  <option value="cancelled">Annulé</option>
                </select>
              </div>

              <div className="field">
                <label>Capacité totale</label>
                <input
                  type="number"
                  name="totalCapacity"
                  min="1"
                  value={eventForm.totalCapacity}
                  onChange={handleEventChange}
                  required
                />
              </div>
            </div>

            <button className="btn-primary full-width" disabled={savingEvent}>
              {savingEvent
                ? "Enregistrement..."
                : editingEventId
                ? "Modifier l’événement"
                : "Créer l’événement"}
            </button>

            {editingEventId && (
              <button
                type="button"
                className="btn-secondary full-width"
                onClick={resetEventForm}
              >
                Annuler la modification
              </button>
            )}
          </form>
        </div>

        <div className="admin-form-card">
          <span className="section-kicker">Billetterie</span>

          <h2>Ajouter un type de billet</h2>

          <form onSubmit={handleSubmitTicketType} className="admin-event-form">
            <div className="field">
              <label>Événement</label>
              <select
                name="eventId"
                value={ticketForm.eventId}
                onChange={handleTicketChange}
                required
              >
                <option value="">Sélectionner</option>
                {events.map((eventItem) => (
                  <option key={eventItem.id} value={eventItem.id}>
                    {eventItem.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Nom du billet</label>
              <input
                type="text"
                name="name"
                value={ticketForm.name}
                onChange={handleTicketChange}
                placeholder="Standard, Early Bird..."
                required
              />
            </div>

            <div className="field">
              <label>Description</label>
              <textarea
                name="description"
                value={ticketForm.description}
                onChange={handleTicketChange}
              />
            </div>

            <div className="field-grid">
              <div className="field">
                <label>Prix</label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  value={ticketForm.price}
                  onChange={handleTicketChange}
                  required
                />
              </div>

              <div className="field">
                <label>Type</label>
                <select
                  name="ticketKind"
                  value={ticketForm.ticketKind}
                  onChange={handleTicketChange}
                >
                  <option value="free">Gratuit</option>
                  <option value="paid">Payant</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>Quantité disponible</label>
              <input
                type="number"
                name="quantityAvailable"
                min="1"
                value={ticketForm.quantityAvailable}
                onChange={handleTicketChange}
                required
              />
            </div>

            <div className="field-grid">
              <div className="field">
                <label>Début vente</label>
                <input
                  type="datetime-local"
                  name="saleStart"
                  value={ticketForm.saleStart}
                  onChange={handleTicketChange}
                />
              </div>

              <div className="field">
                <label>Fin vente</label>
                <input
                  type="datetime-local"
                  name="saleEnd"
                  value={ticketForm.saleEnd}
                  onChange={handleTicketChange}
                />
              </div>
            </div>

            <button className="btn-primary full-width" disabled={savingTicket}>
              {savingTicket ? "Ajout..." : "Ajouter le billet"}
            </button>
          </form>
        </div>
      </section>

      <section className="admin-events-list-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Liste</span>
            <h2>Événements existants</h2>
          </div>
        </div>

        {events.length === 0 ? (
          <div className="empty-state">Aucun événement disponible.</div>
        ) : (
          <div className="admin-events-grid">
            {events.map((eventItem) => (
              <article key={eventItem.id} className="admin-event-card">
                <div>
                  <h3>{eventItem.title}</h3>
                  <p>{eventItem.description}</p>

                  <div className="admin-event-meta">
                    <span>{eventItem.location}</span>
                    <span>{eventItem.city}</span>
                    <span>{new Date(eventItem.start_date).toLocaleString("fr-FR")}</span>
                    <span>Capacité : {eventItem.total_capacity}</span>
                    <span>Vendus : {eventItem.total_tickets_sold || 0}</span>
                  </div>
                </div>

                <div className="admin-event-actions">
                  <button
                    className="btn-secondary"
                    onClick={() => handleEditEvent(eventItem)}
                  >
                    Modifier
                  </button>

                  <button
                    className="btn-danger"
                    onClick={() => handleDeleteEvent(eventItem.id)}
                  >
                    Supprimer
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminEvents;