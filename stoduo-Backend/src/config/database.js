const { Pool } = require("pg");
require("dotenv").config();

// Pool koneksi PostgreSQL bersama yang dikonfigurasi melalui environment backend.
const db = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Memeriksa koneksi saat server mulai, lalu melepas koneksi pemeriksaan.
db.connect()
  .then((client) => {
    console.log("Koneksi ke database berhasil!");
    client.release();
  })
  .catch((error) => {
    console.error("Koneksi ke database gagal:", error.message);
  });

module.exports = db;
