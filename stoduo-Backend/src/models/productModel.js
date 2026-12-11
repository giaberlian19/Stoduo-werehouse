const Database_werehouse = require("../config/database");

// Mengambil seluruh data produk
const getAllProducts = async () => {
  const query = `
        SELECT *
        FROM products
        ORDER BY id ASC
    `;

  const result = await Database_werehouse.query(query);
  return result.rows;
};

// Mengambil produk berdasarkan ID
const getProductById = async (id) => {
  const query = `
        SELECT *
        FROM products
        WHERE id = $1
    `;

  const result = await Database_werehouse.query(query, [id]);
  return result.rows[0];
};

// Mengambil produk berdasarkan kode
const getProductByCode = async (code) => {
  const query = `
        SELECT *
        FROM products
        WHERE code = $1
    `;

  const result = await Database_werehouse.query(query, [code]);
  return result.rows[0];
};

// Menambahkan produk baru
const createProduct = async (productData) => {
  const { code, name, unit, description } = productData;

  const query = `
        INSERT INTO products (
            code,
            name,
            unit,
            description
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *
    `;

  const result = await Database_werehouse.query(query, [
    code,
    name,
    unit,
    description,
  ]);

  return result.rows[0];
};

// Mengubah data produk
const updateProduct = async (id, productData) => {
  const { code, name, unit, description } = productData;

  const query = `
        UPDATE products
        SET code = $1,
            name = $2,
            unit = $3,
            description = $4
        WHERE id = $5
        RETURNING *
    `;

  const result = await Database_werehouse.query(query, [
    code,
    name,
    unit,
    description,
    id,
  ]);

  return result.rows[0];
};

// Menonaktifkan produk
const deactivateProduct = async (id) => {
  const query = `
        UPDATE products
        SET is_active = false
        WHERE id = $1
        RETURNING *
    `;

  const result = await Database_werehouse.query(query, [id]);
  return result.rows[0];
};

// Menghapus produk; constraint database mencegah penghapusan jika masih direferensikan.
const deleteProduct = async (id) => {
  const result = await Database_werehouse.query(
    `
        DELETE FROM products
        WHERE id = $1
        RETURNING *
    `,
    [id],
  );

  return result.rows[0];
};

module.exports = {
  getAllProducts,
  getProductById,
  getProductByCode,
  createProduct,
  updateProduct,
  deactivateProduct,
  deleteProduct,
};
