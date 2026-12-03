const express = require("express");
const router = express.Router();

const userController = require("../controllers/userControllers");

const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRole } = require("../middleware/roleMiddleware");

// Melihat seluruh pengguna
router.get(
  "/",
  verifyToken,
  authorizeRole("Admin"),
  userController.getAllUsers,
);

// Melihat detail pengguna berdasarkan ID
router.get(
  "/:id",
  verifyToken,
  authorizeRole("Admin"),
  userController.getUserById,
);

// Membuat pengguna baru
router.post(
  "/",
  verifyToken,
  authorizeRole("Admin"),
  userController.createUser,
);

// Memperbarui data pengguna
router.put(
  "/:id",
  verifyToken,
  authorizeRole("Admin"),
  userController.updateUser,
);

// Menonaktifkan pengguna
router.patch(
  "/:id/deactivate",
  verifyToken,
  authorizeRole("Admin"),
  userController.deactivateUser,
);

module.exports = router;
