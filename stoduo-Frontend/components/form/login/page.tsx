"use client";

import FullBackground from "@/components/background/fullbackground/page";
import { apiRequest } from "@/lib/api";
import { notifyAuthChange } from "@/lib/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

// Status formulir login dan alur pengiriman data ke API.
export default function FormLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Memeriksa akun, menyimpan token, lalu membuka dashboard jika berhasil.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const response = await apiRequest<{ token?: unknown }>("/auth/login", {
        method: "POST",
        body: { username: username.trim(), password },
      });

      if (typeof response?.token !== "string" || !response.token) {
        throw new Error("Respons login tidak valid dari server.");
      }

      window.localStorage.setItem("token", response.token);
      // Perbarui navbar dan guard segera setelah login pada tab yang sama.
      notifyAuthChange();
      router.replace("/dashboard");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Login gagal. Silakan coba kembali.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <section className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-blue-950 px-4 py-10 sm:px-6">
        <FullBackground />
        <div className="absolute inset-0 z-[1] bg-gradient-to-br from-blue-950/75 via-blue-950/55 to-slate-950/80" />

        <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/20 bg-white/95 shadow-2xl shadow-slate-950/30 backdrop-blur-xl md:grid-cols-[0.9fr_1.1fr]">
          <aside className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 p-10 text-white md:flex">
            <div className="absolute -right-24 -top-20 size-80 rounded-full border border-white/10" />
            <div className="absolute -right-12 -top-8 size-56 rounded-full border border-white/10" />
            <div className="absolute -bottom-28 -left-20 size-80 rounded-full bg-blue-400/20 blur-3xl" />

            <Link href="/" className="relative flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-6"
                  aria-hidden="true"
                >
                  <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
                  <path d="M9 9h.01M15 9h.01" />
                </svg>
              </span>
              <span className="text-lg font-bold tracking-tight">
                Stoduo{" "}
                <span className="font-medium text-blue-200">Warehouse</span>
              </span>
            </Link>

            <div className="relative max-w-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-200">
                Selamat datang kembali
              </p>
              <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight">
                Kelola gudang dengan lebih percaya diri.
              </h1>
              <p className="mt-5 leading-7 text-blue-100">
                Masuk untuk melanjutkan pengelolaan dan memantau aktivitas
                warehouse Anda.
              </p>
            </div>

            <p className="relative text-xs text-blue-200">
              Satu tempat untuk operasional yang lebih teratur.
            </p>
          </aside>

          <div className="p-6 sm:p-10 md:p-12">
            <div className="mb-9 md:hidden">
              <Link href="/" className="text-lg font-bold text-blue-950">
                Stoduo{" "}
                <span className="font-medium text-blue-600">Warehouse</span>
              </Link>
            </div>

            <div className="mb-8">
              <p className="text-sm font-semibold text-blue-700">Akun Anda</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                Login
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Masukkan username dan password untuk masuk ke dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Username
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-5"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 21a7 7 0 0 1 14 0" />
                    </svg>
                  </span>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Masukkan username"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-5"
                      aria-hidden="true"
                    >
                      <rect x="4" y="10" width="16" height="11" rx="2" />
                      <path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" />
                    </svg>
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Masukkan password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword ? "Sembunyikan password" : "Lihat password"
                    }
                    className="absolute inset-y-0 right-3 flex items-center px-1 text-slate-500 transition hover:text-blue-800"
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-5"
                        aria-hidden="true"
                      >
                        <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.5 0 9 7 9 7a14 14 0 0 1-3.1 3.8M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a10 10 0 0 0 3-.5" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-5"
                        aria-hidden="true"
                      >
                        <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
                        <circle cx="12" cy="12" r="2.5" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-900 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition hover:bg-blue-950 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="size-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-90"
                        fill="currentColor"
                        d="M4 12a8 8 0 0 1 8-8V0C5.4 0 0 5.4 0 12h4z"
                      />
                    </svg>
                    Memproses...
                  </>
                ) : (
                  "Masuk ke akun"
                )}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-600">
              Belum punya akun?{" "}
              <Link
                href="/form/register"
                className="font-bold text-blue-800 transition hover:text-blue-950"
              >
                Daftar di sini
              </Link>
            </p>
            <p className="mt-7 text-center text-sm text-slate-600">
              <Link
                href="/"
                className="font-bold text-blue-800 transition hover:text-blue-950"
              >
                kembali ke Home
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
