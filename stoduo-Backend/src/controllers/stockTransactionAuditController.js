const stockTransactionAuditModel = require("../models/stockTransactionAuditModel");

// Mengambil seluruh riwayat audit
const getAllAudits = async (req, res) => {
  try {
    const audits = await stockTransactionAuditModel.getAllAudits();

    return res.status(200).json({
      message: "Riwayat audit berhasil diambil",
      data: audits,
    });
  } catch (error) {
    console.error("Get audits error:", error);

    return res.status(500).json({
      message: "Gagal mengambil riwayat audit",
    });
  }
};

// Mengambil audit berdasarkan ID
const getAuditById = async (req, res) => {
  try {
    const { id } = req.params;

    const audit = await stockTransactionAuditModel.getAuditById(id);

    if (!audit) {
      return res.status(404).json({
        message: "Data audit tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Detail audit berhasil diambil",
      data: audit,
    });
  } catch (error) {
    console.error("Get audit error:", error);

    return res.status(500).json({
      message: "Gagal mengambil detail audit",
    });
  }
};

// Mengambil audit berdasarkan ID transaksi
const getAuditsByTransactionId = async (req, res) => {
  try {
    const { stock_transaction_id } = req.params;

    const audits =
      await stockTransactionAuditModel.getAuditsByTransactionId(
        stock_transaction_id,
      );

    return res.status(200).json({
      message: "Riwayat audit transaksi berhasil diambil",
      data: audits,
    });
  } catch (error) {
    console.error("Get transaction audits error:", error);

    return res.status(500).json({
      message: "Gagal mengambil riwayat audit transaksi",
    });
  }
};

module.exports = {
  getAllAudits,
  getAuditById,
  getAuditsByTransactionId,
};
