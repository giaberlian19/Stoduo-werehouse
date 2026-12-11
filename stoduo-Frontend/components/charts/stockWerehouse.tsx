"use client";

import { apiRequest } from "@/lib/api";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Warehouse = {
  id: number | string;
  name: string;
  is_active: boolean;
};

type WarehouseStock = {
  id: number | string;
  warehouse_id: number | string;
  warehouse_name: string;
  product_id: number | string;
  product_code: string;
  product_name: string;
  unit: string;
  quantity: number | string;
  minimum_stock: number | string | null;
};

type StockTransaction = {
  id: number | string;
  product_name: string;
  product_code: string;
  warehouse_name: string;
  user_name: string;
  transaction_type: "IN" | "OUT";
  quantity: number | string;
  unit: string;
  transaction_date: string;
  voided_at: string | null;
};

type ApiResponse<T> = {
  message: string;
  data: T;
};

type DashboardData = {
  warehouses: Warehouse[];
  stocks: WarehouseStock[];
  transactions: StockTransaction[];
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
    : "Gagal memuat data dashboard.";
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

function isLowStock(stock: WarehouseStock) {
  return (
    stock.minimum_stock !== null &&
    Number(stock.quantity) <= Number(stock.minimum_stock)
  );
}

async function fetchDashboardData(): Promise<DashboardData> {
  const token = getToken();
  const [warehouseResponse, stockResponse, transactionResponse] =
    await Promise.all([
      apiRequest<ApiResponse<Warehouse[]>>("/warehouses", { token }),
      apiRequest<ApiResponse<WarehouseStock[]>>("/warehouse-stocks", {
        token,
      }),
      apiRequest<ApiResponse<StockTransaction[]>>("/stock-transactions", {
        token,
      }),
    ]);

  if (
    !Array.isArray(warehouseResponse.data) ||
    !Array.isArray(stockResponse.data) ||
    !Array.isArray(transactionResponse.data)
  ) {
    throw new Error("Respons data dashboard tidak valid.");
  }

  return {
    warehouses: warehouseResponse.data,
    stocks: stockResponse.data,
    transactions: transactionResponse.data,
  };
}

export default function StockWarehouseDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    warehouses: [],
    stocks: [],
    transactions: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      setDashboardData(await fetchDashboardData());
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetchDashboardData()
      .then((data) => {
        if (isMounted) {
          setDashboardData(data);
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

  const { warehouses, stocks, transactions } = dashboardData;
  const lowStocks = useMemo(() => stocks.filter(isLowStock), [stocks]);
  const activeTransactions = transactions.filter(
    (transaction) => transaction.voided_at === null,
  );
  const activeWarehouseCount = warehouses.filter(
    (warehouse) => warehouse.is_active,
  ).length;
  const productCount = new Set(stocks.map((stock) => stock.product_id)).size;
  const currentDate = new Date();
  const monthlyTransactionCount = activeTransactions.filter((transaction) => {
    const date = new Date(transaction.transaction_date);

    return (
      !Number.isNaN(date.getTime()) &&
      date.getFullYear() === currentDate.getFullYear() &&
      date.getMonth() === currentDate.getMonth()
    );
  }).length;

  const warehouseChartData = useMemo(
    () =>
      warehouses.map((warehouse) => {
        const warehouseStocks = stocks.filter(
          (stock) => String(stock.warehouse_id) === String(warehouse.id),
        );

        return {
          name: warehouse.name,
          products: warehouseStocks.length,
          lowStock: warehouseStocks.filter(isLowStock).length,
        };
      }),
    [warehouses, stocks],
  );

  const recentTransactions = [...transactions]
    .sort(
      (first, second) =>
        new Date(second.transaction_date).getTime() -
        new Date(first.transaction_date).getTime(),
    )
    .slice(0, 6);

  const summaryCards = [
    {
      label: "Gudang aktif",
      value: activeWarehouseCount,
      note: `dari ${warehouses.length} gudang`,
      icon: "GD",
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Produk tersimpan",
      value: productCount,
      note: `${stocks.length} kombinasi produk-gudang`,
      icon: "PR",
      color: "bg-violet-50 text-violet-700",
    },
    {
      label: "Perlu restock",
      value: lowStocks.length,
      note: "stok mencapai atau di bawah minimum",
      icon: "!",
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Transaksi bulan ini",
      value: monthlyTransactionCount,
      note: "transaksi aktif bulan berjalan",
      icon: "TR",
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">
            Stoduo Warehouse
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            Dashboard Operasional
          </h1>
          <p className="mt-2 text-slate-600">
            Ringkasan gudang, kondisi stok, dan aktivitas terbaru.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/werehouse"
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Ringkasan Gudang
          </Link>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={isLoading}
            className="rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Memuat..." : "Muat ulang"}
          </button>
        </div>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <article
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  {card.label}
                </p>
                <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
                  {isLoading ? "—" : card.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{card.note}</p>
              </div>
              <span
                className={`grid size-10 place-items-center rounded-xl text-xs font-bold ${card.color}`}
                aria-hidden="true"
              >
                {card.icon}
              </span>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-bold text-slate-950">
                Produk per gudang
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Jumlah produk terdaftar dan produk yang perlu direstock.
              </p>
            </div>
            <Link
              href="/werehouse/gudang"
              className="text-sm font-semibold text-blue-800 hover:text-blue-950"
            >
              Kelola gudang
            </Link>
          </div>
          <div className="mt-5 h-80 w-full">
            {isLoading ? (
              <div className="grid h-full place-items-center text-sm text-slate-500">
                Memuat grafik...
              </div>
            ) : warehouseChartData.length === 0 ? (
              <div className="grid h-full place-items-center rounded-xl bg-slate-50 text-sm text-slate-500">
                Belum ada data gudang untuk ditampilkan.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={warehouseChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
                >
                  <CartesianGrid stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: "#e2e8f0",
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="products"
                    name="Produk terdaftar"
                    fill="#1d4ed8"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="lowStock"
                    name="Perlu restock"
                    fill="#f59e0b"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-950">Perlu restock</h2>
              <p className="mt-1 text-sm text-slate-500">
                Stok berada di atau di bawah batas minimum.
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
              {isLoading ? "—" : lowStocks.length}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {isLoading ? (
              <p className="px-5 py-10 text-center text-sm text-slate-500">
                Memuat data stok...
              </p>
            ) : lowStocks.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-slate-500">
                Tidak ada stok yang perlu direstock.
              </p>
            ) : (
              lowStocks.slice(0, 6).map((stock) => (
                <div
                  key={stock.id}
                  className="flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {stock.product_name}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {stock.product_code} · {stock.warehouse_name}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-amber-700">
                      {formatQuantity(stock.quantity)} {stock.unit}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Minimum {formatQuantity(stock.minimum_stock ?? 0)}{" "}
                      {stock.unit}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
          {!isLoading && lowStocks.length > 6 && (
            <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              Menampilkan 6 dari {lowStocks.length} produk.
            </p>
          )}
        </section>
      </div>

      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-950">Transaksi terbaru</h2>
            <p className="mt-1 text-sm text-slate-500">
              Aktivitas stok terakhir, termasuk riwayat yang telah di-VOID.
            </p>
          </div>
          <Link
            href="/werehouse/transactions"
            className="text-sm font-semibold text-blue-800 hover:text-blue-950"
          >
            Lihat semua transaksi
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Tanggal
                </th>
                <th scope="col" className="px-5 py-3">
                  Produk
                </th>
                <th scope="col" className="px-5 py-3">
                  Gudang
                </th>
                <th scope="col" className="px-5 py-3">
                  Tipe
                </th>
                <th scope="col" className="px-5 py-3">
                  Jumlah
                </th>
                <th scope="col" className="px-5 py-3">
                  Status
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
                    Memuat transaksi...
                  </td>
                </tr>
              ) : recentTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Belum ada transaksi stok.
                  </td>
                </tr>
              ) : (
                recentTransactions.map((transaction) => (
                  <tr key={transaction.id}>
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
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                      {formatQuantity(transaction.quantity)} {transaction.unit}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          transaction.voided_at
                            ? "bg-slate-100 text-slate-600"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {transaction.voided_at ? "VOID" : "Tercatat"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/werehouse/gudang"
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Kelola Gudang
        </Link>
        <Link
          href="/werehouse/products"
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Kelola Produk
        </Link>
        <Link
          href="/werehouse/transactions"
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Kelola Transaksi
        </Link>
      </div>
    </section>
  );
}
