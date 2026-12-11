"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  getIsAuthenticated,
  getServerAuthenticationSnapshot,
  notifyAuthChange,
  subscribeToAuth,
} from "@/lib/auth";
import ErrorCode from "@/components/ErrorCode";

// Tujuan navigasi yang dipakai bersama oleh menu desktop dan seluler.
const navigation = [
  { name: "Home", href: "/" },
  { name: "Dashboard", href: "/dashboard" },
  { name: "Warehouses", href: "/werehouse" },
  { name: "account", href: "/account" },
];

const warehouseNavigation = [
  { name: "Isi Produk", href: "/werehouse/products" },
  { name: "Gudang", href: "/werehouse/gudang" },
  { name: "Transaction", href: "/werehouse/transactions" },
];

// Navigasi responsif dengan menu masuk dan keluar sesuai status login.
export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = useSyncExternalStore(
    subscribeToAuth,
    getIsAuthenticated,
    getServerAuthenticationSnapshot,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isWarehouseMenuOpen, setIsWarehouseMenuOpen] = useState(false);
  const [isLoginRequiredOpen, setIsLoginRequiredOpen] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");

  // Logout lokal: hapus token, perbarui guard, lalu kembali ke Home.
  function handleLogout() {
    localStorage.removeItem("token");
    notifyAuthChange();
    setIsLoginRequiredOpen(false);
    setLogoutMessage("Anda berhasil logout.");
    setIsOpen(false);
    router.replace("/");
  }

  // Tautan selain Home meminta login terlebih dahulu jika token belum tersedia.
  function handleRestrictedNavigation(
    event: React.MouseEvent<HTMLAnchorElement>,
  ) {
    if (!isAuthenticated) {
      event.preventDefault();
      setIsLoginRequiredOpen(true);
      return;
    }

    setIsLoginRequiredOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          aria-label="Stoduo Warehouse home"
        >
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Stoduo
            <span className="ml-1 font-medium text-slate-500">Warehouse</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));

            if (item.href === "/werehouse") {
              return (
                <div key={item.name} className="relative flex items-center">
                  <button
                    type="button"
                    onClick={() =>
                      setIsWarehouseMenuOpen((current) => !current)
                    }
                    aria-expanded={isWarehouseMenuOpen}
                    aria-controls="warehouse-menu"
                    className={`flex items-center gap-1 px-3.5 py-2 text-sm font-semibold transition-colors ${
                      isWarehouseMenuOpen
                        ? "rounded-t-lg"
                        : "rounded-lg"
                    } ${
                      isActive
                        ? "bg-slate-100 text-slate-950"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                    }`}
                  >
                    {item.name}
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className={`size-4 transition-transform ${
                        isWarehouseMenuOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                  {isWarehouseMenuOpen && (
                    <div
                      id="warehouse-menu"
                      className="absolute left-0 top-full z-50 w-52 rounded-b-xl border border-t-0 border-slate-200 bg-white p-1.5 shadow-lg"
                    >
                      <Link
                        href={item.href}
                        onClick={(event) => {
                          handleRestrictedNavigation(event);
                          setIsWarehouseMenuOpen(false);
                        }}
                        aria-current={
                          pathname === item.href ? "page" : undefined
                        }
                        className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950"
                      >
                        Ringkasan Gudang
                      </Link>
                      {warehouseNavigation.map((warehouseItem) => (
                        <Link
                          key={warehouseItem.href}
                          href={warehouseItem.href}
                          onClick={(event) => {
                            handleRestrictedNavigation(event);
                            setIsWarehouseMenuOpen(false);
                          }}
                          aria-current={
                            pathname === warehouseItem.href ? "page" : undefined
                          }
                          className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950"
                        >
                          {warehouseItem.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={(event) => {
                  if (item.href !== "/") {
                    handleRestrictedNavigation(event);
                  } else {
                    setIsLoginRequiredOpen(false);
                  }
                }}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-slate-100 text-slate-950"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
            >
              Log out
            </button>
          ) : (
            <Link
              href="/form/login"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
            >
              Log in
            </Link>
          )}
        </div>

        <button
          type="button"
          className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          onClick={() => setIsOpen((current) => !current)}
          aria-expanded={isOpen}
          aria-label="Toggle navigation menu"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="size-5"
            aria-hidden="true"
          >
            {isOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      <ErrorCode
        isOpen={isLoginRequiredOpen}
        onClose={() => setIsLoginRequiredOpen(false)}
      />

      {logoutMessage && (
        <p
          role="status"
          className="mx-auto max-w-7xl px-4 pb-3 text-sm font-medium text-emerald-700 sm:px-6 lg:px-8"
        >
          {logoutMessage}
        </p>
      )}

      {isOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));

              if (item.href === "/werehouse") {
                return (
                  <div key={item.name}>
                    <button
                      type="button"
                      onClick={() =>
                        setIsWarehouseMenuOpen((current) => !current)
                      }
                      aria-expanded={isWarehouseMenuOpen}
                      aria-controls="warehouse-menu-mobile"
                      className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-semibold ${
                        isWarehouseMenuOpen
                          ? "rounded-t-lg"
                          : "rounded-lg"
                      } ${
                        isActive
                          ? "bg-slate-100 text-slate-950"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                      }`}
                    >
                      {item.name}
                      <svg
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className={`size-4 transition-transform ${
                          isWarehouseMenuOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                    {isWarehouseMenuOpen && (
                      <div
                        id="warehouse-menu-mobile"
                        className="flex flex-col gap-1 rounded-b-lg border border-t-0 border-slate-200 bg-slate-50 p-1.5"
                      >
                        <Link
                          href={item.href}
                          onClick={(event) => {
                            handleRestrictedNavigation(event);
                            setIsWarehouseMenuOpen(false);
                            setIsOpen(false);
                          }}
                          aria-current={
                            pathname === item.href ? "page" : undefined
                          }
                          className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-white hover:text-slate-950"
                        >
                          Ringkasan Gudang
                        </Link>
                        {warehouseNavigation.map((warehouseItem) => (
                          <Link
                            key={warehouseItem.href}
                            href={warehouseItem.href}
                            onClick={(event) => {
                              handleRestrictedNavigation(event);
                              setIsWarehouseMenuOpen(false);
                              setIsOpen(false);
                            }}
                            aria-current={
                              pathname === warehouseItem.href
                                ? "page"
                                : undefined
                            }
                            className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                          >
                            {warehouseItem.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={(event) => {
                    if (item.href !== "/") {
                      handleRestrictedNavigation(event);
                    } else {
                      setIsLoginRequiredOpen(false);
                    }
                    setIsOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${
                    isActive
                      ? "bg-slate-100 text-slate-950"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 rounded-lg bg-slate-900 px-3 py-2.5 text-center text-sm font-semibold text-white"
              >
                Log out
              </button>
            ) : (
              <Link
                href="/form/login"
                onClick={() => setIsOpen(false)}
                className="mt-2 rounded-lg bg-slate-900 px-3 py-2.5 text-center text-sm font-semibold text-white"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
