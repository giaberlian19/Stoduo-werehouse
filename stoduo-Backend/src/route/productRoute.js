const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");

const { verifyToken } = require("../middleware/authMiddleware");
const { authorizeRole } = require("../middleware/roleMiddleware");

// Melihat seluruh produk
router.get(
  "/",
  verifyToken,
  authorizeRole("Admin", "Staff", "Review"),
  productController.getAllProducts,
);

// Melihat detail produk berdasarkan ID
router.get(
  "/:id",
  verifyToken,
  authorizeRole("Admin", "Staff", "Review"),
  productController.getProductById,
);

// Menambahkan produk baru
router.post(
  "/",
  verifyToken,
  authorizeRole("Admin"),
  productController.createProduct,
);

// Memperbarui data produk
router.put(
  "/:id",
  verifyToken,
  authorizeRole("Admin"),
  productController.updateProduct,
);

// Menghapus produk yang tidak memiliki referensi stok
router.delete(
  "/:id",
  verifyToken,
  authorizeRole("Admin"),
  productController.deleteProduct,
);

// Menonaktifkan produk
router.patch(
  "/:id/deactivate",
  verifyToken,
  authorizeRole("Admin"),
  productController.deactivateProduct,
);

module.exports = router;
