"use client";

import { apiRequest } from "@/lib/api";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

type RoleAssignment = {
  id: number | string;
  name: string;
};

type User = {
  id: number | string;
  name: string;
  username: string;
  is_active: boolean;
  roles: RoleAssignment[];
};

type Role = {
  id: number | string;
  name: string;
  description: string | null;
  is_active: boolean;
};

type ApiResponse<T> = {
  message: string;
  data: T;
};

type UserFormValues = {
  name: string;
  username: string;
  password: string;
  role_id: string;
};

type RoleFormValues = {
  name: string;
  description: string;
};

const emptyUserForm: UserFormValues = {
  name: "",
  username: "",
  password: "",
  role_id: "",
};

const emptyRoleForm: RoleFormValues = {
  name: "",
  description: "",
};

function getToken() {
  const token = window.localStorage.getItem("token");

  if (!token) {
    throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
  }

  return token;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan. Silakan coba kembali.";
}

async function fetchAccountData() {
  const token = getToken();
  const [userResponse, roleResponse] = await Promise.all([
    apiRequest<ApiResponse<User[]>>("/users", { token }),
    apiRequest<ApiResponse<Role[]>>("/roles", { token }),
  ]);

  if (
    !Array.isArray(userResponse.data) ||
    !Array.isArray(roleResponse.data)
  ) {
    throw new Error("Respons data akun atau role tidak valid.");
  }

  return {
    users: userResponse.data,
    roles: roleResponse.data,
  };
}

export default function AccountPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [activeTab, setActiveTab] = useState<"accounts" | "roles">("accounts");
  const [isLoading, setIsLoading] = useState(true);
  const [isUserFormOpen, setIsUserFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState<UserFormValues>(emptyUserForm);
  const [assigningRolesUser, setAssigningRolesUser] = useState<User | null>(
    null,
  );
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [isRoleFormOpen, setIsRoleFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleForm, setRoleForm] = useState<RoleFormValues>(emptyRoleForm);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [isSavingRoles, setIsSavingRoles] = useState(false);
  const [isSavingRole, setIsSavingRole] = useState(false);
  const [deactivatingUserId, setDeactivatingUserId] = useState<
    number | string | null
  >(null);
  const [deactivatingRoleId, setDeactivatingRoleId] = useState<
    number | string | null
  >(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadAccountData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await fetchAccountData();
      setUsers(data.users);
      setRoles(data.roles);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetchAccountData()
      .then((data) => {
        if (isMounted) {
          setUsers(data.users);
          setRoles(data.roles);
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setErrorMessage(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const activeRoles = roles.filter((role) => role.is_active);

  function openCreateUserForm() {
    setEditingUser(null);
    setUserForm({
      ...emptyUserForm,
      role_id: activeRoles[0] ? String(activeRoles[0].id) : "",
    });
    setErrorMessage("");
    setSuccessMessage("");
    setIsUserFormOpen(true);
    setAssigningRolesUser(null);
  }

  function openEditUserForm(user: User) {
    setEditingUser(user);
    setUserForm({
      name: user.name,
      username: user.username,
      password: "",
      role_id: "",
    });
    setErrorMessage("");
    setSuccessMessage("");
    setIsUserFormOpen(true);
    setAssigningRolesUser(null);
  }

  function openAssignRolesForm(user: User) {
    setAssigningRolesUser(user);
    setSelectedRoleIds(user.roles.map((role) => String(role.id)));
    setErrorMessage("");
    setSuccessMessage("");
    setIsUserFormOpen(false);
  }

  function closeUserForms() {
    setIsUserFormOpen(false);
    setEditingUser(null);
    setAssigningRolesUser(null);
    setUserForm({ ...emptyUserForm });
  }

  async function handleUserSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingUser(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const isEditing = editingUser !== null;
      const body = isEditing
        ? {
            name: userForm.name.trim(),
            username: userForm.username.trim(),
          }
        : {
            name: userForm.name.trim(),
            username: userForm.username.trim(),
            password: userForm.password,
            role_id: Number(userForm.role_id),
          };

      await apiRequest<ApiResponse<unknown>>(
        isEditing ? `/users/${editingUser.id}` : "/users",
        {
          method: isEditing ? "PUT" : "POST",
          token: getToken(),
          body,
        },
      );

      setSuccessMessage(
        isEditing ? "Data akun berhasil diperbarui." : "Akun berhasil dibuat.",
      );
      closeUserForms();
      await loadAccountData();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSavingUser(false);
    }
  }

  async function handleAssignRoles(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!assigningRolesUser || selectedRoleIds.length === 0) {
      setErrorMessage("Pilih minimal satu role untuk akun ini.");
      return;
    }

    setIsSavingRoles(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await apiRequest<ApiResponse<RoleAssignment[]>>(
        `/users/${assigningRolesUser.id}/roles`,
        {
          method: "PUT",
          token: getToken(),
          body: { role_ids: selectedRoleIds },
        },
      );

      setUsers((current) =>
        current.map((user) =>
          user.id === assigningRolesUser.id
            ? { ...user, roles: response.data }
            : user,
        ),
      );
      setSuccessMessage(`Role untuk ${assigningRolesUser.name} diperbarui.`);
      setAssigningRolesUser(null);
      setSelectedRoleIds([]);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSavingRoles(false);
    }
  }

  async function deactivateUser(user: User) {
    const confirmed = window.confirm(
      `Nonaktifkan akun "${user.username}"? Akun tersebut tidak dapat login lagi.`,
    );

    if (!confirmed) {
      return;
    }

    setDeactivatingUserId(user.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await apiRequest<ApiResponse<unknown>>(`/users/${user.id}/deactivate`, {
        method: "PATCH",
        token: getToken(),
      });
      setSuccessMessage("Akun berhasil dinonaktifkan.");
      await loadAccountData();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setDeactivatingUserId(null);
    }
  }

  function openCreateRoleForm() {
    setEditingRole(null);
    setRoleForm({ ...emptyRoleForm });
    setErrorMessage("");
    setSuccessMessage("");
    setIsRoleFormOpen(true);
  }

  function openEditRoleForm(role: Role) {
    setEditingRole(role);
    setRoleForm({
      name: role.name,
      description: role.description ?? "",
    });
    setErrorMessage("");
    setSuccessMessage("");
    setIsRoleFormOpen(true);
  }

  function closeRoleForm() {
    setIsRoleFormOpen(false);
    setEditingRole(null);
    setRoleForm({ ...emptyRoleForm });
  }

  async function handleRoleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingRole(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const isEditing = editingRole !== null;

      await apiRequest<ApiResponse<Role>>(
        isEditing ? `/roles/${editingRole.id}` : "/roles",
        {
          method: isEditing ? "PUT" : "POST",
          token: getToken(),
          body: {
            name: roleForm.name.trim(),
            description: roleForm.description.trim() || null,
          },
        },
      );

      setSuccessMessage(
        isEditing ? "Role berhasil diperbarui." : "Role berhasil dibuat.",
      );
      closeRoleForm();
      await loadAccountData();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSavingRole(false);
    }
  }

  async function deactivateRole(role: Role) {
    const confirmed = window.confirm(
      `Nonaktifkan role "${role.name}"? Role ini tidak dapat dipilih untuk akun baru.`,
    );

    if (!confirmed) {
      return;
    }

    setDeactivatingRoleId(role.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await apiRequest<ApiResponse<unknown>>(
        `/roles/${role.id}/deactivate`,
        {
          method: "PATCH",
          token: getToken(),
        },
      );
      setSuccessMessage("Role berhasil dinonaktifkan.");
      await loadAccountData();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setDeactivatingRoleId(null);
    }
  }

  const activeUserCount = users.filter((user) => user.is_active).length;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">Administrasi</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            Akun dan Role
          </h1>
          <p className="mt-2 text-slate-600">
            Kelola akun pengguna dan hak akses sistem.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAccountData()}
          disabled={isLoading}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Memuat..." : "Muat ulang"}
        </button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-600">Akun aktif</p>
          <p className="mt-2 text-3xl font-bold text-blue-800">
            {isLoading ? "—" : activeUserCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            dari {isLoading ? "—" : users.length} akun
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-600">Role aktif</p>
          <p className="mt-2 text-3xl font-bold text-violet-800">
            {isLoading ? "—" : activeRoles.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            dari {isLoading ? "—" : roles.length} role
          </p>
        </article>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p
          role="status"
          className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {successMessage}
        </p>
      )}

      <div className="mt-8 flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("accounts")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold ${
            activeTab === "accounts"
              ? "border-blue-800 text-blue-900"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Akun Pengguna
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("roles")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold ${
            activeTab === "roles"
              ? "border-blue-800 text-blue-900"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Role
        </button>
      </div>

      {activeTab === "accounts" ? (
        <>
          <div className="flex justify-end pt-5">
            <button
              type="button"
              onClick={openCreateUserForm}
              disabled={activeRoles.length === 0}
              className="rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Tambah Akun
            </button>
          </div>

          {activeRoles.length === 0 && !isLoading && (
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Buat atau aktifkan role terlebih dahulu sebelum menambahkan akun.
            </p>
          )}

          {isUserFormOpen && (
            <form
              onSubmit={handleUserSubmit}
              className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-bold text-slate-950">
                    {editingUser ? "Ubah Data Akun" : "Buat Akun Pengguna"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Password hanya diminta saat membuat akun baru.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeUserForms}
                  disabled={isSavingUser}
                  aria-label="Tutup formulir akun"
                  className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Nama
                  <input
                    required
                    maxLength={150}
                    value={userForm.name}
                    onChange={(event) =>
                      setUserForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Username
                  <input
                    required
                    maxLength={50}
                    autoComplete="username"
                    value={userForm.username}
                    onChange={(event) =>
                      setUserForm((current) => ({
                        ...current,
                        username: event.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                {!editingUser && (
                  <>
                    <label className="text-sm font-medium text-slate-700">
                      Password
                      <input
                        required
                        minLength={8}
                        type="password"
                        autoComplete="new-password"
                        value={userForm.password}
                        onChange={(event) =>
                          setUserForm((current) => ({
                            ...current,
                            password: event.target.value,
                          }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                      />
                    </label>
                    <label className="text-sm font-medium text-slate-700">
                      Role awal
                      <select
                        required
                        value={userForm.role_id}
                        onChange={(event) =>
                          setUserForm((current) => ({
                            ...current,
                            role_id: event.target.value,
                          }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                      >
                        {activeRoles.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
              </div>
              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeUserForms}
                  disabled={isSavingUser}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingUser}
                  className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-60"
                >
                  {isSavingUser
                    ? "Menyimpan..."
                    : editingUser
                      ? "Simpan Perubahan"
                      : "Buat Akun"}
                </button>
              </div>
            </form>
          )}

          {assigningRolesUser && (
            <form
              onSubmit={handleAssignRoles}
              className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-bold text-slate-950">
                    Atur role: {assigningRolesUser.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Pilih satu atau lebih role untuk akun ini.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeUserForms}
                  disabled={isSavingRoles}
                  aria-label="Tutup pengaturan role"
                  className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {activeRoles.map((role) => {
                  const roleId = String(role.id);

                  return (
                    <label
                      key={role.id}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 text-sm text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={selectedRoleIds.includes(roleId)}
                        onChange={(event) =>
                          setSelectedRoleIds((current) =>
                            event.target.checked
                              ? [...current, roleId]
                              : current.filter((id) => id !== roleId),
                          )
                        }
                        className="mt-0.5 size-4 accent-blue-800"
                      />
                      <span>
                        <span className="block font-semibold text-slate-900">
                          {role.name}
                        </span>
                        {role.description && (
                          <span className="mt-1 block text-xs text-slate-500">
                            {role.description}
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
              {selectedRoleIds.length === 0 && (
                <p className="mt-3 text-sm text-amber-700">
                  Pilih minimal satu role agar akun tetap dapat mengakses sistem.
                </p>
              )}
              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeUserForms}
                  disabled={isSavingRoles}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingRoles || selectedRoleIds.length === 0}
                  className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSavingRoles ? "Menyimpan..." : "Simpan Role"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Akun
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Role
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        Memuat akun...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        Belum ada akun pengguna.
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id}>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {user.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            @{user.username}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {user.roles.length === 0 ? (
                              <span className="text-xs text-amber-700">
                                Belum ada role aktif
                              </span>
                            ) : (
                              user.roles.map((role) => (
                                <span
                                  key={role.id}
                                  className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800"
                                >
                                  {role.name}
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              user.is_active
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {user.is_active ? "Aktif" : "Nonaktif"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditUserForm(user)}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Ubah
                            </button>
                            <button
                              type="button"
                              onClick={() => openAssignRolesForm(user)}
                              className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-50"
                            >
                              Role
                            </button>
                            {user.is_active && (
                              <button
                                type="button"
                                onClick={() => void deactivateUser(user)}
                                disabled={deactivatingUserId !== null}
                                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {deactivatingUserId === user.id
                                  ? "Memproses..."
                                  : "Nonaktifkan"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex justify-end pt-5">
            <button
              type="button"
              onClick={openCreateRoleForm}
              className="rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950"
            >
              Tambah Role
            </button>
          </div>

          {isRoleFormOpen && (
            <form
              onSubmit={handleRoleSubmit}
              className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-bold text-slate-950">
                    {editingRole ? "Ubah Role" : "Buat Role"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Role menentukan akses pengguna pada sistem.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeRoleForm}
                  disabled={isSavingRole}
                  aria-label="Tutup formulir role"
                  className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>
              <div className="mt-5 grid gap-4">
                <label className="text-sm font-medium text-slate-700">
                  Nama Role
                  <input
                    required
                    maxLength={50}
                    value={roleForm.name}
                    onChange={(event) =>
                      setRoleForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Deskripsi{" "}
                  <span className="font-normal text-slate-500">(opsional)</span>
                  <textarea
                    rows={3}
                    value={roleForm.description}
                    onChange={(event) =>
                      setRoleForm((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
              </div>
              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeRoleForm}
                  disabled={isSavingRole}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingRole}
                  className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-60"
                >
                  {isSavingRole
                    ? "Menyimpan..."
                    : editingRole
                      ? "Simpan Perubahan"
                      : "Buat Role"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Role
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Deskripsi
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Akun
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        Memuat role...
                      </td>
                    </tr>
                  ) : roles.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        Belum ada role.
                      </td>
                    </tr>
                  ) : (
                    roles.map((role) => {
                      const assignedUsers = users.filter((user) =>
                        user.roles.some(
                          (assignedRole) =>
                            String(assignedRole.id) === String(role.id),
                        ),
                      ).length;

                      return (
                        <tr key={role.id}>
                          <td className="px-5 py-4 font-semibold text-slate-900">
                            {role.name}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {role.description || "—"}
                          </td>
                          <td className="px-5 py-4 text-slate-700">
                            {assignedUsers}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                role.is_active
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {role.is_active ? "Aktif" : "Nonaktif"}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openEditRoleForm(role)}
                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Ubah
                              </button>
                              {role.is_active && role.name !== "Admin" && (
                                <button
                                  type="button"
                                  onClick={() => void deactivateRole(role)}
                                  disabled={deactivatingRoleId !== null}
                                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {deactivatingRoleId === role.id
                                    ? "Memproses..."
                                    : "Nonaktifkan"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
