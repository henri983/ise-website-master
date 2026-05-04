import React from "react";
import { useEffect, useState } from "react";
import { getEvents } from "../services/eventService";
import EventCard from "../components/EventCard";
import LoadingSpinner from "../components/LoadingSpinner";

function CataloguePage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    city: "",
    price: ""
  });
  const [loading, setLoading] = useState(true);

  const loadEvents = async () => {
    try {
      setLoading(true);

      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== "")
      );

      const data = await getEvents(cleanFilters);
      setEvents(data.events || []);
    } catch (error) {
      console.error("Erreur chargement catalogue :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    loadEvents();
  };

  const handleReset = () => {
    setFilters({ search: "", city: "", price: "" });
    setTimeout(loadEvents, 0);
  };

  return (
    <main className="page">
      <section className="page-header">
        <span className="section-kicker">Catalogue</span>
        <h1>Explore les événements étudiants</h1>
        <p>
          Filtre les soirées, afterworks, galas et événements étudiants
          disponibles dans la métropole lilloise.
        </p>
      </section>

      <section className="filter-card">
        <form onSubmit={handleSubmit} className="filters">
          <div className="field">
            <label>Recherche</label>
            <input
              type="text"
              placeholder="Ex : gala, tech, neon..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Ville</label>
            <input
              type="text"
              placeholder="Lille"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Prix</label>
            <select
              value={filters.price}
              onChange={(e) => setFilters({ ...filters, price: e.target.value })}
            >
              <option value="">Tous</option>
              <option value="free">Gratuit</option>
              <option value="paid">Payant</option>
            </select>
          </div>

          <button type="submit" className="btn-primary">
            Filtrer
          </button>

          <button type="button" className="btn-secondary" onClick={handleReset}>
            Réinitialiser
          </button>
        </form>
      </section>

      <section className="section compact-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Résultats</span>
            <h2>
              {loading ? "..." : events.length}{" "}
              <span className="results-count">événement(s)</span>
            </h2>
          </div>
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
            <p style={{ fontSize: "40px", margin: "0 0 16px" }}>🔍</p>
            Aucun événement trouvé pour ces critères.
            <br />
            <button
              className="btn-secondary"
              style={{ marginTop: "16px" }}
              onClick={handleReset}
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default CataloguePage;