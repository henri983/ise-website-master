import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import LoadingSpinner from "../../components/LoadingSpinner";
import { getAdminStats } from "../../services/adminService";

const statCards = [
  { key: "users",        label: "Utilisateurs",    icon: "👥" },
  { key: "events",       label: "Événements",       icon: "🎉" },
  { key: "orders",       label: "Commandes",        icon: "📦" },
  { key: "tickets",      label: "Billets",          icon: "🎟" },
  { key: "validTickets", label: "Billets valides",  icon: "✅" },
  { key: "usedTickets",  label: "Billets utilisés", icon: "🔒" },
];

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    try {
      const data = await getAdminStats();
      setStats(data.stats);
    } catch (error) {
      console.error("Erreur stats admin :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <main className="page">
        <LoadingSpinner label="Chargement du dashboard admin..." />
      </main>
    );
  }

  return (
    <main className="page">
      <section className="admin-header">
        <div>
          <span className="section-kicker">Admin</span>
          <h1>Dashboard ISE</h1>
          <p>
            Pilote les ventes, les utilisateurs, les billets et le contrôle
            d'entrée.
          </p>
        </div>

        <div className="admin-actions">
          <Link to="/admin/events" className="btn-secondary">
            Événements
          </Link>
          <Link to="/admin/promo-codes" className="btn-secondary">
            Codes promos
          </Link>
          <Link to="/admin/users" className="btn-secondary">
            Utilisateurs
          </Link>
          <Link to="/admin/orders" className="btn-secondary">
            Commandes
          </Link>
          <Link to="/admin/scanner" className="btn-primary">
            Scanner QR
          </Link>
        </div>
      </section>

      {/* CA mis en avant */}
      <div style={{ width: "min(1180px, calc(100% - 40px))", margin: "0 auto 24px" }}>
        <div
          className="admin-stat-card"
          style={{
            background: "linear-gradient(135deg, rgba(255,15,123,0.18), rgba(255,138,0,0.14))",
            border: "1px solid rgba(255,196,0,0.3)",
          }}
        >
          <span className="stat-icon">💰</span>
          <span>Chiffre d'affaires simulé</span>
          <strong style={{ fontSize: "42px" }}>
            {Number(stats?.totals.revenue || 0).toFixed(2)} €
          </strong>
        </div>
      </div>

      <section className="admin-stats-grid">
        {statCards.map(({ key, label, icon }) => (
          <div key={key} className="admin-stat-card">
            <span className="stat-icon">{icon}</span>
            <span>{label}</span>
            <strong>{stats?.totals[key] ?? "—"}</strong>
          </div>
        ))}
      </section>

      <section className="admin-two-columns">
        <div className="admin-panel">
          <h2>Dernières commandes</h2>

          {stats?.recentOrders?.length === 0 ? (
            <p className="admin-muted">Aucune commande.</p>
          ) : (
            <div className="admin-list">
              {stats?.recentOrders?.map((order) => (
                <div key={order.id} className="admin-list-item">
                  <strong>
                    {order.first_name} {order.last_name}
                  </strong>
                  <span>{order.email}</span>
                  <span>
                    {order.tickets_count} billet(s) ·{" "}
                    {Number(order.total_amount).toFixed(2)} €
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-panel">
          <h2>Top événements</h2>

          {stats?.topEvents?.length === 0 ? (
            <p className="admin-muted">Aucun événement.</p>
          ) : (
            <div className="admin-list">
              {stats?.topEvents?.map((event) => (
                <div key={event.id} className="admin-list-item">
                  <strong>{event.title}</strong>
                  <span>
                    {event.location} · {event.city}
                  </span>
                  <span>{event.tickets_sold} billet(s) vendu(s)</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;