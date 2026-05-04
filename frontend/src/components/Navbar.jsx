import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { totalQuantity } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const close = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo" onClick={close}>
        <span className="logo-mark">ISE</span>
        <span className="logo-text">Institut des Soirées Étudiantes</span>
      </Link>

      <button
        className="nav-hamburger"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
      >
        {menuOpen ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
        )}
      </button>

      {menuOpen && (
        <div className="nav-close-overlay" onClick={close} aria-hidden="true" />
      )}

      <nav className={`navbar-links${menuOpen ? " nav-open" : ""}`}>
        <NavLink
          to="/"
          className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          onClick={close}
          end
        >
          Accueil
        </NavLink>

        <NavLink
          to="/catalogue"
          className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          onClick={close}
        >
          Catalogue
        </NavLink>

        {isAuthenticated && (
          <>
            <NavLink
              to="/cart"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              onClick={close}
            >
              Panier
              {totalQuantity > 0 && (
                <span className="cart-badge">{totalQuantity}</span>
              )}
            </NavLink>

            <NavLink
              to="/orders"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              onClick={close}
            >
              Commandes
            </NavLink>

            <NavLink
              to="/my-tickets"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              onClick={close}
            >
              Mes billets
            </NavLink>

            {isAdmin && (
              <>
                <NavLink
                  to="/admin"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                  onClick={close}
                  end
                >
                  Dashboard
                </NavLink>

                <NavLink
                  to="/admin/events"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                  onClick={close}
                >
                  Événements
                </NavLink>

                <NavLink
                  to="/admin/promo-codes"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                  onClick={close}
                >
                  Promos
                </NavLink>
              </>
            )}

            <NavLink
              to="/profile"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              onClick={close}
            >
              {user?.first_name || "Profil"}
            </NavLink>

            <button
              className="nav-link nav-button"
              onClick={() => {
                logout();
                close();
              }}
            >
              Déconnexion
            </button>
          </>
        )}

        {!isAuthenticated && (
          <>
            <NavLink
              to="/login"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              onClick={close}
            >
              Connexion
            </NavLink>

            <NavLink to="/register" className="nav-cta" onClick={close}>
              S'inscrire
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;