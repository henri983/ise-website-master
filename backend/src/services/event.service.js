const pool = require("../config/db");

const getAllEvents = async (filters = {}) => {
  const { search, city, price, status = "published" } = filters;

  let query = `
    SELECT 
      e.id,
      e.title,
      e.description,
      e.location,
      e.address,
      e.city,
      e.start_date,
      e.end_date,
      e.image_url,
      e.status,
      e.total_capacity,
      e.created_at,
      u.first_name AS creator_first_name,
      u.last_name AS creator_last_name,
      COALESCE(MIN(tt.price), 0) AS min_price,
      COALESCE(MAX(tt.price), 0) AS max_price,
      COALESCE(SUM(tt.quantity_available), 0) AS total_tickets_available,
      COALESCE(SUM(tt.quantity_sold), 0) AS total_tickets_sold
    FROM events e
    LEFT JOIN users u ON e.created_by = u.id
    LEFT JOIN ticket_types tt ON e.id = tt.event_id
    WHERE e.status = $1
  `;

  const params = [status];
  let paramIndex = 2;

  if (search) {
    query += ` AND (
      LOWER(e.title) LIKE LOWER($${paramIndex})
      OR LOWER(e.description) LIKE LOWER($${paramIndex})
      OR LOWER(e.location) LIKE LOWER($${paramIndex})
    )`;
    params.push(`%${search}%`);
    paramIndex++;
  }

  if (city) {
    query += ` AND LOWER(e.city) = LOWER($${paramIndex})`;
    params.push(city);
    paramIndex++;
  }

  query += `
    GROUP BY e.id, u.first_name, u.last_name
  `;

  if (price === "free") {
    query += ` HAVING COALESCE(MIN(tt.price), 0) = 0`;
  }

  if (price === "paid") {
    query += ` HAVING COALESCE(MAX(tt.price), 0) > 0`;
  }

  query += ` ORDER BY e.start_date ASC`;

  const result = await pool.query(query, params);
  return result.rows;
};

const getFeaturedEvents = async () => {
  const result = await pool.query(
    `
    SELECT 
      e.id,
      e.title,
      e.description,
      e.location,
      e.city,
      e.start_date,
      e.end_date,
      e.image_url,
      e.total_capacity,
      COALESCE(MIN(tt.price), 0) AS min_price,
      COALESCE(MAX(tt.price), 0) AS max_price
    FROM events e
    LEFT JOIN ticket_types tt ON e.id = tt.event_id
    WHERE e.status = 'published'
    GROUP BY e.id
    ORDER BY e.start_date ASC
    LIMIT 6
    `
  );

  return result.rows;
};

const getEventById = async (id) => {
  const result = await pool.query(
    `
    SELECT 
      e.id,
      e.title,
      e.description,
      e.location,
      e.address,
      e.city,
      e.start_date,
      e.end_date,
      e.image_url,
      e.status,
      e.total_capacity,
      e.created_by,
      e.created_at,
      u.first_name AS creator_first_name,
      u.last_name AS creator_last_name
    FROM events e
    LEFT JOIN users u ON e.created_by = u.id
    WHERE e.id = $1
    `,
    [id]
  );

  return result.rows[0];
};

const getTicketTypesByEventId = async (eventId) => {
  const result = await pool.query(
    `
    SELECT
      id,
      event_id,
      name,
      description,
      price,
      ticket_kind,
      quantity_available,
      quantity_sold,
      sale_start,
      sale_end
    FROM ticket_types
    WHERE event_id = $1
    ORDER BY price ASC
    `,
    [eventId]
  );

  return result.rows;
};

const createEvent = async ({
  title,
  description,
  location,
  address,
  city,
  startDate,
  endDate,
  imageUrl,
  status,
  totalCapacity,
  createdBy
}) => {
  const result = await pool.query(
    `
    INSERT INTO events (
      title,
      description,
      location,
      address,
      city,
      start_date,
      end_date,
      image_url,
      status,
      total_capacity,
      created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    RETURNING *
    `,
    [
      title,
      description,
      location,
      address,
      city || "Lille",
      startDate,
      endDate,
      imageUrl,
      status || "draft",
      totalCapacity,
      createdBy
    ]
  );

  return result.rows[0];
};

const updateEvent = async (id, eventData) => {
  const {
    title,
    description,
    location,
    address,
    city,
    startDate,
    endDate,
    imageUrl,
    status,
    totalCapacity
  } = eventData;

  const result = await pool.query(
    `
    UPDATE events
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      location = COALESCE($3, location),
      address = COALESCE($4, address),
      city = COALESCE($5, city),
      start_date = COALESCE($6, start_date),
      end_date = COALESCE($7, end_date),
      image_url = COALESCE($8, image_url),
      status = COALESCE($9, status),
      total_capacity = COALESCE($10, total_capacity)
    WHERE id = $11
    RETURNING *
    `,
    [
      title,
      description,
      location,
      address,
      city,
      startDate,
      endDate,
      imageUrl,
      status,
      totalCapacity,
      id
    ]
  );

  return result.rows[0];
};

const deleteEvent = async (id) => {
  const result = await pool.query(
    `
    DELETE FROM events
    WHERE id = $1
    RETURNING *
    `,
    [id]
  );

  return result.rows[0];
};

const createTicketType = async ({
  eventId,
  name,
  description,
  price,
  ticketKind,
  quantityAvailable,
  saleStart,
  saleEnd
}) => {
  const result = await pool.query(
    `
    INSERT INTO ticket_types (
      event_id,
      name,
      description,
      price,
      ticket_kind,
      quantity_available,
      sale_start,
      sale_end
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *
    `,
    [
      eventId,
      name,
      description,
      price,
      ticketKind,
      quantityAvailable,
      saleStart,
      saleEnd
    ]
  );

  return result.rows[0];
};

module.exports = {
  getAllEvents,
  getFeaturedEvents,
  getEventById,
  getTicketTypesByEventId,
  createEvent,
  updateEvent,
  deleteEvent,
  createTicketType
};