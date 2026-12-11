// Titik masuk API: menyiapkan middleware, mendaftarkan rute, lalu menjalankan Express.
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const Database_werehouse = require("./src/config/database");

// Import Error Middleware
const errorMiddleware = require("./src/middleware/errorMiddleware");

// Import seluruh Routes
const authRoutes = require("./src/route/authRoute");
const userRoutes = require("./src/route/userRoute");
const roleRoutes = require("./src/route/roleRoute");
const warehouseRoutes = require("./src/route/werehouseRoutes");
const productRoutes = require("./src/route/productRoute");
const warehouseStockRoutes = require("./src/route/werehouseStockRoute");
const stockTransactionRoutes = require("./src/route/stockTransactionRoutes");
const stockTransactionAuditRoutes = require("./src/route/stockTransactionAuditRoutes");

// Inisialisasi Express
const app = express();

// Middleware untuk membaca JSON
app.use(cors());
app.use(express.json());

// Middleware untuk membaca URL encoded
app.use(express.urlencoded({ extended: true }));

// Endpoint utama
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Stoduo Warehouse API berjalan",
    status: "success",
  });
});

// Endpoint pengecekan koneksi database
app.get("/api/health", async (req, res, next) => {
  try {
    const result = await Database_werehouse.query("SELECT NOW()");

    res.status(200).json({
      message: "Server dan database berjalan dengan baik",
      database_time: result.rows[0].now,
    });
  } catch (error) {
    next(error);
  }
});

// Registrasi seluruh Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/warehouses", warehouseRoutes);
app.use("/api/products", productRoutes);
app.use("/api/warehouse-stocks", warehouseStockRoutes);
app.use("/api/stock-transactions", stockTransactionRoutes);
app.use("/api/stock-transaction-audits", stockTransactionAuditRoutes);

// Endpoint jika URL tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    message: "Endpoint tidak ditemukan",
  });
});

// Error Middleware harus berada paling bawah
app.use(errorMiddleware);

// Menjalankan server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
