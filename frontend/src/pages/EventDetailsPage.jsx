import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getEventById } from "../services/eventService";
import LoadingSpinner from "../components/LoadingSpinner";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const formatDateLong = (dateValue) => {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(dateValue));
};

function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");

  const loadEvent = async () => {
    try {
      const data = await getEventById(id);
      setEvent(data.event);
      setTicketTypes(data.ticketTypes || []);
    } catch (error) {
      console.error("Erreur détail événement :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  const countdown = useMemo(() => {
    if (!event?.start_date) return null;

    const now = new Date();
    const start = new Date(event.start_date);
    const diff = start - now;

    if (diff <= 0) return "Événement en cours ou terminé";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);

    if (days === 0) return `${hours}h restantes`;
    return `${days}j ${hours}h`;
  }, [event]);

  const handleAddToCart = (ticketType) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    addToCart({ event, ticketType });
    setSuccessMessage(`${ticketType.name} ajouté au panier ! 🎉`);
    setTimeout(() => setSuccessMessage(""), 2800);
  };

  if (loading) {
    return (
      <main className="page">
        <LoadingSpinner label="Chargement de l'événement..." />
      </main>
    );
  }

  if (!event) {
    return (
      <main className="page">
        <div className="empty-state">
          Événement introuvable.
          <br />
          <Link to="/catalogue">Retour au catalogue</Link>
        </div>
      </main>
    );
  }

  const remaining = ticketTypes.reduce(
    (acc, t) => acc + (t.quantity_available - t.quantity_sold),
    0
  );

  return (
    <main className="page">
      {/* Back button */}
      <div style={{ width: "min(1180px, calc(100% - 40px))", margin: "0 auto 20px" }}>
        <Link to="/catalogue" className="btn-secondary" style={{ display: "inline-flex", gap: "8px", minHeight: "40px", padding: "10px 18px", fontSize: "14px" }}>
          ← Retour au catalogue
        </Link>
      </div>

      <section className="event-details-hero">
        <div className="details-image-wrapper">
          <img
            src={
              event.image_url ||
              "https://images.unsplash.com/photo-1492684223066-81342ee5ff30"
            }
            alt={event.title}
            className="details-image"
          />
        </div>

        <div className="details-content">
          <span className="section-kicker">
            {event.category || "Événement ISE"}
          </span>

          <h1>{event.title}</h1>

          <p>{event.description}</p>

          <div className="details-info-grid">
            <div>
              <span>📅 Date</span>
              <strong>{formatDateLong(event.start_date)}</strong>
            </div>

            <div>
              <span>📍 Lieu</span>
              <strong>{event.location}</strong>
            </div>

            <div>
              <span>🏙 Ville</span>
              <strong>{event.city}</strong>
            </div>

            <div>
              <span>⏱ Compte à rebours</span>
              <strong>{countdown}</strong>
            </div>

            {event.total_capacity && (
              <div>
                <span>🎟 Places restantes</span>
                <strong
                  style={{ color: remaining < 20 ? "var(--color-primary)" : undefined }}
                >
                  {remaining} / {event.total_capacity}
                </strong>
              </div>
            )}

            {event.address && (
              <div>
                <span>🗺 Adresse</span>
                <strong>{event.address}</strong>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section compact-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Billetterie</span>
            <h2>Choisis ton billet</h2>
          </div>

          <Link to="/cart" className="section-link">
            Voir mon panier →
          </Link>
        </div>

        {successMessage && (
          <div className="alert-success">{successMessage}</div>
        )}

        {ticketTypes.length === 0 ? (
          <div className="empty-state">
            Aucun billet disponible pour cet événement.
          </div>
        ) : (
          <div className="ticket-list">
            {ticketTypes.map((ticket) => {
              const avail = ticket.quantity_available - ticket.quantity_sold;
              const soldOut = avail <= 0;

              return (
                <article key={ticket.id} className="ticket-option">
                  <div>
                    <h3>{ticket.name}</h3>
                    <p>{ticket.description}</p>
                    <span style={{ color: soldOut ? "var(--color-primary)" : undefined }}>
                      {soldOut ? "Épuisé" : `${avail} place(s) restante(s)`}
                    </span>
                  </div>

                  <div className="ticket-price-area">
                    <strong>
                      {Number(ticket.price) === 0
                        ? "Gratuit"
                        : `${Number(ticket.price).toFixed(2)} €`}
                    </strong>

                    <button
                      className="btn-primary"
                      onClick={() => handleAddToCart(ticket)}
                      disabled={soldOut}
                    >
                      {soldOut ? "Épuisé" : "Ajouter"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default EventDetailsPage;