const Database_werehouse = require("../config/database");

// Mengambil semua transaksi stok
const getAllStockTransactions = async () => {
  const result = await Database_werehouse.query(`
        SELECT
            st.*,
            u.name AS user_name,
            ws.warehouse_id,
            w.name AS warehouse_name,
            p.name AS product_name,
            p.code AS product_code,
            p.unit
        FROM stock_transactions st
        JOIN users u ON st.user_id = u.id
        JOIN warehouse_stocks ws ON st.warehouse_stock_id = ws.id
        JOIN warehouses w ON ws.warehouse_id = w.id
        JOIN products p ON ws.product_id = p.id
        ORDER BY st.transaction_date DESC
    `);

  return result.rows;
};

// Mengambil transaksi berdasarkan ID
const getStockTransactionById = async (id) => {
  const result = await Database_werehouse.query(
    `
        SELECT *
        FROM stock_transactions
        WHERE id = $1
    `,
    [id],
  );

  return result.rows[0];
};

// Mengambil transaksi berdasarkan stok gudang
const getTransactionsByWarehouseStockId = async (warehouse_stock_id) => {
  const result = await Database_werehouse.query(
    `
        SELECT *
        FROM stock_transactions
        WHERE warehouse_stock_id = $1
        ORDER BY transaction_date DESC
    `,
    [warehouse_stock_id],
  );

  return result.rows;
};

// Membuat catatan audit
const createAudit = async (
  client,
  stock_transaction_id,
  actor_user_id,
  action,
  before_data,
  after_data,
) => {
  await client.query(
    `
        INSERT INTO stock_transaction_audits (
            stock_transaction_id,
            actor_user_id,
            action,
            before_data,
            after_data
        )
        VALUES ($1, $2, $3, $4::jsonb, $5::jsonb)
    `,
    [
      stock_transaction_id,
      actor_user_id,
      action,
      before_data ? JSON.stringify(before_data) : null,
      after_data ? JSON.stringify(after_data) : null,
    ],
  );
};

// Membuat transaksi barang masuk atau keluar
const createStockTransaction = async ({
  warehouse_stock_id,
  user_id,
  transaction_type,
  quantity,
  transaction_date = new Date(),
  note = null,
}) => {
  if (!["IN", "OUT"].includes(transaction_type)) {
    throw new Error("Tipe transaksi harus IN atau OUT");
  }

  if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
    throw new Error("Jumlah transaksi harus lebih dari 0");
  }

  const client = await Database_werehouse.connect();

  try {
    await client.query("BEGIN");

    // Mengunci data stok agar tidak diubah bersamaan
    const stockResult = await client.query(
      `
            SELECT *
            FROM warehouse_stocks
            WHERE id = $1
            FOR UPDATE
        `,
      [warehouse_stock_id],
    );

    if (stockResult.rows.length === 0) {
      throw new Error("Data stok gudang tidak ditemukan");
    }

    const stock = stockResult.rows[0];

    // Memeriksa stok jika transaksi barang keluar
    if (
      transaction_type === "OUT" &&
      Number(stock.quantity) < Number(quantity)
    ) {
      throw new Error("Stok tidak mencukupi");
    }

    // Memperbarui jumlah stok
    const newQuantity =
      transaction_type === "IN"
        ? Number(stock.quantity) + Number(quantity)
        : Number(stock.quantity) - Number(quantity);

    await client.query(
      `
            UPDATE warehouse_stocks
            SET quantity = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `,
      [newQuantity, warehouse_stock_id],
    );

    // Menyimpan transaksi
    const transactionResult = await client.query(
      `
            INSERT INTO stock_transactions (
                warehouse_stock_id,
                user_id,
                transaction_type,
                quantity,
                transaction_date,
                note
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `,
      [
        warehouse_stock_id,
        user_id,
        transaction_type,
        quantity,
        transaction_date,
        note,
      ],
    );

    const transaction = transactionResult.rows[0];

    // Menyimpan audit CREATE
    await createAudit(
      client,
      transaction.id,
      user_id,
      "CREATE",
      null,
      transaction,
    );

    await client.query("COMMIT");

    return transaction;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Memperbarui transaksi yang belum dibatalkan
const updateStockTransaction = async (
  id,
  actor_user_id,
  { transaction_type, quantity, transaction_date, note },
) => {
  if (!["IN", "OUT"].includes(transaction_type)) {
    throw new Error("Tipe transaksi harus IN atau OUT");
  }

  if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
    throw new Error("Jumlah transaksi harus lebih dari 0");
  }

  const client = await Database_werehouse.connect();

  try {
    await client.query("BEGIN");

    // Mengunci transaksi
    const transactionResult = await client.query(
      `
            SELECT *
            FROM stock_transactions
            WHERE id = $1
            FOR UPDATE
        `,
      [id],
    );

    if (transactionResult.rows.length === 0) {
      throw new Error("Transaksi tidak ditemukan");
    }

    const oldTransaction = transactionResult.rows[0];

    if (oldTransaction.voided_at !== null) {
      throw new Error("Transaksi yang sudah VOID tidak dapat diubah");
    }

    // Mengunci data stok
    const stockResult = await client.query(
      `
            SELECT *
            FROM warehouse_stocks
            WHERE id = $1
            FOR UPDATE
        `,
      [oldTransaction.warehouse_stock_id],
    );

    const stock = stockResult.rows[0];

    // Mengembalikan dampak transaksi lama
    let restoredQuantity = Number(stock.quantity);

    if (oldTransaction.transaction_type === "IN") {
      restoredQuantity -= Number(oldTransaction.quantity);
    } else {
      restoredQuantity += Number(oldTransaction.quantity);
    }

    if (restoredQuantity < 0) {
      throw new Error(
        "Transaksi tidak dapat diperbarui karena stok tidak mencukupi",
      );
    }

    // Menerapkan transaksi baru
    let newQuantity = restoredQuantity;

    if (transaction_type === "IN") {
      newQuantity += Number(quantity);
    } else {
      if (restoredQuantity < Number(quantity)) {
        throw new Error("Stok tidak mencukupi");
      }

      newQuantity -= Number(quantity);
    }

    // Memperbarui jumlah stok
    await client.query(
      `
            UPDATE warehouse_stocks
            SET quantity = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `,
      [newQuantity, oldTransaction.warehouse_stock_id],
    );

    // Memperbarui data transaksi
    const updatedResult = await client.query(
      `
            UPDATE stock_transactions
            SET
                transaction_type = $1,
                quantity = $2,
                transaction_date = $3,
                note = $4,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $5
            RETURNING *
        `,
      [
        transaction_type,
        quantity,
        transaction_date ?? oldTransaction.transaction_date,
        note === undefined ? oldTransaction.note : note,
        id,
      ],
    );

    const updatedTransaction = updatedResult.rows[0];

    // Menyimpan audit UPDATE
    await createAudit(
      client,
      id,
      actor_user_id,
      "UPDATE",
      oldTransaction,
      updatedTransaction,
    );

    await client.query("COMMIT");

    return updatedTransaction;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Membatalkan transaksi tanpa menghapus riwayat
const voidStockTransaction = async (id, actor_user_id) => {
  const client = await Database_werehouse.connect();

  try {
    await client.query("BEGIN");

    // Mengunci transaksi
    const transactionResult = await client.query(
      `
            SELECT *
            FROM stock_transactions
            WHERE id = $1
            FOR UPDATE
        `,
      [id],
    );

    if (transactionResult.rows.length === 0) {
      throw new Error("Transaksi tidak ditemukan");
    }

    const transaction = transactionResult.rows[0];

    if (transaction.voided_at !== null) {
      throw new Error("Transaksi sudah pernah dibatalkan");
    }

    // Mengunci stok gudang
    const stockResult = await client.query(
      `
            SELECT *
            FROM warehouse_stocks
            WHERE id = $1
            FOR UPDATE
        `,
      [transaction.warehouse_stock_id],
    );

    const stock = stockResult.rows[0];

    // Mengembalikan dampak transaksi
    let newQuantity = Number(stock.quantity);

    if (transaction.transaction_type === "IN") {
      newQuantity -= Number(transaction.quantity);

      if (newQuantity < 0) {
        throw new Error(
          "Transaksi tidak dapat dibatalkan karena stok tidak mencukupi",
        );
      }
    } else {
      newQuantity += Number(transaction.quantity);
    }

    // Memperbarui stok
    await client.query(
      `
            UPDATE warehouse_stocks
            SET quantity = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `,
      [newQuantity, transaction.warehouse_stock_id],
    );

    // Menandai transaksi sebagai VOID
    const voidResult = await client.query(
      `
            UPDATE stock_transactions
            SET
                voided_at = CURRENT_TIMESTAMP,
                voided_by_user_id = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `,
      [actor_user_id, id],
    );

    const voidedTransaction = voidResult.rows[0];

    // Menyimpan audit VOID
    await createAudit(
      client,
      id,
      actor_user_id,
      "VOID",
      transaction,
      voidedTransaction,
    );

    await client.query("COMMIT");

    return voidedTransaction;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  getAllStockTransactions,
  getStockTransactionById,
  getTransactionsByWarehouseStockId,
  createStockTransaction,
  updateStockTransaction,
  voidStockTransaction,
};
