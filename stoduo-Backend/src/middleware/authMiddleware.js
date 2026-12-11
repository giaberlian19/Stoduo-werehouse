const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

// Memeriksa token JWT pengguna
const verifyToken = async (req, res, next) => {
  try {
    // Mengambil token dari Authorization Header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Token autentikasi tidak ditemukan",
      });
    }

    // Mengambil bagian token setelah Bearer
    const token = authHeader.split(" ")[1];

    // Memverifikasi token menggunakan JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Mengambil data pengguna berdasarkan ID dari token
    const user = await userModel.getUsersById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: "Pengguna tidak ditemukan",
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        message: "Akun pengguna sudah tidak aktif",
      });
    }

    // Menyimpan identitas pengguna untuk Controller
    req.user = {
      id: user.id,
      name: user.name,
      username: user.username,
    };

    next();
  } catch (error) {
    console.error("Authentication error:", error);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Token tidak valid atau sudah kedaluwarsa",
      });
    }

    return res.status(500).json({
      message: "Terjadi kesalahan autentikasi",
    });
  }
};

module.exports = {
  verifyToken,
};
