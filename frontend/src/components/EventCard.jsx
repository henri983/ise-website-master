import React from "react";
import { Link } from "react-router-dom";

const formatDate = (dateValue) => {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(dateValue));
};

const formatPrice = (minPrice, maxPrice) => {
  const min = Number(minPrice || 0);
  const max = Number(maxPrice || 0);

  if (min === 0 && max === 0) {
    return "Gratuit";
  }

  if (min === max) {
    return `${min.toFixed(2)} €`;
  }

  return `Dès ${min.toFixed(2)} €`;
};

function EventCard({ event }) {
  return (
    <article className="event-card">
      <div className="event-image-wrapper">
        <img
          src={event.image_url || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30"}
          alt={event.title}
          className="event-image"
        />

        <div className="event-price">
          {formatPrice(event.min_price, event.max_price)}
        </div>
      </div>

      <div className="event-content">
        <div className="event-meta">
          <span>{event.city || "Lille"}</span>
          <span>{formatDate(event.start_date)}</span>
        </div>

        <h3>{event.title}</h3>

        <p>{event.description}</p>

        <div className="event-location">
          {event.location}
        </div>

        <Link to={`/events/${event.id}`} className="event-button">
          Voir l’événement
        </Link>
      </div>
    </article>
  );
}

export default EventCard;