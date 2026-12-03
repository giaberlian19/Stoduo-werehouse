const db = require("../config/database");

// Mengambil seluruh riwayat audit
const getAllAudits = async () => {
  const result = await db.query(`
        SELECT
            sta.id,
            sta.stock_transaction_id,
            sta.actor_user_id,
            u.name AS actor_name,
            sta.action,
            sta.before_data,
            sta.after_data,
            sta.created_at
        FROM stock_transaction_audits sta
        JOIN users u ON sta.actor_user_id = u.id
        ORDER BY sta.created_at DESC
    `);

  return result.rows;
};

// Mengambil audit berdasarkan ID
const getAuditById = async (id) => {
  const result = await db.query(
    `
        SELECT
            sta.*,
            u.name AS actor_name
        FROM stock_transaction_audits sta
        JOIN users u ON sta.actor_user_id = u.id
        WHERE sta.id = $1
    `,
    [id],
  );

  return result.rows[0];
};

// Mengambil seluruh riwayat berdasarkan transaksi
const getAuditsByTransactionId = async (stock_transaction_id) => {
  const result = await db.query(
    `
        SELECT
            sta.id,
            sta.stock_transaction_id,
            sta.actor_user_id,
            u.name AS actor_name,
            sta.action,
            sta.before_data,
            sta.after_data,
            sta.created_at
        FROM stock_transaction_audits sta
        JOIN users u ON sta.actor_user_id = u.id
        WHERE sta.stock_transaction_id = $1
        ORDER BY sta.created_at ASC
    `,
    [stock_transaction_id],
  );

  return result.rows;
};

module.exports = {
  getAllAudits,
  getAuditById,
  getAuditsByTransactionId,
};
