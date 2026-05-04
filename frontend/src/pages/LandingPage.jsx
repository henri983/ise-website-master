import React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFeaturedEvents } from "../services/eventService";
import EventCard from "../components/EventCard";
import LoadingSpinner from "../components/LoadingSpinner";

function LandingPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFeaturedEvents = async () => {
    try {
      const data = await getFeaturedEvents();
      setEvents(data.events || []);
    } catch (error) {
      console.error("Erreur chargement événements à la une :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeaturedEvents();
  }, []);

  return (
    <main>
      {/* ── HERO ── */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="badge">Métropole Lilloise</div>

          <h1>
            ISE
            <span>Institut des Soirées Étudiantes</span>
          </h1>

          <p>
            Découvre les meilleurs événements étudiants de Lille, réserve tes billets
            en ligne et récupère ton QR Code directement depuis ton espace personnel.
          </p>

          <div className="hero-actions">
            <Link to="/catalogue" className="btn-primary">
              Explorer les événements
            </Link>
            <a href="#how-it-works" className="btn-secondary">
              Comment ça marche ?
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>100%</strong>
              <span>Mobile-first</span>
            </div>
            <div>
              <strong>QR</strong>
              <span>Billets sécurisés</span>
            </div>
            <div>
              <strong>Lille</strong>
              <span>Étudiants locaux</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="section">
        <div className="section-heading centered">
          <span className="section-kicker">Simple &amp; Rapide</span>
          <h2>Comment ça marche ?</h2>
          <p>Réserve ta place en 3 étapes depuis ton téléphone.</p>
        </div>

        <div className="how-steps">
          <div className="how-step">
            <div className="step-number">01</div>
            <h3>Explore le catalogue</h3>
            <p>
              Parcours les soirées, galas et events étudiants disponibles dans
              la métropole lilloise.
            </p>
          </div>

          <div className="how-step-arrow">→</div>

          <div className="how-step">
            <div className="step-number">02</div>
            <h3>Réserve ton billet</h3>
            <p>
              Choisis ton type de billet, ajoute-le au panier et valide ta
              commande en quelques secondes.
            </p>
          </div>

          <div className="how-step-arrow">→</div>

          <div className="how-step">
            <div className="step-number">03</div>
            <h3>Accède avec ton QR Code</h3>
            <p>
              Retrouve ton billet avec QR Code unique dans ton espace personnel
              et présente-le à l'entrée.
            </p>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="section">
        <div className="section-heading centered">
          <span className="section-kicker">Pourquoi ISE</span>
          <h2>La billetterie pensée pour toi</h2>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">🎟</span>
            <h3>Billets QR Code</h3>
            <p>
              Chaque billet génère un QR Code unique et sécurisé, scanné à
              l'entrée pour un accès rapide et sans contact.
            </p>
          </div>

          <div className="feature-card">
            <span className="feature-icon">📱</span>
            <h3>100% Mobile</h3>
            <p>
              Interface optimisée pour ton téléphone. Réserve, consulte et
              présente tes billets en déplacement.
            </p>
          </div>

          <div className="feature-card">
            <span className="feature-icon">🏷</span>
            <h3>Codes promo</h3>
            <p>
              Profite de réductions exclusives avec des codes promo partagés
              par les associations étudiantes.
            </p>
          </div>

          <div className="feature-card">
            <span className="feature-icon">📍</span>
            <h3>Local &amp; Étudiant</h3>
            <p>
              Créée par et pour les étudiants de la métropole lilloise.
              Soirées, galas, afterworks et bien plus.
            </p>
          </div>
        </div>
      </section>

      {/* ── FEATURED EVENTS ── */}
      <section id="featured" className="section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">À la une</span>
            <h2>Les prochaines soirées ISE</h2>
          </div>

          <Link to="/catalogue" className="section-link">
            Voir tout →
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Chargement des événements..." />
        ) : events.length > 0 ? (
          <div className="event-grid">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            Aucun événement à la une pour le moment.
            <br />
            <Link to="/catalogue">Voir le catalogue complet</Link>
          </div>
        )}
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="cta-content">
          <span className="section-kicker">Rejoins la communauté</span>
          <h2>Prêt à vivre les meilleures soirées de Lille ?</h2>
          <p>
            Crée ton compte gratuitement et accède à toute la billetterie ISE.
            Tes billets t'attendent.
          </p>
          <div className="cta-actions">
            <Link to="/register" className="btn-primary">
              Créer mon compte
            </Link>
            <Link to="/catalogue" className="btn-secondary">
              Explorer d'abord
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LandingPage;