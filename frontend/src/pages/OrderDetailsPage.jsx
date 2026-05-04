import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";
import { getOrderById } from "../services/orderService";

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

function OrderDetailsPage() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrder = async () => {
    try {
      setLoading(true);
      const data = await getOrderById(id);
      setOrder(data.order);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger la commande.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  if (loading) {
    return (
      <main className="page">
        <LoadingSpinner label="Chargement de la commande..." />
      </main>
    );
  }

  if (error) {
    return (
      <main className="page">
        <div className="empty-state">
          {error}
          <br />
          <Link to="/orders">Retour aux commandes</Link>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="page">
        <div className="empty-state">
          Commande introuvable.
          <br />
          <Link to="/orders">Retour aux commandes</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="order-details-layout">
        <div className="order-details-main">
          <span className="section-kicker">Détail commande</span>

          <h1>Commande #{order.id.slice(0, 8)}</h1>

          <div className="order-details-grid">
            <div>
              <span>Date</span>
              <strong>{formatDateLong(order.created_at)}</strong>
            </div>

            <div>
              <span>Statut commande</span>
              <strong>{order.status}</strong>
            </div>

            <div>
              <span>Paiement</span>
              <strong>{order.payment_status || "paid"}</strong>
            </div>

            <div>
              <span>Méthode</span>
              <strong>{order.payment_method || "mock_payment"}</strong>
            </div>

            <div>
              <span>Code promo</span>
              <strong>{order.promo_code || "Aucun"}</strong>
            </div>

            <div>
              <span>Total payé</span>
              <strong>
                {Number(order.total_amount) === 0
                  ? "Gratuit"
                  : `${Number(order.total_amount).toFixed(2)} €`}
              </strong>
            </div>
          </div>

          {order.transaction_reference && (
            <div className="transaction-box">
              <span>Référence transaction</span>
              <strong>{order.transaction_reference}</strong>
            </div>
          )}

          <div className="order-actions">
            <Link to="/orders" className="btn-secondary">
              Retour
            </Link>

            <Link to="/my-tickets" className="btn-primary">
              Voir mes billets
            </Link>
          </div>
        </div>

        <aside className="order-details-side">
          <h2>Billets associés</h2>

          {order.tickets?.length === 0 ? (
            <div className="empty-state">
              Aucun billet associé à cette commande.
            </div>
          ) : (
            <div className="order-ticket-list">
              {order.tickets.map((ticket) => (
                <article key={ticket.id} className="order-ticket-item">
                  <div>
                    <h3>{ticket.event_title}</h3>
                    <p>{ticket.ticket_name}</p>

                    <span>
                      {formatDateLong(ticket.start_date)}
                    </span>

                    <span>
                      {ticket.location} · {ticket.city}
                    </span>
                  </div>

                  <div className="order-ticket-footer">
                    <strong>
                      {Number(ticket.price) === 0
                        ? "Gratuit"
                        : `${Number(ticket.price).toFixed(2)} €`}
                    </strong>

                    <span className={`ticket-status-inline ${ticket.status}`}>
                      {ticket.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}

export default OrderDetailsPage;