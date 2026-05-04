const pool = require("../config/db");

const getAdminStats = async () => {
  const usersResult = await pool.query(`SELECT COUNT(*)::int AS total FROM users`);
  const eventsResult = await pool.query(`SELECT COUNT(*)::int AS total FROM events`);
  const ordersResult = await pool.query(`SELECT COUNT(*)::int AS total FROM orders`);
  const ticketsResult = await pool.query(`SELECT COUNT(*)::int AS total FROM tickets`);

  const revenueResult = await pool.query(
    `
    SELECT COALESCE(SUM(total_amount), 0)::numeric(10,2) AS total
    FROM orders
    WHERE status = 'validated'
    `
  );

  const validTicketsResult = await pool.query(
    `
    SELECT COUNT(*)::int AS total
    FROM tickets
    WHERE status = 'valid'
    `
  );

  const usedTicketsResult = await pool.query(
    `
    SELECT COUNT(*)::int AS total
    FROM tickets
    WHERE status = 'used'
    `
  );

  const recentOrdersResult = await pool.query(
    `
    SELECT
      o.id,
      o.total_amount,
      o.status,
      o.created_at,
      u.first_name,
      u.last_name,
      u.email,
      COUNT(t.id)::int AS tickets_count
    FROM orders o
    JOIN users u ON o.user_id = u.id
    LEFT JOIN tickets t ON o.id = t.order_id
    GROUP BY o.id, u.id
    ORDER BY o.created_at DESC
    LIMIT 5
    `
  );

  const topEventsResult = await pool.query(
    `
    SELECT
      e.id,
      e.title,
      e.location,
      e.city,
      e.start_date,
      COUNT(t.id)::int AS tickets_sold
    FROM events e
    LEFT JOIN tickets t ON e.id = t.event_id
    GROUP BY e.id
    ORDER BY tickets_sold DESC
    LIMIT 5
    `
  );

  return {
    totals: {
      users: usersResult.rows[0].total,
      events: eventsResult.rows[0].total,
      orders: ordersResult.rows[0].total,
      tickets: ticketsResult.rows[0].total,
      revenue: Number(revenueResult.rows[0].total),
      validTickets: validTicketsResult.rows[0].total,
      usedTickets: usedTicketsResult.rows[0].total
    },
    recentOrders: recentOrdersResult.rows,
    topEvents: topEventsResult.rows
  };
};

const getAllUsers = async () => {
  const result = await pool.query(
    `
    SELECT
      id,
      first_name,
      last_name,
      email,
      role,
      created_at
    FROM users
    ORDER BY created_at DESC
    `
  );

  return result.rows;
};

const getAllOrders = async () => {
  const result = await pool.query(
    `
    SELECT
      o.id,
      o.total_amount,
      o.status,
      o.created_at,
      u.first_name,
      u.last_name,
      u.email,
      COUNT(t.id)::int AS tickets_count
    FROM orders o
    JOIN users u ON o.user_id = u.id
    LEFT JOIN tickets t ON o.id = t.order_id
    GROUP BY o.id, u.id
    ORDER BY o.created_at DESC
    `
  );

  return result.rows;
};

const getAllTickets = async () => {
  const result = await pool.query(
    `
    SELECT
      t.id,
      t.order_id,
      t.status,
      t.generated_at,
      e.title AS event_title,
      e.start_date,
      e.location,
      tt.name AS ticket_name,
      u.first_name,
      u.last_name,
      u.email
    FROM tickets t
    JOIN events e ON t.event_id = e.id
    JOIN ticket_types tt ON t.ticket_type_id = tt.id
    JOIN users u ON t.user_id = u.id
    ORDER BY t.generated_at DESC
    `
  );

  return result.rows;
};

module.exports = {
  getAdminStats,
  getAllUsers,
  getAllOrders,
  getAllTickets
};