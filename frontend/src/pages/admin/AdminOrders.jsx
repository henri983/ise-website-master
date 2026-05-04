import React, { useEffect, useState } from "react";
import LoadingSpinner from "../../components/LoadingSpinner";
import { getAdminOrders } from "../../services/adminService";

const statusColor = {
  completed:  "linear-gradient(135deg,#00d084,#00a36c)",
  pending:    "linear-gradient(135deg,#ffc400,#e69900)",
  cancelled:  "linear-gradient(135deg,#ff0f7b,#8b0038)",
};

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const data = await getAdminOrders();
      setOrders(data.orders || []);
    } catch (error) {
      console.error("Erreur commandes admin :", error);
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
        <LoadingSpinner label="Chargement des commandes..." />
      </main>
    );
  }

  const totalRevenue = orders.reduce(
    (acc, o) => acc + Number(o.total_amount || 0),
    0
  );

  return (
    <main className="page">
      <section className="admin-header">
        <div>
          <span className="section-kicker">Admin</span>
          <h1>Commandes</h1>
          <p>
            {orders.length} commande(s) · CA simulé :{" "}
            <strong style={{ color: "var(--color-accent)" }}>
              {totalRevenue.toFixed(2)} €
            </strong>
          </p>
        </div>
      </section>

      <section className="admin-table-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Email</th>
              <th>Billets</th>
              <th>Total</th>
              <th>Statut</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <strong style={{ color: "var(--color-text)" }}>
                    {order.first_name} {order.last_name}
                  </strong>
                </td>
                <td>{order.email}</td>
                <td>{order.tickets_count}</td>
                <td>
                  <strong style={{ color: "var(--color-accent)" }}>
                    {Number(order.total_amount).toFixed(2)} €
                  </strong>
                </td>
                <td>
                  <span
                    className="ticket-status-inline"
                    style={{ background: statusColor[order.status] || statusColor.pending }}
                  >
                    {order.status}
                  </span>
                </td>
                <td>
                  {new Date(order.created_at).toLocaleDateString("fr-FR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <div className="empty-state">Aucune commande enregistrée.</div>
        )}
      </section>
    </main>
  );
}

export default AdminOrders;