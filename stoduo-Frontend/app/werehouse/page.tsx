"use client";

import { apiRequest } from "@/lib/api";
import { useCallback, useEffect, useMemo, useState } from "react";

type Warehouse = {
  id: number | string;
  code: string;
  name: string;
  location: string | null;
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

type ApiResponse<T> = {
  message: string;
  data: T;
};

function getToken() {
  const token = window.localStorage.getItem("token");

  if (!token) {
    throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
  }

  return token;
}

function formatQuantity(value: number | string) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Gagal memuat ringkasan gudang.";
}

async function fetchSummaryData() {
  const token = getToken();
  const [warehouseResponse, stockResponse] = await Promise.all([
    apiRequest<ApiResponse<Warehouse[]>>("/warehouses", { token }),
    apiRequest<ApiResponse<WarehouseStock[]>>("/warehouse-stocks", {
      token,
    }),
  ]);

  if (
    !Array.isArray(warehouseResponse.data) ||
    !Array.isArray(stockResponse.data)
  ) {
    throw new Error("Respons ringkasan gudang tidak valid.");
  }

  return {
    warehouses: warehouseResponse.data,
    stocks: stockResponse.data,
  };
}

export default function WerehousePage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [stocks, setStocks] = useState<WarehouseStock[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadSummary = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const summary = await fetchSummaryData();
      setWarehouses(summary.warehouses);
      setStocks(summary.stocks);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetchSummaryData()
      .then((summary) => {
        if (isMounted) {
          setWarehouses(summary.warehouses);
          setStocks(summary.stocks);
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

  const stocksByWarehouse = useMemo(() => {
    const grouped = new Map<string, WarehouseStock[]>();

    for (const stock of stocks) {
      const warehouseId = String(stock.warehouse_id);
      const warehouseStocks = grouped.get(warehouseId) ?? [];
      warehouseStocks.push(stock);
      grouped.set(warehouseId, warehouseStocks);
    }

    return grouped;
  }, [stocks]);

  const lowStocks = useMemo(
    () =>
      stocks.filter(
        (stock) =>
          stock.minimum_stock !== null &&
          Number(stock.quantity) <= Number(stock.minimum_stock),
      ),
    [stocks],
  );
  const activeWarehouseCount = warehouses.filter(
    (warehouse) => warehouse.is_active,
  ).length;
  const productCount = new Set(stocks.map((stock) => stock.product_id)).size;

  const summaryCards = [
    {
      label: "Gudang aktif",
      value: activeWarehouseCount,
      note: `dari ${warehouses.length} gudang`,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Produk tersimpan",
      value: productCount,
      note: `${stocks.length} kombinasi produk-gudang`,
      color: "bg-violet-50 text-violet-700",
    },
    {
      label: "Perlu restock",
      value: lowStocks.length,
      note: "stok mencapai atau di bawah batas minimum",
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Gudang nonaktif",
      value: warehouses.length - activeWarehouseCount,
      note: "tidak menerima stok baru",
      color: "bg-slate-100 text-slate-700",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">Warehouse</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            Ringkasan Gudang
          </h1>
          <p className="mt-2 text-slate-600">
            Pantau jumlah gudang, produk tersimpan, dan stok yang perlu
            diperhatikan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadSummary()}
          disabled={isLoading}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Memuat..." : "Muat ulang"}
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
                className={`grid size-10 place-items-center rounded-xl text-sm font-bold ${card.color}`}
                aria-hidden="true"
              >
                {card.label === "Gudang aktif"
                  ? "GD"
                  : card.label === "Produk tersimpan"
                    ? "PR"
                    : card.label === "Perlu restock"
                      ? "!"
                      : "—"}
              </span>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-bold text-slate-950">Kondisi per gudang</h2>
            <p className="mt-1 text-sm text-slate-500">
              Ringkasan produk yang terdaftar di masing-masing gudang.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    Gudang
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Produk
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Perlu restock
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
                      colSpan={4}
                      className="px-5 py-10 text-center text-slate-500"
                    >
                      Memuat data gudang...
                    </td>
                  </tr>
                ) : warehouses.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-slate-500"
                    >
                      Belum ada data gudang.
                    </td>
                  </tr>
                ) : (
                  warehouses.map((warehouse) => {
                    const warehouseStocks =
                      stocksByWarehouse.get(String(warehouse.id)) ?? [];
                    const warehouseLowStocks = warehouseStocks.filter(
                      (stock) =>
                        stock.minimum_stock !== null &&
                        Number(stock.quantity) <= Number(stock.minimum_stock),
                    ).length;

                    return (
                      <tr key={warehouse.id}>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {warehouse.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {warehouse.code}
                            {warehouse.location
                              ? ` · ${warehouse.location}`
                              : ""}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-slate-700">
                          {warehouseStocks.length}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={
                              warehouseLowStocks > 0
                                ? "font-semibold text-amber-700"
                                : "text-slate-600"
                            }
                          >
                            {warehouseLowStocks}
                          </span>
                        </td>
                        <td className="px-5 py-4">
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
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-bold text-slate-950">Stok perlu diperhatikan</h2>
            <p className="mt-1 text-sm text-slate-500">
              Produk dengan jumlah stok sama dengan atau di bawah batas minimum.
            </p>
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
              lowStocks.slice(0, 8).map((stock) => (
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
          {!isLoading && lowStocks.length > 8 && (
            <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              Menampilkan 8 dari {lowStocks.length} produk yang perlu direstock.
            </p>
          )}
        </section>
      </div>
    </section>
  );
}
