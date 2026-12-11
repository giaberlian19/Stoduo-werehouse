const warehouseModel = require("../models/werehouseModel");

// Mengambil seluruh data gudang
const getAllWarehouses = async (req, res) => {
  try {
    const warehouses = await warehouseModel.getAllWarehouses();

    return res.status(200).json({
      message: "Data gudang berhasil diambil",
      data: warehouses,
    });
  } catch (error) {
    console.error("Get warehouses error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data gudang",
    });
  }
};

// Mengambil gudang berdasarkan ID
const getWarehouseById = async (req, res) => {
  try {
    const { id } = req.params;

    const warehouse = await warehouseModel.getWarehouseById(id);

    if (!warehouse) {
      return res.status(404).json({
        message: "Gudang tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Data gudang berhasil ditemukan",
      data: warehouse,
    });
  } catch (error) {
    console.error("Get warehouse error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data gudang",
    });
  }
};

// Membuat gudang baru
const createWarehouse = async (req, res) => {
  try {
    const { code, name, capacity, capacity_unit, location, description } =
      req.body;

    // Validasi input wajib
    if (!code || !name || capacity === undefined || !capacity_unit) {
      return res.status(400).json({
        message: "Kode, nama, kapasitas, dan satuan kapasitas wajib diisi",
      });
    }

    // Validasi kapasitas
    if (!Number.isFinite(Number(capacity)) || Number(capacity) < 0) {
      return res.status(400).json({
        message: "Kapasitas harus berupa angka dan tidak boleh negatif",
      });
    }

    // Memeriksa kode gudang
    const existingWarehouse = await warehouseModel.getWarehouseByCode(code);

    if (existingWarehouse) {
      return res.status(409).json({
        message: "Kode gudang sudah digunakan",
      });
    }

    const newWarehouse = await warehouseModel.createWarehouse({
      code,
      name,
      capacity,
      capacity_unit,
      location: location || null,
      description: description || null,
    });

    return res.status(201).json({
      message: "Gudang berhasil dibuat",
      data: newWarehouse,
    });
  } catch (error) {
    console.error("Create warehouse error:", error);

    return res.status(500).json({
      message: "Gagal membuat gudang",
    });
  }
};

// Memperbarui data gudang
const updateWarehouse = async (req, res) => {
  try {
    const { id } = req.params;

    const { code, name, capacity, capacity_unit, location, description } =
      req.body;

    if (!code || !name || capacity === undefined || !capacity_unit) {
      return res.status(400).json({
        message: "Kode, nama, kapasitas, dan satuan kapasitas wajib diisi",
      });
    }

    if (!Number.isFinite(Number(capacity)) || Number(capacity) < 0) {
      return res.status(400).json({
        message: "Kapasitas harus berupa angka dan tidak boleh negatif",
      });
    }

    const warehouse = await warehouseModel.getWarehouseById(id);

    if (!warehouse) {
      return res.status(404).json({
        message: "Gudang tidak ditemukan",
      });
    }

    const existingWarehouse = await warehouseModel.getWarehouseByCode(code);

    if (existingWarehouse && String(existingWarehouse.id) !== String(id)) {
      return res.status(409).json({
        message: "Kode gudang sudah digunakan",
      });
    }

    const updatedWarehouse = await warehouseModel.updateWarehouse(id, {
      code,
      name,
      capacity,
      capacity_unit,
      location: location || null,
      description: description || null,
    });

    return res.status(200).json({
      message: "Data gudang berhasil diperbarui",
      data: updatedWarehouse,
    });
  } catch (error) {
    console.error("Update warehouse error:", error);

    return res.status(500).json({
      message: "Gagal memperbarui data gudang",
    });
  }
};

// Menonaktifkan gudang
const deactivateWarehouse = async (req, res) => {
  try {
    const { id } = req.params;

    const warehouse = await warehouseModel.getWarehouseById(id);

    if (!warehouse) {
      return res.status(404).json({
        message: "Gudang tidak ditemukan",
      });
    }

    await warehouseModel.deactivateWarehouse(id);

    return res.status(200).json({
      message: "Gudang berhasil dinonaktifkan",
    });
  } catch (error) {
    console.error("Deactivate warehouse error:", error);

    return res.status(500).json({
      message: "Gagal menonaktifkan gudang",
    });
  }
};

module.exports = {
  getAllWarehouses,
  getWarehouseById,
  createWarehouse,
  updateWarehouse,
  deactivateWarehouse,
};
