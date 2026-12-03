const userRoleModel = require("../models/userRoleModel");

// Memeriksa apakah pengguna memiliki salah satu role yang diizinkan
const authorizeRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      // Memastikan pengguna sudah melewati authMiddleware
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          message: "Autentikasi diperlukan",
        });
      }

      // Mengambil daftar role pengguna dari database
      const userRoles = await userRoleModel.getRolesByUserId(req.user.id);

      // Mengambil nama role pengguna
      const roleNames = userRoles.map((role) => role.name);

      // Memeriksa apakah pengguna memiliki role yang diizinkan
      const hasAccess = allowedRoles.some((role) => roleNames.includes(role));

      if (!hasAccess) {
        return res.status(403).json({
          message: "Anda tidak memiliki izin untuk mengakses fitur ini",
        });
      }

      // Menyimpan role pengguna pada request
      req.user.roles = roleNames;

      next();
    } catch (error) {
      console.error("Role authorization error:", error);

      return res.status(500).json({
        message: "Gagal memeriksa hak akses pengguna",
      });
    }
  };
};

module.exports = {
  authorizeRole,
};
