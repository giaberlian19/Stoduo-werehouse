const Database_werehouse = require("../config/database_warehouse");

// Mengambil seluruh data role
const getAllRoles = async () => {
  const query = `
        SELECT *
        FROM roles
        ORDER BY id ASC
    `;

  const result = await Database_werehouse.query(query);
  return result.rows;
};

// Mengambil role berdasarkan ID
const getRoleById = async (id) => {
  const query = `
        SELECT *
        FROM roles
        WHERE id = $1
    `;

  const result = await Database_werehouse.query(query, [id]);
  return result.rows[0];
};

// Mengambil role berdasarkan nama
const getRoleByName = async (name) => {
  const query = `
        SELECT *
        FROM roles
        WHERE name = $1
    `;

  const result = await Database_werehouse.query(query, [name]);
  return result.rows[0];
};

// Menambahkan role baru
const createRole = async (roleData) => {
  const { name, description } = roleData;

  const query = `
        INSERT INTO roles (name, description)
        VALUES ($1, $2)
        RETURNING *
    `;

  const result = await Database_werehouse.query(query, [name, description]);

  return result.rows[0];
};

// Mengubah data role
const updateRole = async (id, roleData) => {
  const { name, description } = roleData;

  const query = `
        UPDATE roles
        SET name = $1,
            description = $2,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
    `;

  const result = await Database_werehouse.query(query, [name, description, id]);

  return result.rows[0];
};

// Menonaktifkan role
const deactivateRole = async (id) => {
  const query = `
        UPDATE roles
        SET is_active = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
    `;

  const result = await Database_werehouse.query(query, [id]);
  return result.rows[0];
};

module.exports = {
  getAllRoles,
  getRoleById,
  getRoleByName,
  createRole,
  updateRole,
  deactivateRole,
};
