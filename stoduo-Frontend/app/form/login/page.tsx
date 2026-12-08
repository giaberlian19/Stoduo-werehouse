import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Login | Stodou werehouse",
  description: "Login ke Stoduo Warehouse",
};

export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Link
        href="/form/register"
        className="inline-block rounded bg-blue-500 px-4 py-2 font-semibold text-white hover:bg-blue-600"
      >
        Warehouses
      </Link>
    </div>
  );
}
