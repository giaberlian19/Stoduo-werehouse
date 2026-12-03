const userModel = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Login pengguna
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validasi input
    if (!username || !password) {
      return res.status(400).json({
        message: "Username dan password wajib diisi",
      });
    }

    // Mencari pengguna berdasarkan username
    const user = await userModel.getUsersByUsername(username);

    if (!user) {
      return res.status(401).json({
        message: "Username atau password salah",
      });
    }

    // Memeriksa status pengguna
    if (!user.is_active) {
      return res.status(403).json({
        message: "Akun pengguna tidak aktif",
      });
    }

    // Memeriksa password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Username atau password salah",
      });
    }

    // Membuat JWT
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    // Mengirim respons login berhasil
    return res.status(200).json({
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server",
    });
  }
};

module.exports = {
  login,
};
