const express = require("express");
const router = express.Router();

const warehouseController = require("../controllers/werehouseController");

const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRole } = require("../middleware/roleMiddleware");

// Melihat seluruh gudang
router.get(
  "/",
  verifyToken,
  authorizeRole("Admin", "Staff", "Review"),
  warehouseController.getAllWarehouses,
);

// Melihat detail gudang berdasarkan ID
router.get(
  "/:id",
  verifyToken,
  authorizeRole("Admin", "Staff", "Review"),
  warehouseController.getWarehouseById,
);

// Menambahkan gudang baru
router.post(
  "/",
  verifyToken,
  authorizeRole("Admin"),
  warehouseController.createWarehouse,
);

// Memperbarui data gudang
router.put(
  "/:id",
  verifyToken,
  authorizeRole("Admin"),
  warehouseController.updateWarehouse,
);

// Menonaktifkan gudang
router.patch(
  "/:id/deactivate",
  verifyToken,
  authorizeRole("Admin"),
  warehouseController.deactivateWarehouse,
);

module.exports = router;
