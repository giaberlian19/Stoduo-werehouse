const userModel = require("../models/userModel");
const roleModel = require("../models/roleModel");
const userRoleModel = require("../models/userRoleModel");
const bcrypt = require("bcryptjs");

// Mengambil seluruh pengguna
const getAllUsers = async (req, res) => {
  try {
    const users = await userModel.getAllUsers();

    return res.status(200).json({
      message: "Data pengguna berhasil diambil",
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data pengguna",
    });
  }
};

// Mengambil pengguna berdasarkan ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await userModel.getUsersById(id);

    if (!user) {
      return res.status(404).json({
        message: "Pengguna tidak ditemukan",
      });
    }

    const roles = await userRoleModel.getRolesByUserId(id);

    return res.status(200).json({
      message: "Data pengguna berhasil ditemukan",
      data: {
        ...user,
        roles,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      message: "Gagal mengambil data pengguna",
    });
  }
};

// Membuat pengguna baru
const createUser = async (req, res) => {
  try {
    const { name, username, password, role_id } = req.body;

    // Validasi input
    if (!name || !username || !password || !role_id) {
      return res.status(400).json({
        message: "Nama, username, password, dan role wajib diisi",
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        message: "Password minimal 8 karakter",
      });
    }

    // Memeriksa username
    const existingUser = await userModel.getUsersByUsername(username);

    if (existingUser) {
      return res.status(409).json({
        message: "Username sudah digunakan",
      });
    }

    // Memeriksa role
    const role = await roleModel.getRoleById(role_id);

    if (!role || !role.is_active) {
      return res.status(400).json({
        message: "Role tidak ditemukan atau tidak aktif",
      });
    }

    // Mengubah password menjadi hash
    const password_hash = await bcrypt.hash(password, 10);

    // Membuat pengguna
    const newUser = await userModel.setCreateUser(
      name,
      username,
      password_hash,
    );

    // Menghubungkan pengguna dengan role
    await userRoleModel.assignRole(newUser.id, role_id);

    return res.status(201).json({
      message: "Pengguna berhasil dibuat",
      data: {
        id: newUser.id,
        name: newUser.name,
        username: newUser.username,
        role: role.name,
      },
    });
  } catch (error) {
    console.error("Create user error:", error);

    return res.status(500).json({
      message: "Gagal membuat pengguna",
    });
  }
};

// Memperbarui data pengguna
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, username } = req.body;

    if (!name || !username) {
      return res.status(400).json({
        message: "Nama dan username wajib diisi",
      });
    }

    const user = await userModel.getUsersById(id);

    if (!user) {
      return res.status(404).json({
        message: "Pengguna tidak ditemukan",
      });
    }

    const existingUser = await userModel.getUsersByUsername(username);

    if (existingUser && String(existingUser.id) !== String(id)) {
      return res.status(409).json({
        message: "Username sudah digunakan",
      });
    }

    const updatedUser = await userModel.setUpdateUser(id, name, username);

    return res.status(200).json({
      message: "Data pengguna berhasil diperbarui",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Update user error:", error);

    return res.status(500).json({
      message: "Gagal memperbarui data pengguna",
    });
  }
};

// Mengganti role pengguna; setiap akun harus memiliki minimal satu role aktif.
const updateUserRoles = async (req, res) => {
  try {
    const { id } = req.params;
    const { role_ids } = req.body || {};

    if (
      !Array.isArray(role_ids) ||
      role_ids.length === 0 ||
      role_ids.some(
        (roleId) => !Number.isInteger(Number(roleId)) || Number(roleId) <= 0,
      )
    ) {
      return res.status(400).json({
        message: "Pilih minimal satu role yang valid",
      });
    }

    const user = await userModel.getUsersById(id);

    if (!user) {
      return res.status(404).json({
        message: "Pengguna tidak ditemukan",
      });
    }

    const roleIds = [...new Set(role_ids.map(Number))];
    const roles = await Promise.all(
      roleIds.map((roleId) => roleModel.getRoleById(roleId)),
    );

    if (roles.some((role) => !role || !role.is_active)) {
      return res.status(400).json({
        message: "Semua role harus tersedia dan aktif",
      });
    }

    await userRoleModel.setRolesByUserId(id, roleIds);
    const updatedRoles = await userRoleModel.getRolesByUserId(id);

    return res.status(200).json({
      message: "Role pengguna berhasil diperbarui",
      data: updatedRoles,
    });
  } catch (error) {
    console.error("Update user roles error:", error);

    return res.status(500).json({
      message: "Gagal memperbarui role pengguna",
    });
  }
};

// Menonaktifkan pengguna
const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await userModel.getUsersById(id);

    if (!user) {
      return res.status(404).json({
        message: "Pengguna tidak ditemukan",
      });
    }

    await userModel.deactivateUser(id);

    return res.status(200).json({
      message: "Pengguna berhasil dinonaktifkan",
    });
  } catch (error) {
    console.error("Deactivate user error:", error);

    return res.status(500).json({
      message: "Gagal menonaktifkan pengguna",
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserRoles,
  deactivateUser,
};
