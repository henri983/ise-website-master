import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";
import { getMyOrders } from "../services/orderService";

const formatDate = (dateValue) => {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(dateValue));
};

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await getMyOrders();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger les commandes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  if (loading) {
    return (
      <main className="page">
        <LoadingSpinner label="Chargement de tes commandes..." />
      </main>
    );
  }

  return (
    <main className="page">
      <section className="page-header">
        <span className="section-kicker">Commandes</span>
        <h1>Mes commandes</h1>
        <p>
          Retrouve ici l’historique de tes achats, les montants payés et les billets associés.
        </p>
      </section>

      <section className="orders-page">
        {error && <div className="alert-error">{error}</div>}

        {orders.length === 0 ? (
          <div className="empty-state">
            Tu n’as pas encore passé de commande.
            <br />
            <Link to="/catalogue">Voir les événements</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article key={order.id} className="order-card">
                <div>
                  <span className="section-kicker">Commande</span>
                  <h2>#{order.id.slice(0, 8)}</h2>

                  <div className="order-meta">
                    <span>{formatDate(order.created_at)}</span>
                    <span>{order.tickets_count} billet(s)</span>
                    <span>{order.status}</span>
                    {order.promo_code && <span>Promo : {order.promo_code}</span>}
                  </div>
                </div>

                <div className="order-price-zone">
                  <strong>
                    {Number(order.total_amount) === 0
                      ? "Gratuit"
                      : `${Number(order.total_amount).toFixed(2)} €`}
                  </strong>

                  <Link to={`/orders/${order.id}`} className="btn-primary">
                    Voir détail
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default OrdersPage;