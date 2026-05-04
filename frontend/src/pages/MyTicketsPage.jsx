import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";
import { getMyTickets, getTicketQrCode } from "../services/ticketService";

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

function MyTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [qrCodes, setQrCodes] = useState({});
  const [loading, setLoading] = useState(true);
  const [qrLoading, setQrLoading] = useState(null);
  const [error, setError] = useState("");

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await getMyTickets();
      setTickets(data.tickets || []);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger les billets.");
    } finally {
      setLoading(false);
    }
  };

  const handleShowQrCode = async (ticketId) => {
    if (qrCodes[ticketId]) {
      setQrCodes((current) => {
        const copy = { ...current };
        delete copy[ticketId];
        return copy;
      });
      return;
    }

    try {
      setQrLoading(ticketId);
      const data = await getTicketQrCode(ticketId);

      setQrCodes((current) => ({
        ...current,
        [ticketId]: data.qrCodeDataUrl
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de générer le QR Code.");
    } finally {
      setQrLoading(null);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  if (loading) {
    return (
      <main className="page">
        <LoadingSpinner label="Chargement de tes billets..." />
      </main>
    );
  }

  return (
    <main className="page">
      <section className="page-header">
        <span className="section-kicker">Billets</span>
        <h1>Mes billets ISE</h1>
        <p>
          Retrouve ici tes billets achetés avec leur QR Code unique pour le contrôle à l’entrée.
        </p>
      </section>

      <section className="tickets-page">
        {error && <div className="alert-error">{error}</div>}

        {tickets.length === 0 ? (
          <div className="empty-state">
            Tu n’as pas encore de billet.
            <br />
            <Link to="/catalogue">Acheter un billet</Link>
          </div>
        ) : (
          <div className="my-ticket-grid">
            {tickets.map((ticket) => (
              <article key={ticket.id} className="my-ticket-card">
                <div className="my-ticket-image-wrapper">
                  <img
                    src={
                      ticket.image_url ||
                      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30"
                    }
                    alt={ticket.event_title}
                    className="my-ticket-image"
                  />

                  <span className={`ticket-status ${ticket.status}`}>
                    {ticket.status === "valid"
                      ? "Valide"
                      : ticket.status === "used"
                      ? "Utilisé"
                      : "Annulé"}
                  </span>
                </div>

                <div className="my-ticket-content">
                  <span className="section-kicker">{ticket.ticket_name}</span>

                  <h2>{ticket.event_title}</h2>

                  <div className="ticket-details-list">
                    <div>
                      <span>Date</span>
                      <strong>{formatDateLong(ticket.start_date)}</strong>
                    </div>

                    <div>
                      <span>Lieu</span>
                      <strong>{ticket.location}</strong>
                    </div>

                    <div>
                      <span>Ville</span>
                      <strong>{ticket.city}</strong>
                    </div>

                    <div>
                      <span>Prix</span>
                      <strong>
                        {Number(ticket.price) === 0
                          ? "Gratuit"
                          : `${Number(ticket.price).toFixed(2)} €`}
                      </strong>
                    </div>
                  </div>

                  <button
                    className="btn-primary full-width"
                    onClick={() => handleShowQrCode(ticket.id)}
                    disabled={qrLoading === ticket.id}
                  >
                    {qrLoading === ticket.id
                      ? "Génération..."
                      : qrCodes[ticket.id]
                      ? "Masquer le QR Code"
                      : "Afficher le QR Code"}
                  </button>

                  {qrCodes[ticket.id] && (
                    <div className="qr-card">
                      <img
                        src={qrCodes[ticket.id]}
                        alt={`QR Code billet ${ticket.id}`}
                        className="qr-image"
                      />

                      <p>
                        Présente ce QR Code à l’entrée de l’événement.
                      </p>

                      <small>ID billet : {ticket.id}</small>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default MyTicketsPage;