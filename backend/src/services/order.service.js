const { v4: uuidv4 } = require("uuid");
const pool = require("../config/db");

const {
  validatePromoCode,
  incrementPromoUsage
} = require("./promo.service");

const getTicketTypeById = async (ticketTypeId) => {
  const result = await pool.query(
    `
    SELECT 
      tt.id,
      tt.event_id,
      tt.name,
      tt.price,
      tt.ticket_kind,
      tt.quantity_available,
      tt.quantity_sold,
      e.title AS event_title,
      e.start_date,
      e.location,
      e.city
    FROM ticket_types tt
    JOIN events e ON tt.event_id = e.id
    WHERE tt.id = $1
    `,
    [ticketTypeId]
  );

  return result.rows[0];
};

const createOrderWithTickets = async ({ userId, items, promoCode }) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (!items || items.length === 0) {
      throw new Error("Le panier est vide.");
    }

    let totalAmount = 0;
    const preparedItems = [];

    for (const item of items) {
      const ticketTypeResult = await client.query(
        `
        SELECT 
          tt.id,
          tt.event_id,
          tt.name,
          tt.price,
          tt.ticket_kind,
          tt.quantity_available,
          tt.quantity_sold
        FROM ticket_types tt
        WHERE tt.id = $1
        FOR UPDATE
        `,
        [item.ticketTypeId]
      );

      const ticketType = ticketTypeResult.rows[0];

      if (!ticketType) {
        throw new Error("Type de billet introuvable.");
      }

      const quantity = Number(item.quantity || 1);
      const remaining = Number(ticketType.quantity_available) - Number(ticketType.quantity_sold);

      if (quantity <= 0) {
        throw new Error("La quantité doit être supérieure à 0.");
      }

      if (quantity > remaining) {
        throw new Error(`Stock insuffisant pour le billet ${ticketType.name}.`);
      }

      const unitPrice = Number(ticketType.price);
      totalAmount += unitPrice * quantity;

      preparedItems.push({
        ticketType,
        quantity,
        unitPrice
      });
    }

    let promoCodeId = null;
    let finalAmount = totalAmount;
    let discountAmount = 0;

    if (promoCode) {
      const promoResult = await validatePromoCode(promoCode, totalAmount);
      promoCodeId = promoResult.promo.id;
      finalAmount = promoResult.finalAmount;
      discountAmount = promoResult.discountAmount;
    }

    const orderResult = await client.query(
      `
      INSERT INTO orders (
        user_id,
        promo_code_id,
        total_amount,
        status
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [userId, promoCodeId, finalAmount, "validated"]
    );

    const order = orderResult.rows[0];
    const generatedTickets = [];

    for (const item of preparedItems) {
      const { ticketType, quantity } = item;

      for (let index = 0; index < quantity; index++) {
        const qrPayload = `ISE-${order.id}-${ticketType.id}-${uuidv4()}`;

        const ticketResult = await client.query(
          `
          INSERT INTO tickets (
            order_id,
            user_id,
            event_id,
            ticket_type_id,
            qr_code,
            status
          )
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
          `,
          [
            order.id,
            userId,
            ticketType.event_id,
            ticketType.id,
            qrPayload,
            "valid"
          ]
        );

        generatedTickets.push(ticketResult.rows[0]);
      }

      await client.query(
        `
        UPDATE ticket_types
        SET quantity_sold = quantity_sold + $1
        WHERE id = $2
        `,
        [quantity, ticketType.id]
      );
    }

    await client.query(
      `
      INSERT INTO payments (
        order_id,
        amount,
        method,
        status,
        transaction_reference,
        paid_at
      )
      VALUES ($1, $2, $3, $4, $5, NOW())
      `,
      [
        order.id,
        finalAmount,
        finalAmount === 0 ? "free" : "mock_payment",
        "paid",
        `MOCK-${uuidv4()}`
      ]
    );

    if (promoCodeId) {
      await incrementPromoUsage(promoCodeId, client);
    }

    await client.query("COMMIT");

    return {
      order,
      tickets: generatedTickets,
      originalAmount: totalAmount,
      discountAmount,
      finalAmount
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getOrdersByUserId = async (userId) => {
  const result = await pool.query(
    `
    SELECT
      o.id,
      o.total_amount,
      o.status,
      o.created_at,
      pc.code AS promo_code,
      COUNT(t.id) AS tickets_count
    FROM orders o
    LEFT JOIN tickets t ON o.id = t.order_id
    LEFT JOIN promo_codes pc ON o.promo_code_id = pc.id
    WHERE o.user_id = $1
    GROUP BY o.id, pc.code
    ORDER BY o.created_at DESC
    `,
    [userId]
  );

  return result.rows;
};

const getOrderById = async (orderId, userId, role) => {
  const params = [orderId];

  let query = `
    SELECT
      o.id,
      o.user_id,
      o.promo_code_id,
      o.total_amount,
      o.status,
      o.created_at,
      pc.code AS promo_code,
      p.method AS payment_method,
      p.status AS payment_status,
      p.transaction_reference
    FROM orders o
    LEFT JOIN payments p ON o.id = p.order_id
    LEFT JOIN promo_codes pc ON o.promo_code_id = pc.id
    WHERE o.id = $1
  `;

  if (role !== "admin") {
    query += ` AND o.user_id = $2`;
    params.push(userId);
  }

  const orderResult = await pool.query(query, params);
  const order = orderResult.rows[0];

  if (!order) {
    return null;
  }

  const ticketsResult = await pool.query(
    `
    SELECT
      t.id,
      t.status,
      t.generated_at,
      e.title AS event_title,
      e.start_date,
      e.location,
      e.city,
      tt.name AS ticket_name,
      tt.price
    FROM tickets t
    JOIN events e ON t.event_id = e.id
    JOIN ticket_types tt ON t.ticket_type_id = tt.id
    WHERE t.order_id = $1
    ORDER BY t.generated_at ASC
    `,
    [orderId]
  );

  return {
    ...order,
    tickets: ticketsResult.rows
  };
};

module.exports = {
  getTicketTypeById,
  createOrderWithTickets,
  getOrdersByUserId,
  getOrderById
};