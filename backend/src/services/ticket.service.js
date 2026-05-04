const QRCode = require("qrcode");
const pool = require("../config/db");

const getTicketsByUserId = async (userId) => {
  const result = await pool.query(
    `
    SELECT
      t.id,
      t.order_id,
      t.user_id,
      t.event_id,
      t.ticket_type_id,
      t.qr_code,
      t.status,
      t.generated_at,
      e.title AS event_title,
      e.description AS event_description,
      e.location,
      e.address,
      e.city,
      e.start_date,
      e.end_date,
      e.image_url,
      tt.name AS ticket_name,
      tt.description AS ticket_description,
      tt.price,
      tt.ticket_kind
    FROM tickets t
    JOIN events e ON t.event_id = e.id
    JOIN ticket_types tt ON t.ticket_type_id = tt.id
    WHERE t.user_id = $1
    ORDER BY t.generated_at DESC
    `,
    [userId]
  );

  return result.rows;
};

const getTicketById = async (ticketId, userId, role) => {
  const params = [ticketId];

  let query = `
    SELECT
      t.id,
      t.order_id,
      t.user_id,
      t.event_id,
      t.ticket_type_id,
      t.qr_code,
      t.status,
      t.generated_at,
      e.title AS event_title,
      e.description AS event_description,
      e.location,
      e.address,
      e.city,
      e.start_date,
      e.end_date,
      e.image_url,
      tt.name AS ticket_name,
      tt.description AS ticket_description,
      tt.price,
      tt.ticket_kind,
      u.first_name,
      u.last_name,
      u.email
    FROM tickets t
    JOIN events e ON t.event_id = e.id
    JOIN ticket_types tt ON t.ticket_type_id = tt.id
    JOIN users u ON t.user_id = u.id
    WHERE t.id = $1
  `;

  if (role !== "admin" && role !== "scanner") {
    query += ` AND t.user_id = $2`;
    params.push(userId);
  }

  const result = await pool.query(query, params);

  return result.rows[0];
};

const generateTicketQrCode = async (ticketId, userId, role) => {
  const ticket = await getTicketById(ticketId, userId, role);

  if (!ticket) {
    return null;
  }

  const qrData = JSON.stringify({
    app: "ISE",
    ticketId: ticket.id,
    orderId: ticket.order_id,
    qrCode: ticket.qr_code,
    eventId: ticket.event_id,
    status: ticket.status
  });

  const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
    width: 320,
    margin: 2
  });

  return {
    ticket,
    qrCodeDataUrl
  };
};

const verifyTicketByQrCode = async (qrCode) => {
  const result = await pool.query(
    `
    SELECT
      t.id,
      t.order_id,
      t.qr_code,
      t.status,
      t.generated_at,
      e.title AS event_title,
      e.location,
      e.city,
      e.start_date,
      tt.name AS ticket_name,
      u.first_name,
      u.last_name,
      u.email
    FROM tickets t
    JOIN events e ON t.event_id = e.id
    JOIN ticket_types tt ON t.ticket_type_id = tt.id
    JOIN users u ON t.user_id = u.id
    WHERE t.qr_code = $1
    `,
    [qrCode]
  );

  return result.rows[0];
};

const checkInTicket = async (ticketId) => {
  const result = await pool.query(
    `
    UPDATE tickets
    SET status = 'used'
    WHERE id = $1
    RETURNING *
    `,
    [ticketId]
  );

  return result.rows[0];
};

module.exports = {
  getTicketsByUserId,
  getTicketById,
  generateTicketQrCode,
  verifyTicketByQrCode,
  checkInTicket
};