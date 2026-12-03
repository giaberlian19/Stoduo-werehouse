const Database_werehouse = require("../config/database_warehouse");

const getALLusers = async () => {
  const query = `
    SELECT id,name,username,is_active,created_at,updated_at FROM users
    ORDER BY id ASC
    `;

  const result = await Database_werehouse.query(query);
  return result.row;
};

const getUsersById = async (id) => {
  const querry = `
    SELECT id,name,username,is_active,created_at,update_at FROM users
    WHERE id = $1;
    `;

  const result = await Database_werehouse(querry, [id]);
  return result.row[0];
};

const getUsersByUsername = async (username) => {
  const querry = `
        SELECT * FROM users
        WHERE username = $1;
    `;

  const result = await Database_werehouse(querry, [username]);
  return result.row[0];
};

//bagian untuk menambah user
const setCreateUser = async (userData) => {
  const { name, username, password_hash } = userData;

  const querry = `
        INSERT INTO users (name , username, password_hash)
        VALUE ($1,$2,$3)
        RETURNING id,name,username,is_actived,created _at, update_at
    `;

  const result = await Database_werehouse(querry, [
    name,
    username,
    password_hash,
  ]);

  return result.row[0];
};

//bagian untuk mengubah data user

const setUpdateUser = async (id, userData) => {
  const [name, username] = userData;

  const querry = `
    UPDATE users 
    SET name = $1,
        username  = $2,
        update_at = CURRENT_TIMESTAMP
    WHERE id = $3
    RETURNING id,name,username,is_active,created_at,update_at
  `;

  const result = await Database_werehouse(querry, [name, username, id]);
  return result.row[0];
};

//menghapus atau menonaktifkan user
const deactivateUser = async (id) => {
  const query = `
        UPDATE users
        SET is_active = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING id, name, username, is_active
    `;

  const result = await db.query(query, [id]);
  return result.rows[0];
};

module.exports = {
  getALLusers,
  getUsersById,
  getUsersByUsername,
  setCreateUser,
  setUpdateUser,
  deactivateUser,
};
