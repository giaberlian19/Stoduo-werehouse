const express = require("express");
const router = express.Router();

const stockTransactionAuditController = require("../controllers/stockTransactionAuditController");

const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRole } = require("../middleware/roleMiddleware");

// Melihat seluruh riwayat audit
router.get(
  "/",
  verifyToken,
  authorizeRole("Admin"),
  stockTransactionAuditController.getAllAudits,
);

// Melihat detail audit berdasarkan ID
router.get(
  "/:id",
  verifyToken,
  authorizeRole("Admin"),
  stockTransactionAuditController.getAuditById,
);

// Melihat riwayat audit berdasarkan ID transaksi
router.get(
  "/transaction/:stock_transaction_id",
  verifyToken,
  authorizeRole("Admin"),
  stockTransactionAuditController.getAuditsByTransactionId,
);

module.exports = router;
