const express = require("express");
const router = express.Router();

const warehouseStockController = require("../controllers/werehouseStockController");

const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRole } = require("../middleware/roleMiddleware");

// Melihat seluruh stok gudang
router.get(
  "/",
  verifyToken,
  authorizeRole("Admin", "Staff", "Review"),
  warehouseStockController.getAllWarehouseStocks,
);

// Melihat detail stok berdasarkan ID
router.get(
  "/:id",
  verifyToken,
  authorizeRole("Admin", "Staff", "Review"),
  warehouseStockController.getWarehouseStockById,
);

// Membuat data stok untuk kombinasi gudang dan produk
router.post(
  "/",
  verifyToken,
  authorizeRole("Admin"),
  warehouseStockController.createWarehouseStock,
);

// Memperbarui batas minimum stok
router.patch(
  "/:id/minimum-stock",
  verifyToken,
  authorizeRole("Admin"),
  warehouseStockController.updateMinimumStock,
);

module.exports = router;
