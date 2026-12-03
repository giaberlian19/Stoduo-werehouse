const Database_werehouse = require("../config/database");

// Mengambil seluruh role milik user
const getRolesByUserId = async (userId) => {
  const query = `
        SELECT
            r.id,
            r.name,
            r.description,
            ur.assigned_at
        FROM user_roles ur
        JOIN roles r ON ur.role_id = r.id
        WHERE ur.user_id = $1
        AND r.is_active = true
        ORDER BY r.id ASC
    `;

  const result = await Database_werehouse.query(query, [userId]);
  return result.rows;
};

// Memberikan role kepada user
const assignRole = async (userId, roleId) => {
  const query = `
        INSERT INTO user_roles (user_id, role_id)
        VALUES ($1, $2)
        RETURNING *
    `;

  const result = await Database_werehouse.query(query, [userId, roleId]);

  return result.rows[0];
};

// Menghapus role dari user
const removeRole = async (userId, roleId) => {
  const query = `
        DELETE FROM user_roles
        WHERE user_id = $1
        AND role_id = $2
        RETURNING *
    `;

  const result = await Database_werehouse.query(query, [userId, roleId]);

  return result.rows[0];
};

module.exports = {
  getRolesByUserId,
  assignRole,
  removeRole,
};
