import React from "react";
import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <main className="notfound-page">
      <div className="notfound-content">
        <div className="notfound-code">404</div>
        <span className="section-kicker">Page introuvable</span>
        <h1>Tu t'es perdu ?</h1>
        <p>
          Cette page n'existe pas ou a été déplacée. Retourne à l'accueil ou
          explore les événements disponibles.
        </p>
        <div className="notfound-actions">
          <Link to="/" className="btn-primary">
            Retour à l'accueil
          </Link>
          <Link to="/catalogue" className="btn-secondary">
            Voir le catalogue
          </Link>
        </div>
      </div>
    </main>
  );
}

export default NotFoundPage;