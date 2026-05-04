import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <span className="logo-mark">ISE</span>
            <span className="logo-text">Institut des Soirées Étudiantes</span>
          </div>
          <p>
            La billetterie événementielle dédiée aux étudiants de la métropole
            lilloise. Soirées, galas, afterworks — réservation 100% en ligne.
          </p>
          <div className="footer-tags">
            <span>🎉 Soirées</span>
            <span>🎟 QR Billets</span>
            <span>📍 Lille</span>
            <span>📱 Mobile-first</span>
          </div>
        </div>

        <div className="footer-col">
          <strong>Navigation</strong>
          <nav>
            <Link to="/">Accueil</Link>
            <Link to="/catalogue">Catalogue</Link>
            <Link to="/login">Connexion</Link>
            <Link to="/register">Inscription</Link>
          </nav>
        </div>

        <div className="footer-col">
          <strong>Mon compte</strong>
          <nav>
            <Link to="/profile">Mon profil</Link>
            <Link to="/cart">Mon panier</Link>
            <Link to="/orders">Mes commandes</Link>
            <Link to="/my-tickets">Mes billets</Link>
          </nav>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {year} ISE – Institut des Soirées Étudiantes · Lille</span>
        <span>Fait avec ❤️ pour les étudiants lillois</span>
      </div>
    </footer>
  );
}

export default Footer;