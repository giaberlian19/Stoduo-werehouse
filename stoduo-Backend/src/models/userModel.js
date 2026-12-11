const Database_werehouse = require("../config/database");

// Mengambil data pengguna untuk administrasi tanpa menyertakan hash kata sandi.
const getAllUsers = async () => {
  const query = `
    SELECT
      u.id,
      u.name,
      u.username,
      u.is_active,
      u.created_at,
      u.updated_at,
      COALESCE(
        (
          SELECT json_agg(json_build_object('id', r.id, 'name', r.name))
          FROM user_roles ur
          JOIN roles r ON r.id = ur.role_id
          WHERE ur.user_id = u.id
          AND r.is_active = true
        ),
        '[]'::json
      ) AS roles
    FROM users u
    ORDER BY u.id ASC
    `;

  const result = await Database_werehouse.query(query);
  return result.rows;
};

// Mencari pengguna berdasarkan ID tanpa menyertakan hash kata sandi.
const getUsersById = async (id) => {
  const query = `
    SELECT id,name,username,is_active,created_at,updated_at FROM users
    WHERE id = $1;
    `;

  const result = await Database_werehouse.query(query, [id]);
  return result.rows[0];
};

// Mencari akun berdasarkan username; proses autentikasi memakai hash kata sandi.
const getUsersByUsername = async (username) => {
  const query = `
        SELECT * FROM users
        WHERE username = $1;
    `;

  const result = await Database_werehouse.query(query, [username]);
  return result.rows[0];
};

// Membuat akun internal dari data yang sudah divalidasi dan kata sandi ter-hash.
const setCreateUser = async (name, username, password_hash) => {
  const query = `
        INSERT INTO users (name , username, password_hash)
        VALUES ($1,$2,$3)
        RETURNING id,name,username,is_active,created_at,updated_at
    `;

  const result = await Database_werehouse.query(query, [
    name,
    username,
    password_hash,
  ]);

  return result.rows[0];
};

// Mendaftarkan akun dan role Review bawaan dalam satu transaksi atomik.
const registerUser = async (name, username, password_hash) => {
  const client = await Database_werehouse.connect();

  try {
    await client.query("BEGIN");

    const roleResult = await client.query(
      "SELECT id, name FROM roles WHERE name = $1 AND is_active = true",
      ["Review"],
    );
    const defaultRole = roleResult.rows[0];

    if (!defaultRole) {
      const error = new Error("Default registration role is not configured");
      error.code = "DEFAULT_ROLE_NOT_CONFIGURED";
      throw error;
    }

    const userResult = await client.query(
      `
        INSERT INTO users (name, username, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, name, username, is_active, created_at, updated_at
      `,
      [name, username, password_hash],
    );
    const user = userResult.rows[0];

    await client.query(
      "INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)",
      [user.id, defaultRole.id],
    );

    await client.query("COMMIT");
    return { ...user, role: defaultRole.name };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Memperbarui informasi profil pengguna yang dapat diubah.
const setUpdateUser = async (id, name, username) => {
  const query = `
    UPDATE users 
    SET name = $1,
        username  = $2,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = $3
    RETURNING id,name,username,is_active,created_at,updated_at
  `;

  const result = await Database_werehouse.query(query, [name, username, id]);
  return result.rows[0];
};

// Menonaktifkan akun tanpa menghapus riwayat datanya.
const deactivateUser = async (id) => {
  const query = `
        UPDATE users
        SET is_active = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING id, name, username, is_active
    `;

  const result = await Database_werehouse.query(query, [id]);
  return result.rows[0];
};

module.exports = {
  getAllUsers,
  getUsersById,
  getUsersByUsername,
  setCreateUser,
  registerUser,
  setUpdateUser,
  deactivateUser,
};
