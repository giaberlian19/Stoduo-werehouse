const db = require("../config/database");

// Mengambil semua data stok gudang
const getAllWarehouseStocks = async () => {
  const result = await db.query(`
        SELECT
            ws.id,
            ws.warehouse_id,
            w.name AS warehouse_name,
            ws.product_id,
            p.code AS product_code,
            p.name AS product_name,
            p.unit,
            ws.quantity,
            ws.minimum_stock,
            ws.created_at,
            ws.updated_at
        FROM warehouse_stocks ws
        JOIN warehouses w ON ws.warehouse_id = w.id
        JOIN products p ON ws.product_id = p.id
        ORDER BY ws.id ASC
    `);

  return result.rows;
};

// Mengambil stok berdasarkan ID
const getWarehouseStockById = async (id) => {
  const result = await db.query(
    `
        SELECT *
        FROM warehouse_stocks
        WHERE id = $1
    `,
    [id],
  );

  return result.rows[0];
};

// Mengambil stok berdasarkan gudang dan produk
const getWarehouseStockByWarehouseAndProduct = async (
  warehouse_id,
  product_id,
) => {
  const result = await db.query(
    `
        SELECT *
        FROM warehouse_stocks
        WHERE warehouse_id = $1
        AND product_id = $2
    `,
    [warehouse_id, product_id],
  );

  return result.rows[0];
};

// Membuat data stok baru dengan jumlah awal 0
const createWarehouseStock = async (
  warehouse_id,
  product_id,
  minimum_stock = null,
) => {
  const result = await db.query(
    `
        INSERT INTO warehouse_stocks (
            warehouse_id,
            product_id,
            quantity,
            minimum_stock
        )
        VALUES ($1, $2, 0, $3)
        RETURNING *
    `,
    [warehouse_id, product_id, minimum_stock],
  );

  return result.rows[0];
};

// Mengubah batas minimum stok
const updateMinimumStock = async (id, minimum_stock) => {
  const result = await db.query(
    `
        UPDATE warehouse_stocks
        SET
            minimum_stock = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
    `,
    [minimum_stock, id],
  );

  return result.rows[0];
};

module.exports = {
  getAllWarehouseStocks,
  getWarehouseStockById,
  getWarehouseStockByWarehouseAndProduct,
  createWarehouseStock,
  updateMinimumStock,
};
