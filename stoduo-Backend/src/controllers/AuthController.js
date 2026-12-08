const userModel = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Registrasi pengguna dengan role akses terbatas
const register = async (req, res) => {
  try {
    const { name, username, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof username !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Nama, username, dan password wajib diisi",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password minimal 8 karakter",
      });
    }

    const normalizedName = name.trim();
    const normalizedUsername = username.trim();
    const existingUser =
      await userModel.getUsersByUsername(normalizedUsername);

    if (existingUser) {
      return res.status(409).json({
        message: "Username sudah digunakan",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.registerUser(
      normalizedName,
      normalizedUsername,
      passwordHash,
    );

    return res.status(201).json({
      message: "Registrasi berhasil. Silakan login",
      data: {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Username sudah digunakan",
      });
    }

    if (error.code === "DEFAULT_ROLE_NOT_CONFIGURED") {
      console.error("Register error:", error);
      return res.status(500).json({
        message: "Registrasi belum tersedia, silakan hubungi administrator",
      });
    }

    console.error("Register error:", error);
    return res.status(500).json({
      message: "Terjadi kesalahan pada server",
    });
  }
};

// Login pengguna
const login = async (req, res) => {
  try {
    const { username, password } = req.body || {};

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
  register,
  login,
};
