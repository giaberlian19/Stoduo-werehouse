const express = require("express");
const router = express.Router();

const stockTransactionController = require("../controllers/stockTransactionController");

const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRole } = require("../middleware/roleMiddleware");

// Melihat seluruh transaksi stok
router.get(
  "/",
  verifyToken,
  authorizeRole("Admin", "Staff", "Review"),
  stockTransactionController.getAllStockTransactions,
);

// Melihat transaksi berdasarkan ID
router.get(
  "/:id",
  verifyToken,
  authorizeRole("Admin", "Staff", "Review"),
  stockTransactionController.getStockTransactionById,
);

// Melihat riwayat transaksi berdasarkan ID stok gudang
router.get(
  "/warehouse-stock/:warehouse_stock_id",
  verifyToken,
  authorizeRole("Admin", "Staff", "Review"),
  stockTransactionController.getTransactionsByWarehouseStockId,
);

// Membuat transaksi barang masuk atau keluar
router.post(
  "/",
  verifyToken,
  authorizeRole("Admin", "Staff"),
  stockTransactionController.createStockTransaction,
);

// Memperbarui transaksi
router.put(
  "/:id",
  verifyToken,
  authorizeRole("Admin"),
  stockTransactionController.updateStockTransaction,
);

// Membatalkan transaksi
router.patch(
  "/:id/void",
  verifyToken,
  authorizeRole("Admin"),
  stockTransactionController.voidStockTransaction,
);

module.exports = router;
