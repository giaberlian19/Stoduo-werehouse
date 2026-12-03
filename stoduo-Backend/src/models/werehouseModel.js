const database_werehouse = require("../config/database");

// Mengambil seluruh data gudang
const getAllWarehouses = async () => {
  const query = `
        SELECT *
        FROM warehouses
        ORDER BY id ASC
    `;

  const result = await database_werehouse.query(query);
  return result.rows;
};

// Mengambil gudang berdasarkan ID
const getWarehouseById = async (id) => {
  const query = `
        SELECT *
        FROM warehouses
        WHERE id = $1
    `;

  const result = await database_werehouse.query(query, [id]);
  return result.rows[0];
};

// Mengambil gudang berdasarkan kode
const getWarehouseByCode = async (code) => {
  const query = `
        SELECT *
        FROM warehouses
        WHERE code = $1
    `;

  const result = await database_werehouse.query(query, [code]);
  return result.rows[0];
};

// Menambahkan gudang baru
const createWarehouse = async (warehouseData) => {
  const { code, name, capacity, capacity_unit, location, description } =
    warehouseData;

  const query = `
        INSERT INTO warehouses (
            code,
            name,
            capacity,
            capacity_unit,
            location,
            description
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
    `;

  const result = await database_werehouse.query(query, [
    code,
    name,
    capacity,
    capacity_unit,
    location,
    description,
  ]);

  return result.rows[0];
};

// Mengubah data gudang
const updateWarehouse = async (id, warehouseData) => {
  const { code, name, capacity, capacity_unit, location, description } =
    warehouseData;

  const query = `
        UPDATE warehouses
        SET code = $1,
            name = $2,
            capacity = $3,
            capacity_unit = $4,
            location = $5,
            description = $6
        WHERE id = $7
        RETURNING *
    `;

  const result = await database_werehouse.query(query, [
    code,
    name,
    capacity,
    capacity_unit,
    location,
    description,
    id,
  ]);

  return result.rows[0];
};

// Menonaktifkan gudang
const deactivateWarehouse = async (id) => {
  const query = `
        UPDATE warehouses
        SET is_active = false
        WHERE id = $1
        RETURNING *
    `;

  const result = await database_werehouse.query(query, [id]);
  return result.rows[0];
};

module.exports = {
  getAllWarehouses,
  getWarehouseById,
  getWarehouseByCode,
  createWarehouse,
  updateWarehouse,
  deactivateWarehouse,
};
