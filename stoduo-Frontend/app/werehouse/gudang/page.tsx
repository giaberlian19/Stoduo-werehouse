"use client";

import { apiRequest } from "@/lib/api";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type Warehouse = {
  id: number | string;
  code: string;
  name: string;
  capacity: number | string;
  capacity_unit: string;
  location: string | null;
  description: string | null;
  is_active: boolean;
};

type ApiResponse<T> = {
  message: string;
  data: T;
};

type WarehouseFormValues = {
  code: string;
  name: string;
  capacity: string;
  capacity_unit: string;
  location: string;
  description: string;
};

const emptyForm: WarehouseFormValues = {
  code: "",
  name: "",
  capacity: "",
  capacity_unit: "",
  location: "",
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

async function fetchWarehouses() {
  const response = await apiRequest<ApiResponse<Warehouse[]>>("/warehouses", {
    token: getToken(),
  });

  if (!Array.isArray(response.data)) {
    throw new Error("Respons daftar gudang tidak valid.");
  }

  return response.data;
}

function formatCapacity(capacity: number | string) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 3,
  }).format(Number(capacity));
}

export default function GudangPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [formValues, setFormValues] = useState<WarehouseFormValues>(emptyForm);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(
    null,
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deactivatingWarehouseId, setDeactivatingWarehouseId] = useState<
    number | string | null
  >(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadWarehouses = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      setWarehouses(await fetchWarehouses());
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetchWarehouses()
      .then((data) => {
        if (isMounted) {
          setWarehouses(data);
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

  function openCreateForm() {
    setEditingWarehouse(null);
    setFormValues({ ...emptyForm });
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function openEditForm(warehouse: Warehouse) {
    setEditingWarehouse(warehouse);
    setFormValues({
      code: warehouse.code,
      name: warehouse.name,
      capacity: String(warehouse.capacity),
      capacity_unit: warehouse.capacity_unit,
      location: warehouse.location ?? "",
      description: warehouse.description ?? "",
    });
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingWarehouse(null);
    setFormValues({ ...emptyForm });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const isEditing = editingWarehouse !== null;

      await apiRequest<ApiResponse<Warehouse>>(
        isEditing ? `/warehouses/${editingWarehouse.id}` : "/warehouses",
        {
          method: isEditing ? "PUT" : "POST",
          token: getToken(),
          body: {
            code: formValues.code.trim(),
            name: formValues.name.trim(),
            capacity: Number(formValues.capacity),
            capacity_unit: formValues.capacity_unit.trim(),
            location: formValues.location.trim() || null,
            description: formValues.description.trim() || null,
          },
        },
      );

      setSuccessMessage(
        isEditing ? "Data gudang berhasil diperbarui." : "Gudang berhasil dibuat.",
      );
      closeForm();
      await loadWarehouses();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function deactivateWarehouse(warehouse: Warehouse) {
    const confirmed = window.confirm(
      `Nonaktifkan gudang "${warehouse.name}"? Data dan riwayat stok tetap tersimpan.`,
    );

    if (!confirmed) {
      return;
    }

    setDeactivatingWarehouseId(warehouse.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await apiRequest<ApiResponse<unknown>>(
        `/warehouses/${warehouse.id}/deactivate`,
        {
          method: "PATCH",
          token: getToken(),
        },
      );

      setSuccessMessage("Gudang berhasil dinonaktifkan.");
      await loadWarehouses();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setDeactivatingWarehouseId(null);
    }
  }

  const activeWarehouseCount = warehouses.filter(
    (warehouse) => warehouse.is_active,
  ).length;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">Warehouse</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            Kelola Gudang
          </h1>
          <p className="mt-2 text-slate-600">
            Tambah, ubah, dan pantau informasi gudang.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Hak tambah, ubah, dan nonaktifkan gudang hanya tersedia untuk Admin.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void loadWarehouses()}
            disabled={isLoading}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Memuat..." : "Muat ulang"}
          </button>
          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950"
          >
            Tambah Gudang
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-600">Total gudang</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            {isLoading ? "—" : warehouses.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">terdaftar di sistem</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-600">Gudang aktif</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-700">
            {isLoading ? "—" : activeWarehouseCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            dapat menerima produk dan stok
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

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                {editingWarehouse ? "Ubah Gudang" : "Tambah Gudang"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Kode, nama, kapasitas, dan satuan kapasitas wajib diisi.
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              disabled={isSaving}
              aria-label="Tutup formulir"
              className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
            >
              ✕
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Kode Gudang
              <input
                required
                maxLength={50}
                value={formValues.code}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    code: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Nama Gudang
              <input
                required
                maxLength={100}
                value={formValues.name}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Kapasitas
              <input
                required
                type="number"
                min="0"
                step="0.001"
                value={formValues.capacity}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    capacity: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Satuan Kapasitas
              <input
                required
                maxLength={30}
                placeholder="Contoh: rak, m3"
                value={formValues.capacity_unit}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    capacity_unit: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Lokasi{" "}
              <span className="font-normal text-slate-500">(opsional)</span>
              <input
                maxLength={250}
                value={formValues.location}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    location: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Deskripsi{" "}
              <span className="font-normal text-slate-500">(opsional)</span>
              <textarea
                rows={3}
                value={formValues.description}
                onChange={(event) =>
                  setFormValues((current) => ({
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
              onClick={closeForm}
              disabled={isSaving}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? "Menyimpan..."
                : editingWarehouse
                  ? "Simpan Perubahan"
                  : "Simpan Gudang"}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-slate-950">Daftar Gudang</h2>
          <p className="mt-1 text-sm text-slate-500">
            Informasi kapasitas, lokasi, dan status gudang.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  Kode
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Nama Gudang
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Kapasitas
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Lokasi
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
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Memuat data gudang...
                  </td>
                </tr>
              ) : warehouses.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Belum ada data gudang. Pilih Tambah Gudang untuk memulai.
                  </td>
                </tr>
              ) : (
                warehouses.map((warehouse) => (
                  <tr key={warehouse.id} className="align-top">
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                      {warehouse.code}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {warehouse.name}
                      </p>
                      {warehouse.description && (
                        <p className="mt-1 max-w-xs text-xs text-slate-500">
                          {warehouse.description}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                      {formatCapacity(warehouse.capacity)}{" "}
                      {warehouse.capacity_unit}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {warehouse.location || "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          warehouse.is_active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {warehouse.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(warehouse)}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Ubah
                        </button>
                        {warehouse.is_active && (
                          <button
                            type="button"
                            onClick={() => void deactivateWarehouse(warehouse)}
                            disabled={deactivatingWarehouseId !== null}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deactivatingWarehouseId === warehouse.id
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
    </section>
  );
}
