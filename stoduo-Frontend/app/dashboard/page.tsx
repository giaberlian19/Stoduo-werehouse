import type { Metadata } from "next";
import StockWarehouseDashboard from "@/components/charts/stockWerehouse";

export const metadata: Metadata = {
  title: "Dashboard | Stoduo Warehouse",
  description: "Dashboard Stoduo Warehouse",
};

export default function DashboardPage() {
  return <StockWarehouseDashboard />;
}
