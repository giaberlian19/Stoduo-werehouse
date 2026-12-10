"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  getIsAuthenticated,
  getServerAuthenticationSnapshot,
  subscribeToAuth,
} from "@/lib/auth";

// Membuka halaman akun publik dan membatasi rute lain jika token belum tersedia.
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const authenticated = useSyncExternalStore(
    subscribeToAuth,
    getIsAuthenticated,
    getServerAuthenticationSnapshot,
  );
  // Home dan halaman akun tetap publik; halaman lain perlu token login.
  const isPublicRoute =
    pathname === "/" ||
    pathname === "/form/login" ||
    pathname === "/form/register";
  const requiresAuthentication = !isPublicRoute && !authenticated;

  useEffect(() => {
    if (requiresAuthentication) {
      // Lindungi akses langsung dengan mengembalikan pengunjung ke Home.
      router.replace("/");
    }
  }, [requiresAuthentication, router]);

  if (requiresAuthentication) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-7xl px-4 py-10 text-center text-sm font-medium text-slate-700 sm:px-6 lg:px-8"
      >
        Anda perlu login terlebih dahulu.
      </div>
    );
  }

  return <>{children}</>;
}
