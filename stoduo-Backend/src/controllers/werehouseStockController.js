const warehouseStockModel = require("../models/werehouseStockModel");
const warehouseModel = require("../models/werehouseModel");
const productModel = require("../models/productModel");

// Mengambil seluruh data stok gudang
const getAllWarehouseStocks = async (req, res) => {
  try {
    const stocks = await warehouseStockModel.getAllWarehouseStocks();

    return res.status(200).json({
      message: "Data stok gudang berhasil diambil",
      data: stocks,
    });
  } catch (error) {
    console.error("Get warehouse stocks error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data stok gudang",
    });
  }
};

// Mengambil stok berdasarkan ID
const getWarehouseStockById = async (req, res) => {
  try {
    const { id } = req.params;

    const stock = await warehouseStockModel.getWarehouseStockById(id);

    if (!stock) {
      return res.status(404).json({
        message: "Data stok tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Data stok berhasil ditemukan",
      data: stock,
    });
  } catch (error) {
    console.error("Get warehouse stock error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data stok",
    });
  }
};

// Mendaftarkan produk ke gudang
const createWarehouseStock = async (req, res) => {
  try {
    const { warehouse_id, product_id, minimum_stock } = req.body;

    if (!warehouse_id || !product_id) {
      return res.status(400).json({
        message: "Gudang dan produk wajib dipilih",
      });
    }

    // Validasi minimum stock
    if (
      minimum_stock !== undefined &&
      minimum_stock !== null &&
      (!Number.isFinite(Number(minimum_stock)) || Number(minimum_stock) < 0)
    ) {
      return res.status(400).json({
        message: "Minimum stok harus berupa angka dan tidak boleh negatif",
      });
    }

    // Memeriksa gudang
    const warehouse = await warehouseModel.getWarehouseById(warehouse_id);

    if (!warehouse || !warehouse.is_active) {
      return res.status(400).json({
        message: "Gudang tidak ditemukan atau tidak aktif",
      });
    }

    // Memeriksa produk
    const product = await productModel.getProductById(product_id);

    if (!product || !product.is_active) {
      return res.status(400).json({
        message: "Produk tidak ditemukan atau tidak aktif",
      });
    }

    // Memeriksa apakah produk sudah terdaftar di gudang
    const existingStock =
      await warehouseStockModel.getWarehouseStockByWarehouseAndProduct(
        warehouse_id,
        product_id,
      );

    if (existingStock) {
      return res.status(409).json({
        message: "Produk sudah terdaftar di gudang ini",
      });
    }

    // Membuat data stok dengan quantity awal 0
    const newStock = await warehouseStockModel.createWarehouseStock(
      warehouse_id,
      product_id,
      minimum_stock ?? null,
    );

    return res.status(201).json({
      message: "Produk berhasil didaftarkan ke gudang",
      data: newStock,
    });
  } catch (error) {
    console.error("Create warehouse stock error:", error);

    return res.status(500).json({
      message: "Gagal mendaftarkan produk ke gudang",
    });
  }
};

// Memperbarui minimum stok
const updateMinimumStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { minimum_stock } = req.body;

    if (
      minimum_stock === undefined ||
      minimum_stock === null ||
      !Number.isFinite(Number(minimum_stock)) ||
      Number(minimum_stock) < 0
    ) {
      return res.status(400).json({
        message: "Minimum stok wajib diisi dan tidak boleh negatif",
      });
    }

    const stock = await warehouseStockModel.getWarehouseStockById(id);

    if (!stock) {
      return res.status(404).json({
        message: "Data stok tidak ditemukan",
      });
    }

    const updatedStock = await warehouseStockModel.updateMinimumStock(
      id,
      minimum_stock,
    );

    return res.status(200).json({
      message: "Minimum stok berhasil diperbarui",
      data: updatedStock,
    });
  } catch (error) {
    console.error("Update minimum stock error:", error);

    return res.status(500).json({
      message: "Gagal memperbarui minimum stok",
    });
  }
};

module.exports = {
  getAllWarehouseStocks,
  getWarehouseStockById,
  createWarehouseStock,
  updateMinimumStock,
};
