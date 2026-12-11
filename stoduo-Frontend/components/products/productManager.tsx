"use client";

import { apiRequest } from "@/lib/api";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type Product = {
  id: number | string;
  code: string;
  name: string;
  unit: string;
  description: string | null;
  is_active: boolean;
};

type ApiResponse<T> = {
  message: string;
  data: T;
};

type ProductFormValues = {
  code: string;
  name: string;
  unit: string;
  description: string;
};

// Nilai awal formulir dipakai untuk membuat produk baru dan mereset formulir.
const emptyForm: ProductFormValues = {
  code: "",
  name: "",
  unit: "",
  description: "",
};

function getToken() {
  // Endpoint produk memerlukan token Bearer dari sesi login saat ini.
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

async function fetchProducts() {
  // API mengembalikan daftar produk dalam properti `data`.
  const response = await apiRequest<ApiResponse<Product[]>>("/products", {
    token: getToken(),
  });

  if (!Array.isArray(response.data)) {
    throw new Error("Respons daftar produk tidak valid.");
  }

  return response.data;
}

/**
 * Mengelola katalog produk melalui API:
 * GET /products, POST /products, PUT /products/:id, dan
 * PATCH /products/:id/deactivate.
 * Penonaktifan mempertahankan riwayat; backend membatasi perubahan ke Admin.
 */
export default function ProductManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [formValues, setFormValues] = useState<ProductFormValues>(emptyForm);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deactivatingProductId, setDeactivatingProductId] = useState<
    number | string | null
  >(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Dipakai setelah mutasi agar tabel menampilkan data terbaru dari server.
  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      setProducts(await fetchProducts());
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Abaikan pembaruan state jika halaman ditinggalkan sebelum request selesai.
    let isMounted = true;

    fetchProducts()
      .then((data) => {
        if (isMounted) {
          setProducts(data);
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
    setEditingProduct(null);
    setFormValues({ ...emptyForm });
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function openEditForm(product: Product) {
    setEditingProduct(product);
    setFormValues({
      code: product.code,
      name: product.name,
      unit: product.unit,
      description: product.description ?? "",
    });
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingProduct(null);
    setFormValues({ ...emptyForm });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const isEditing = editingProduct !== null;
      // Buat produk dengan POST; produk terpilih diperbarui dengan PUT.
      await apiRequest<ApiResponse<Product>>(
        isEditing ? `/products/${editingProduct.id}` : "/products",
        {
          method: isEditing ? "PUT" : "POST",
          token: getToken(),
          body: {
            ...formValues,
            code: formValues.code.trim(),
            name: formValues.name.trim(),
            unit: formValues.unit.trim(),
            description: formValues.description.trim() || null,
          },
        },
      );

      setSuccessMessage(
        isEditing
          ? "Data produk berhasil diperbarui."
          : "Produk berhasil ditambahkan.",
      );
      closeForm();
      await loadProducts();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function deactivateProduct(product: Product) {
    const confirmed = window.confirm(
      `Nonaktifkan produk "${product.name}"? Data dan riwayatnya tetap tersimpan.`,
    );

    if (!confirmed) {
      return;
    }

    setDeactivatingProductId(product.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // API menonaktifkan produk agar relasi stok dan riwayat tetap tersimpan.
      await apiRequest<ApiResponse<unknown>>(
        `/products/${product.id}/deactivate`,
        {
          method: "PATCH",
          token: getToken(),
        },
      );

      setSuccessMessage("Produk berhasil dinonaktifkan.");
      await loadProducts();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setDeactivatingProductId(null);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">Warehouse</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            Isi Produk
          </h1>
          <p className="mt-2 text-slate-600">
            Tambah, ubah, dan kelola data produk warehouse.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Hak tambah, ubah, dan nonaktifkan produk hanya tersedia untuk Admin.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950"
        >
          Tambah Produk
        </button>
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
                {editingProduct ? "Ubah Produk" : "Tambah Produk"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Kode, nama, dan satuan produk wajib diisi.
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
              Kode Produk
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
              Nama Produk
              <input
                required
                maxLength={150}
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
              Satuan
              <input
                required
                maxLength={30}
                placeholder="Contoh: pcs, box, kg"
                value={formValues.unit}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    unit: event.target.value,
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
              {isSaving ? "Menyimpan..." : "Simpan Produk"}
            </button>
          </div>
        </form>
      )}

      {/* Tabel menampilkan produk aktif maupun nonaktif dari API. */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  Kode
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Nama Produk
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Satuan
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Deskripsi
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
                    Memuat data produk...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Belum ada data produk.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="align-top">
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                      {product.code}
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-900">
                      {product.name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {product.unit}
                    </td>
                    <td className="max-w-xs px-5 py-4 text-slate-600">
                      {product.description || "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          product.is_active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {product.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      {product.is_active ? (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(product)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => void deactivateProduct(product)}
                            disabled={deactivatingProductId !== null}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deactivatingProductId === product.id
                              ? "Memproses..."
                              : "Nonaktifkan"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400">Tidak ada aksi</span>
                      )}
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
