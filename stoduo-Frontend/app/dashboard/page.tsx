import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | Stodou",
  description: "Dashboard Stoduo Warehouse",
};

// Tampilan awal dashboard yang hanya ditampilkan setelah melewati auth guard.
export default function DashboardPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-950">
        Dashboard
      </h1>
      <p className="mt-2 text-slate-600">Ringkasan aktivitas warehouse Anda.</p>
    </section>
  );
}
