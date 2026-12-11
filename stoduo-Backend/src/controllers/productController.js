const productModel = require("../models/productModel");

// Mengambil seluruh data produk
const getAllProducts = async (req, res) => {
  try {
    const products = await productModel.getAllProducts();

    return res.status(200).json({
      message: "Data produk berhasil diambil",
      data: products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data produk",
    });
  }
};

// Mengambil produk berdasarkan ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productModel.getProductById(id);

    if (!product) {
      return res.status(404).json({
        message: "Produk tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Data produk berhasil ditemukan",
      data: product,
    });
  } catch (error) {
    console.error("Get product error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data produk",
    });
  }
};

// Membuat produk baru
const createProduct = async (req, res) => {
  try {
    const { code, name, unit, description } = req.body;

    // Validasi input wajib
    if (!code || !name || !unit) {
      return res.status(400).json({
        message: "Kode, nama, dan satuan produk wajib diisi",
      });
    }

    // Memeriksa kode produk
    const existingProduct = await productModel.getProductByCode(code);

    if (existingProduct) {
      return res.status(409).json({
        message: "Kode produk sudah digunakan",
      });
    }

    // Membuat produk
    const newProduct = await productModel.createProduct({
      code,
      name,
      unit,
      description: description || null,
    });

    return res.status(201).json({
      message: "Produk berhasil dibuat",
      data: newProduct,
    });
  } catch (error) {
    console.error("Create product error:", error);

    return res.status(500).json({
      message: "Gagal membuat produk",
    });
  }
};

// Memperbarui data produk
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const { code, name, unit, description } = req.body;

    if (!code || !name || !unit) {
      return res.status(400).json({
        message: "Kode, nama, dan satuan produk wajib diisi",
      });
    }

    // Memeriksa keberadaan produk
    const product = await productModel.getProductById(id);

    if (!product) {
      return res.status(404).json({
        message: "Produk tidak ditemukan",
      });
    }

    // Memeriksa apakah kode sudah digunakan produk lain
    const existingProduct = await productModel.getProductByCode(code);

    if (existingProduct && String(existingProduct.id) !== String(id)) {
      return res.status(409).json({
        message: "Kode produk sudah digunakan",
      });
    }

    const updatedProduct = await productModel.updateProduct(id, {
      code,
      name,
      unit,
      description: description || null,
    });

    return res.status(200).json({
      message: "Data produk berhasil diperbarui",
      data: updatedProduct,
    });
  } catch (error) {
    console.error("Update product error:", error);

    return res.status(500).json({
      message: "Gagal memperbarui data produk",
    });
  }
};

// Menonaktifkan produk
const deactivateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productModel.getProductById(id);

    if (!product) {
      return res.status(404).json({
        message: "Produk tidak ditemukan",
      });
    }

    await productModel.deactivateProduct(id);

    return res.status(200).json({
      message: "Produk berhasil dinonaktifkan",
    });
  } catch (error) {
    console.error("Deactivate product error:", error);

    return res.status(500).json({
      message: "Gagal menonaktifkan produk",
    });
  }
};

// Menghapus produk; relasi stok yang masih ada akan ditolak oleh database.
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await productModel.deleteProduct(id);

    if (!deletedProduct) {
      return res.status(404).json({
        message: "Produk tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Produk berhasil dihapus",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23503"
    ) {
      return res.status(409).json({
        message:
          "Produk tidak dapat dihapus karena masih terhubung dengan stok gudang.",
      });
    }

    return res.status(500).json({
      message: "Gagal menghapus produk",
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deactivateProduct,
  deleteProduct,
};
