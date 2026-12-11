const roleModel = require("../models/roleModel");

// Mengambil semua role
const getAllRoles = async (req, res) => {
  try {
    const roles = await roleModel.getAllRoles();

    return res.status(200).json({
      message: "Data role berhasil diambil",
      data: roles,
    });
  } catch (error) {
    console.error("Get roles error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data role",
    });
  }
};

// Mengambil role berdasarkan ID
const getRoleById = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await roleModel.getRoleById(id);

    if (!role) {
      return res.status(404).json({
        message: "Role tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Data role berhasil ditemukan",
      data: role,
    });
  } catch (error) {
    console.error("Get role error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data role",
    });
  }
};

// Membuat role baru
const createRole = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Nama role wajib diisi",
      });
    }

    // Memeriksa apakah nama role sudah digunakan
    const existingRole = await roleModel.getRoleByName(name);

    if (existingRole) {
      return res.status(409).json({
        message: "Nama role sudah digunakan",
      });
    }

    const newRole = await roleModel.createRole({
      name,
      description: description || null,
    });

    return res.status(201).json({
      message: "Role berhasil dibuat",
      data: newRole,
    });
  } catch (error) {
    console.error("Create role error:", error);

    return res.status(500).json({
      message: "Gagal membuat role",
    });
  }
};

// Memperbarui role
const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Nama role wajib diisi",
      });
    }

    const role = await roleModel.getRoleById(id);

    if (!role) {
      return res.status(404).json({
        message: "Role tidak ditemukan",
      });
    }

    const existingRole = await roleModel.getRoleByName(name);

    if (existingRole && String(existingRole.id) !== String(id)) {
      return res.status(409).json({
        message: "Nama role sudah digunakan",
      });
    }

    const updatedRole = await roleModel.updateRole(id, {
      name,
      description: description || null,
    });

    return res.status(200).json({
      message: "Role berhasil diperbarui",
      data: updatedRole,
    });
  } catch (error) {
    console.error("Update role error:", error);

    return res.status(500).json({
      message: "Gagal memperbarui role",
    });
  }
};

// Menonaktifkan role
const deactivateRole = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await roleModel.getRoleById(id);

    if (!role) {
      return res.status(404).json({
        message: "Role tidak ditemukan",
      });
    }

    await roleModel.deactivateRole(id);

    return res.status(200).json({
      message: "Role berhasil dinonaktifkan",
    });
  } catch (error) {
    console.error("Deactivate role error:", error);

    return res.status(500).json({
      message: "Gagal menonaktifkan role",
    });
  }
};

module.exports = {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deactivateRole,
};
