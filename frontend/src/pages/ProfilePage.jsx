import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProfilePage() {
  const { user, logout } = useAuth();

  const initials = [user?.first_name?.[0], user?.last_name?.[0]]
    .filter(Boolean)
    .join("")
    .toUpperCase();

  return (
    <main className="page">
      <section className="profile-layout">
        <div className="profile-card">
          <div className="profile-avatar">{initials || "?"}</div>

          <span className="section-kicker">Profil</span>
          <h1>Mon espace ISE</h1>

          <div className="profile-info">
            <div>
              <span>Prénom</span>
              <strong>{user?.first_name}</strong>
            </div>

            <div>
              <span>Nom</span>
              <strong>{user?.last_name}</strong>
            </div>

            <div>
              <span>Email</span>
              <strong>{user?.email}</strong>
            </div>

            <div>
              <span>Rôle</span>
              <strong className={user?.role === "admin" ? "role-admin" : ""}>
                {user?.role === "admin" ? "Administrateur" : "Étudiant"}
              </strong>
            </div>
          </div>

          <button className="btn-secondary full-width" onClick={logout}>
            Se déconnecter
          </button>
        </div>

        <div className="profile-actions-card">
          <h2>Mes raccourcis</h2>

          <div className="profile-actions">
            <Link to="/cart" className="profile-action">
              <div className="profile-action-icon">🛒</div>
              <div>
                <strong>Panier</strong>
                <span>Consulter les billets sélectionnés</span>
              </div>
            </Link>

            <Link to="/orders" className="profile-action">
              <div className="profile-action-icon">📦</div>
              <div>
                <strong>Mes commandes</strong>
                <span>Consulter l'historique de mes achats</span>
              </div>
            </Link>

            <Link to="/my-tickets" className="profile-action">
              <div className="profile-action-icon">🎟</div>
              <div>
                <strong>Mes billets</strong>
                <span>Accéder aux billets et QR Codes</span>
              </div>
            </Link>

            <Link to="/catalogue" className="profile-action">
              <div className="profile-action-icon">🎉</div>
              <div>
                <strong>Catalogue</strong>
                <span>Explorer les événements disponibles</span>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ProfilePage;