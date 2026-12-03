const express = require("express");
const router = express.Router();

const roleController = require("../controllers/roleController");

const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRole } = require("../middleware/roleMiddleware");

// Melihat seluruh role
router.get(
  "/",
  verifyToken,
  authorizeRole("Admin"),
  roleController.getAllRoles,
);

// Melihat detail role berdasarkan ID
router.get(
  "/:id",
  verifyToken,
  authorizeRole("Admin"),
  roleController.getRoleById,
);

// Membuat role baru
router.post(
  "/",
  verifyToken,
  authorizeRole("Admin"),
  roleController.createRole,
);

// Memperbarui role
router.put(
  "/:id",
  verifyToken,
  authorizeRole("Admin"),
  roleController.updateRole,
);

// Menonaktifkan role
router.patch(
  "/:id/deactivate",
  verifyToken,
  authorizeRole("Admin"),
  roleController.deactivateRole,
);

module.exports = router;
