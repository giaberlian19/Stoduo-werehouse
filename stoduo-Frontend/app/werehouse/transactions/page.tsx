"use client";

import { apiRequest } from "@/lib/api";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type WarehouseStock = {
  id: number | string;
  warehouse_id: number | string;
  warehouse_name: string;
  product_id: number | string;
  product_code: string;
  product_name: string;
  unit: string;
  quantity: number | string;
};

type Product = {
  id: number | string;
  code: string;
  name: string;
  unit: string;
  is_active: boolean;
};

type Warehouse = {
  id: number | string;
  code: string;
  name: string;
  is_active: boolean;
};

type StockTransaction = {
  id: number | string;
  warehouse_stock_id: number | string;
  warehouse_id: number | string;
  warehouse_name: string;
  product_name: string;
  product_code: string;
  unit: string;
  user_name: string;
  transaction_type: "IN" | "OUT";
  quantity: number | string;
  transaction_date: string;
  note: string | null;
  voided_at: string | null;
};

type ApiResponse<T> = {
  message: string;
  data: T;
};

type TransactionFormValues = {
  product_id: string;
  warehouse_id: string;
  transaction_type: "IN" | "OUT";
  quantity: string;
  transaction_date: string;
  note: string;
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

function getLocalDateTimeValue(value = new Date()) {
  const localDate = new Date(value.getTime() - value.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

function toLocalDateTimeValue(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return getLocalDateTimeValue(date);
}

function formatQuantity(value: number | string) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 3,
  }).format(Number(value));
}

function formatDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

async function fetchTransactionData() {
  const token = getToken();
  const [
    transactionResponse,
    stockResponse,
    productResponse,
    warehouseResponse,
  ] = await Promise.all([
    apiRequest<ApiResponse<StockTransaction[]>>("/stock-transactions", {
      token,
    }),
    apiRequest<ApiResponse<WarehouseStock[]>>("/warehouse-stocks", {
      token,
    }),
    apiRequest<ApiResponse<Product[]>>("/products", { token }),
    apiRequest<ApiResponse<Warehouse[]>>("/warehouses", { token }),
  ]);

  if (
    !Array.isArray(transactionResponse.data) ||
    !Array.isArray(stockResponse.data) ||
    !Array.isArray(productResponse.data) ||
    !Array.isArray(warehouseResponse.data)
  ) {
    throw new Error("Respons data transaksi tidak valid.");
  }

  return {
    transactions: transactionResponse.data,
    warehouseStocks: stockResponse.data,
    products: productResponse.data,
    warehouses: warehouseResponse.data,
  };
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [warehouseStocks, setWarehouseStocks] = useState<WarehouseStock[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [formValues, setFormValues] = useState<TransactionFormValues>(() => ({
    product_id: "",
    warehouse_id: "",
    transaction_type: "IN",
    quantity: "",
    transaction_date: getLocalDateTimeValue(),
    note: "",
  }));
  const [editingTransaction, setEditingTransaction] =
    useState<StockTransaction | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [voidingTransactionId, setVoidingTransactionId] = useState<
    number | string | null
  >(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await fetchTransactionData();
      setTransactions(data.transactions);
      setWarehouseStocks(data.warehouseStocks);
      setProducts(data.products);
      setWarehouses(data.warehouses);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetchTransactionData()
      .then((data) => {
        if (isMounted) {
          setTransactions(data.transactions);
          setWarehouseStocks(data.warehouseStocks);
          setProducts(data.products);
          setWarehouses(data.warehouses);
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

  const activeProducts = products.filter((product) => product.is_active);
  const activeWarehouses = warehouses.filter(
    (warehouse) => warehouse.is_active,
  );
  const selectedStock = warehouseStocks.find(
    (stock) =>
      String(stock.product_id) === formValues.product_id &&
      String(stock.warehouse_id) === formValues.warehouse_id,
  );
  const selectedProduct = products.find(
    (product) => String(product.id) === formValues.product_id,
  );
  const selectedWarehouse = warehouses.find(
    (warehouse) => String(warehouse.id) === formValues.warehouse_id,
  );
  const canCreateTransaction =
    activeProducts.length > 0 && activeWarehouses.length > 0;
  const canSubmitTransaction =
    editingTransaction !== null ||
    (selectedProduct?.is_active === true &&
      selectedWarehouse?.is_active === true &&
      (formValues.transaction_type === "IN" || selectedStock !== undefined));

  function openCreateForm() {
    setEditingTransaction(null);
    setFormValues({
      product_id: activeProducts[0] ? String(activeProducts[0].id) : "",
      warehouse_id: activeWarehouses[0] ? String(activeWarehouses[0].id) : "",
      transaction_type: "IN",
      quantity: "",
      transaction_date: getLocalDateTimeValue(),
      note: "",
    });
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function openEditForm(transaction: StockTransaction) {
    const stock = warehouseStocks.find(
      (item) => String(item.id) === String(transaction.warehouse_stock_id),
    );

    setEditingTransaction(transaction);
    setFormValues({
      product_id: stock ? String(stock.product_id) : "",
      warehouse_id: stock ? String(stock.warehouse_id) : "",
      transaction_type: transaction.transaction_type,
      quantity: String(transaction.quantity),
      transaction_date: toLocalDateTimeValue(transaction.transaction_date),
      note: transaction.note ?? "",
    });
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingTransaction(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const isEditing = editingTransaction !== null;
      const transactionDate = new Date(formValues.transaction_date);
      const product = products.find(
        (item) => String(item.id) === formValues.product_id,
      );
      const warehouse = warehouses.find(
        (item) => String(item.id) === formValues.warehouse_id,
      );

      if (Number.isNaN(transactionDate.getTime())) {
        throw new Error("Tanggal transaksi tidak valid.");
      }

      if (!product || !warehouse) {
        throw new Error("Pilih produk dan gudang terlebih dahulu.");
      }

      if (!isEditing && (!product.is_active || !warehouse.is_active)) {
        throw new Error("Pilih produk dan gudang yang masih aktif.");
      }

      const token = getToken();
      let stock = warehouseStocks.find(
        (item) =>
          String(item.product_id) === String(product.id) &&
          String(item.warehouse_id) === String(warehouse.id),
      );

      if (!stock) {
        if (isEditing) {
          throw new Error("Data kombinasi produk dan gudang tidak ditemukan.");
        }

        if (formValues.transaction_type === "OUT") {
          throw new Error(
            "Stok produk belum terdaftar di gudang ini. Buat transaksi masuk terlebih dahulu.",
          );
        }

        const stockResponse = await apiRequest<
          ApiResponse<{
            id: number | string;
            warehouse_id: number | string;
            product_id: number | string;
            quantity: number | string;
          }>
        >("/warehouse-stocks", {
          method: "POST",
          token,
          body: {
            warehouse_id: warehouse.id,
            product_id: product.id,
          },
        });

        if (!stockResponse.data || stockResponse.data.id === undefined) {
          throw new Error("Respons pendaftaran stok gudang tidak valid.");
        }

        const newlyCreatedStock: WarehouseStock = {
          ...stockResponse.data,
          warehouse_name: warehouse.name,
          product_code: product.code,
          product_name: product.name,
          unit: product.unit,
        };
        stock = newlyCreatedStock;
        setWarehouseStocks((current) => [...current, newlyCreatedStock]);
      }

      await apiRequest<ApiResponse<StockTransaction>>(
        isEditing
          ? `/stock-transactions/${editingTransaction.id}`
          : "/stock-transactions",
        {
          method: isEditing ? "PUT" : "POST",
          token,
          body: {
            ...(!isEditing && { warehouse_stock_id: stock.id }),
            transaction_type: formValues.transaction_type,
            quantity: Number(formValues.quantity),
            transaction_date: transactionDate.toISOString(),
            note: formValues.note.trim() || null,
          },
        },
      );

      setSuccessMessage(
        isEditing
          ? "Transaksi berhasil diperbarui."
          : "Transaksi stok berhasil dibuat.",
      );
      closeForm();
      await loadTransactions();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function voidTransaction(transaction: StockTransaction) {
    const confirmed = window.confirm(
      `Batalkan transaksi ${transaction.transaction_type} untuk ${transaction.product_name}? Saldo stok akan disesuaikan dan riwayat tetap tersimpan.`,
    );

    if (!confirmed) {
      return;
    }

    setVoidingTransactionId(transaction.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await apiRequest<ApiResponse<StockTransaction>>(
        `/stock-transactions/${transaction.id}/void`,
        {
          method: "PATCH",
          token: getToken(),
        },
      );

      setSuccessMessage("Transaksi berhasil dibatalkan.");
      await loadTransactions();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setVoidingTransactionId(null);
    }
  }

  const activeTransactions = transactions.filter(
    (transaction) => transaction.voided_at === null,
  );
  const incomingCount = transactions.filter(
    (transaction) =>
      transaction.voided_at === null && transaction.transaction_type === "IN",
  ).length;
  const outgoingCount = transactions.filter(
    (transaction) =>
      transaction.voided_at === null && transaction.transaction_type === "OUT",
  ).length;
  const voidedCount = transactions.length - activeTransactions.length;

  const summaryCards = [
    { label: "Total transaksi", value: transactions.length, color: "text-blue-700" },
    {
      label: "Transaksi masuk",
      value: incomingCount,
      color: "text-emerald-700",
    },
    {
      label: "Transaksi keluar",
      value: outgoingCount,
      color: "text-amber-700",
    },
    { label: "Dibatalkan", value: voidedCount, color: "text-slate-600" },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">Warehouse</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            Transaksi Stok
          </h1>
          <p className="mt-2 text-slate-600">
            Catat stok masuk dan keluar serta pantau riwayat perubahannya.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void loadTransactions()}
            disabled={isLoading}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Memuat..." : "Muat ulang"}
          </button>
          <button
            type="button"
            onClick={openCreateForm}
            disabled={isLoading || !canCreateTransaction}
            className="rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Transaksi Baru
          </button>
        </div>
      </div>

      {!isLoading && !errorMessage && !canCreateTransaction && (
        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <p>Lengkapi data sebelum membuat transaksi:</p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            {activeProducts.length === 0 && (
              <li>
                Tambahkan produk di{" "}
                <Link
                  href="/werehouse/products"
                  className="font-semibold underline"
                >
                  Isi Produk
                </Link>
                .
              </li>
            )}
            {activeWarehouses.length === 0 && (
              <li>
                Buat gudang di{" "}
                <Link
                  href="/werehouse/gudang"
                  className="font-semibold underline"
                >
                  Kelola Gudang
                </Link>
                .
              </li>
            )}
          </ul>
        </div>
      )}
      {!isLoading &&
        !errorMessage &&
        canCreateTransaction &&
        warehouseStocks.length === 0 && (
          <p className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            Pilih produk, gudang, dan tipe <strong>Barang masuk</strong>.
            Kombinasi stok gudang akan dibuat otomatis saat transaksi masuk
            pertama disimpan. Pendaftaran kombinasi baru memerlukan akses Admin.
          </p>
        )}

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

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <article
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-600">{card.label}</p>
            <p
              className={`mt-3 text-3xl font-bold tracking-tight ${card.color}`}
            >
              {isLoading ? "—" : card.value}
            </p>
          </article>
        ))}
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                {editingTransaction ? "Ubah Transaksi" : "Catat Transaksi"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Jumlah harus lebih dari nol. Stok keluar tidak boleh melebihi
                saldo saat ini.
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
              Produk
              <select
                required
                disabled={editingTransaction !== null}
                value={formValues.product_id}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    product_id: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              >
                <option value="" disabled>
                  Pilih produk
                </option>
                {products.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                    disabled={!product.is_active && editingTransaction === null}
                  >
                    {product.code} — {product.name}
                    {!product.is_active ? " (Nonaktif)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Gudang
              <select
                required
                disabled={editingTransaction !== null}
                value={formValues.warehouse_id}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    warehouse_id: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              >
                <option value="" disabled>
                  Pilih gudang
                </option>
                {warehouses.map((warehouse) => (
                  <option
                    key={warehouse.id}
                    value={warehouse.id}
                    disabled={
                      !warehouse.is_active && editingTransaction === null
                    }
                  >
                    {warehouse.code} — {warehouse.name}
                    {!warehouse.is_active ? " (Nonaktif)" : ""}
                  </option>
                ))}
              </select>
            </label>
            {editingTransaction && (
              <p className="text-xs text-slate-500 sm:col-span-2">
                Produk dan gudang tidak dapat diubah pada transaksi yang sudah
                tercatat.
              </p>
            )}
            {!editingTransaction &&
              selectedProduct &&
              selectedWarehouse && (
                <p className="text-xs text-slate-600 sm:col-span-2">
                  {selectedStock
                    ? `Stok saat ini: ${formatQuantity(selectedStock.quantity)} ${selectedStock.unit}.`
                    : formValues.transaction_type === "IN"
                      ? "Produk ini belum terdaftar di gudang tersebut. Transaksi masuk pertama akan membuat data stoknya."
                      : "Produk ini belum terdaftar di gudang tersebut. Buat transaksi masuk terlebih dahulu."}
                </p>
              )}
            <label className="text-sm font-medium text-slate-700">
              Tipe transaksi
              <select
                required
                value={formValues.transaction_type}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    transaction_type:
                      event.target.value === "OUT" ? "OUT" : "IN",
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              >
                <option value="IN">Barang masuk</option>
                <option value="OUT">Barang keluar</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Jumlah
              <input
                required
                type="number"
                min="0.001"
                step="0.001"
                value={formValues.quantity}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    quantity: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Tanggal transaksi
              <input
                required
                type="datetime-local"
                value={formValues.transaction_date}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    transaction_date: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Catatan{" "}
              <span className="font-normal text-slate-500">(opsional)</span>
              <textarea
                rows={3}
                value={formValues.note}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    note: event.target.value,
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
              disabled={isSaving || !canSubmitTransaction}
              className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? "Menyimpan..."
                : editingTransaction
                  ? "Simpan Perubahan"
                  : "Simpan Transaksi"}
            </button>
          </div>
        </form>
      )}

      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-slate-950">Riwayat Transaksi</h2>
          <p className="mt-1 text-sm text-slate-500">
            Transaksi yang dibatalkan tetap ditampilkan untuk menjaga riwayat.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  Tanggal
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Produk
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Gudang
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Tipe
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Jumlah
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Dicatat oleh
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
                    colSpan={8}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Memuat riwayat transaksi...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Belum ada transaksi stok.
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => {
                  const isVoided = transaction.voided_at !== null;

                  return (
                    <tr key={transaction.id} className="align-top">
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDateTime(transaction.transaction_date)}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {transaction.product_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {transaction.product_code}
                        </p>
                        {transaction.note && (
                          <p className="mt-1 max-w-xs text-xs text-slate-500">
                            {transaction.note}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {transaction.warehouse_name}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            transaction.transaction_type === "IN"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {transaction.transaction_type === "IN"
                            ? "Masuk"
                            : "Keluar"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">
                        {formatQuantity(transaction.quantity)} {transaction.unit}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {transaction.user_name}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isVoided
                              ? "bg-slate-100 text-slate-600"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {isVoided ? "VOID" : "Tercatat"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        {!isVoided && (
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditForm(transaction)}
                              disabled={isSaving || voidingTransactionId !== null}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Ubah
                            </button>
                            <button
                              type="button"
                              onClick={() => void voidTransaction(transaction)}
                              disabled={isSaving || voidingTransactionId !== null}
                              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {voidingTransactionId === transaction.id
                                ? "Memproses..."
                                : "Batalkan"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
