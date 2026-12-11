import type { Metadata } from "next";
import StockBarang from "@/components/charts/stockWerehouse";

export const metadata: Metadata = {
  title: "Dashboard | Stodou",
  description: "Dashboard Stoduo Warehouse",
};

// Tampilan awal dashboard yang hanya ditampilkan setelah melewati auth guard.
export default function DashboardPage() {
  return (
    <>
      <StockBarang />
    </>
  );
}
