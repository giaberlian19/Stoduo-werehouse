"use client";

import FullBackground from "@/components/background/fullbackground/page";
import { apiRequest } from "@/lib/api";
import Link from "next/link";
import { useState, type FormEvent } from "react";

// Status formulir dan pesan hasil saat pengguna membuat akun baru.
export default function FormRegister() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Memeriksa kecocokan kata sandi, mengirim pendaftaran, dan mengosongkan formulir saat berhasil.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi password tidak cocok.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiRequest<{ message?: unknown }>("/auth/register", {
        method: "POST",
        body: { name: name.trim(), username: username.trim(), password },
      });

      setSuccessMessage(
        typeof response?.message === "string"
          ? response.message
          : "Registrasi berhasil. Silakan login.",
      );
      setName("");
      setUsername("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Registrasi gagal. Silakan coba kembali.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-blue-950 px-4 py-10 sm:px-6">
      <FullBackground />
      <div className="absolute inset-0 z-[1] bg-gradient-to-br from-blue-950/75 via-blue-950/55 to-slate-950/80" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/20 bg-white/95 shadow-2xl shadow-slate-950/30 backdrop-blur-xl md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 p-10 text-white md:flex">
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
              Stoduo <span className="font-medium text-blue-200">Warehouse</span>
            </span>
          </Link>

          <div className="relative max-w-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-200">
              Mulai bersama Stoduo
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight">
              Bangun pengelolaan gudang yang lebih teratur.
            </h1>
            <p className="mt-5 leading-7 text-blue-100">
              Buat akun untuk mulai mengelola informasi warehouse Anda dalam
              satu tempat.
            </p>
          </div>

          <p className="relative text-xs text-blue-200">
            Satu tempat untuk operasional yang lebih teratur.
          </p>
        </aside>

        <div className="p-6 sm:p-10 md:p-12">
          <div className="mb-8 md:hidden">
            <Link href="/" className="text-lg font-bold text-blue-950">
              Stoduo <span className="font-medium text-blue-600">Warehouse</span>
            </Link>
          </div>

          <div className="mb-7">
            <p className="text-sm font-semibold text-blue-700">Akun baru</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Buat akun
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Isi data berikut untuk mendaftar ke Stoduo Warehouse.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Nama lengkap
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Masukkan nama lengkap"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Buat username"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Konfirmasi password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Ulangi password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
                className="size-4 rounded border-slate-300 accent-blue-900 focus:ring-blue-500"
              />
              Tampilkan password
            </label>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
              >
                {errorMessage}
              </p>
            )}

            {successMessage && (
              <div
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-800"
              >
                <p>{successMessage}</p>
                <Link
                  href="/form/login"
                  className="mt-2 inline-block font-bold underline underline-offset-2"
                >
                  Lanjut ke login
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-900 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition hover:bg-blue-950 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Mendaftarkan..." : "Buat akun"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Sudah punya akun?{" "}
            <Link
              href="/form/login"
              className="font-bold text-blue-800 transition hover:text-blue-950"
            >
              Login di sini
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}