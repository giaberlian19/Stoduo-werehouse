const stockTransactionModel = require("../models/stockTransactions");

// Mengambil seluruh transaksi stok
const getAllStockTransactions = async (req, res) => {
  try {
    const transactions = await stockTransactionModel.getAllStockTransactions();

    return res.status(200).json({
      message: "Data transaksi berhasil diambil",
      data: transactions,
    });
  } catch (error) {
    console.error("Get stock transactions error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data transaksi",
    });
  }
};

// Mengambil transaksi berdasarkan ID
const getStockTransactionById = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await stockTransactionModel.getStockTransactionById(id);

    if (!transaction) {
      return res.status(404).json({
        message: "Transaksi tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Data transaksi berhasil ditemukan",
      data: transaction,
    });
  } catch (error) {
    console.error("Get stock transaction error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data transaksi",
    });
  }
};

// Mengambil transaksi berdasarkan stok gudang
const getTransactionsByWarehouseStockId = async (req, res) => {
  try {
    const { warehouse_stock_id } = req.params;

    const transactions =
      await stockTransactionModel.getTransactionsByWarehouseStockId(
        warehouse_stock_id,
      );

    return res.status(200).json({
      message: "Riwayat transaksi stok berhasil diambil",
      data: transactions,
    });
  } catch (error) {
    console.error("Get transactions by stock error:", error);

    return res.status(500).json({
      message: "Gagal mengambil riwayat transaksi stok",
    });
  }
};

// Membuat transaksi IN atau OUT
const createStockTransaction = async (req, res) => {
  try {
    const {
      warehouse_stock_id,
      transaction_type,
      quantity,
      transaction_date,
      note,
    } = req.body;

    // ID pengguna berasal dari middleware autentikasi
    const user_id = req.user.id;

    // Validasi input wajib
    if (!warehouse_stock_id || !transaction_type || quantity === undefined) {
      return res.status(400).json({
        message: "Gudang stok, tipe transaksi, dan jumlah wajib diisi",
      });
    }

    if (!["IN", "OUT"].includes(transaction_type)) {
      return res.status(400).json({
        message: "Tipe transaksi harus IN atau OUT",
      });
    }

    if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({
        message: "Jumlah transaksi harus lebih dari 0",
      });
    }

    const transaction = await stockTransactionModel.createStockTransaction({
      warehouse_stock_id,
      user_id,
      transaction_type,
      quantity,
      transaction_date,
      note,
    });

    return res.status(201).json({
      message: "Transaksi stok berhasil dibuat",
      data: transaction,
    });
  } catch (error) {
    console.error("Create stock transaction error:", error);

    if (error.message === "Stok tidak mencukupi") {
      return res.status(400).json({
        message: error.message,
      });
    }

    if (error.message === "Data stok gudang tidak ditemukan") {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Gagal membuat transaksi stok",
    });
  }
};

// Memperbarui transaksi
const updateStockTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const { transaction_type, quantity, transaction_date, note } = req.body;

    const actor_user_id = req.user.id;

    if (!transaction_type || quantity === undefined) {
      return res.status(400).json({
        message: "Tipe transaksi dan jumlah wajib diisi",
      });
    }

    if (!["IN", "OUT"].includes(transaction_type)) {
      return res.status(400).json({
        message: "Tipe transaksi harus IN atau OUT",
      });
    }

    if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({
        message: "Jumlah transaksi harus lebih dari 0",
      });
    }

    const updatedTransaction =
      await stockTransactionModel.updateStockTransaction(id, actor_user_id, {
        transaction_type,
        quantity,
        transaction_date,
        note,
      });

    return res.status(200).json({
      message: "Transaksi berhasil diperbarui",
      data: updatedTransaction,
    });
  } catch (error) {
    console.error("Update stock transaction error:", error);

    if (error.message === "Transaksi tidak ditemukan") {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.message === "Stok tidak mencukupi" ||
      error.message.includes("tidak dapat diperbarui") ||
      error.message.includes("sudah VOID")
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Gagal memperbarui transaksi",
    });
  }
};

// Membatalkan transaksi (VOID)
const voidStockTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const actor_user_id = req.user.id;

    const voidedTransaction = await stockTransactionModel.voidStockTransaction(
      id,
      actor_user_id,
    );

    return res.status(200).json({
      message: "Transaksi berhasil dibatalkan",
      data: voidedTransaction,
    });
  } catch (error) {
    console.error("Void stock transaction error:", error);

    if (error.message === "Transaksi tidak ditemukan") {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.message === "Transaksi sudah pernah dibatalkan" ||
      error.message.includes("tidak dapat dibatalkan")
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Gagal membatalkan transaksi",
    });
  }
};

module.exports = {
  getAllStockTransactions,
  getStockTransactionById,
  getTransactionsByWarehouseStockId,
  createStockTransaction,
  updateStockTransaction,
  voidStockTransaction,
};
