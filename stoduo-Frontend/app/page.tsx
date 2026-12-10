"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import jumbotron from "@/public/img/bgjumbotron.jpg";
import Footer from "@/components/footer";

// Data statis untuk bagian fitur, alur kerja, dan ringkasan di halaman utama.
const features = [
  {
    title: "Pantau stok real-time",
    description:
      "Lihat jumlah barang masuk, keluar, dan sisa stok dalam satu tampilan yang jelas dan mudah dipahami.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-6"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 7.5 12 3l9 4.5-9 4.5L3 7.5Z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m3 12 9 4.5 9-4.5"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m3 16.5 9 4.5 9-4.5"
        />
      </svg>
    ),
  },
  {
    title: "Alur barang lebih rapi",
    description:
      "Catat pergerakan barang dengan proses yang terstruktur supaya tim gudang tahu apa yang harus dikerjakan.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-6"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7 7h10m0 0-3-3m3 3-3 3M17 17H7m0 0 3-3m-3 3 3 3"
        />
      </svg>
    ),
  },
  {
    title: "Data gudang terpusat",
    description:
      "Simpan informasi produk, lokasi, dan aktivitas gudang di satu tempat agar keputusan lebih cepat dan akurat.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-6"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9h6M9 13h4" />
      </svg>
    ),
  },
  {
    title: "Siap dipakai tim",
    description:
      "Tampilan sederhana membantu tim baru beradaptasi cepat tanpa proses belajar yang rumit.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-6"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1"
        />
        <circle cx="9" cy="7" r="3" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M22 19v-1a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
        />
      </svg>
    ),
  },
];

const steps = [
  {
    number: "01",
    title: "Catat barang",
    description:
      "Masukkan data produk dan stok awal agar semua barang tercatat sejak awal.",
  },
  {
    number: "02",
    title: "Pantau pergerakan",
    description:
      "Ikuti setiap aktivitas masuk dan keluar barang dengan alur yang mudah dilacak.",
  },
  {
    number: "03",
    title: "Ambil keputusan",
    description:
      "Gunakan informasi gudang yang rapi untuk menjaga stok aman dan operasional lancar.",
  },
];

const stats = [
  { value: "Real-time", label: "visibilitas stok" },
  { value: "Terpusat", label: "data gudang" },
  { value: "Cepat", label: "proses pencatatan" },
  { value: "Rapi", label: "alur operasional" },
];

const highlights = [
  "Stok lebih mudah dikontrol",
  "Aktivitas gudang tercatat jelas",
  "Tim kerja lebih sinkron",
];

// Halaman publik yang memperkenalkan fitur dan alur kerja gudang Stoduo.
export default function Home() {
  // Hormati preferensi pengurangan gerakan agar animasi tidak mengganggu pengguna.
  const reduceMotion = useReducedMotion();

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 28 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const stagger: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.12,
        delayChildren: reduceMotion ? 0 : 0.1,
      },
    },
  };

  const scaleIn: Variants = {
    hidden: {
      opacity: 0,
      scale: reduceMotion ? 1 : 0.96,
      y: reduceMotion ? 0 : 16,
    },
    show: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <div className="overflow-x-clip bg-[#f6f9ff] text-slate-900">
      {/* HERO */}
      <section className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden">
        <Image
          src={jumbotron}
          alt=""
          fill
          priority
          sizes="100vw"
          className="z-0 object-cover object-center"
        />
        <div className="absolute inset-0 z-[1] bg-[linear-gradient(100deg,rgba(239,246,255,0.97)_0%,rgba(239,246,255,0.90)_38%,rgba(219,234,254,0.62)_72%,rgba(30,58,138,0.18)_100%)]" />
        <div className="absolute inset-0 z-[1] bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.75),transparent_35%),radial-gradient(circle_at_80%_30%,rgba(96,165,250,0.20),transparent_28%)]" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-6 py-16 sm:px-10 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.1fr_0.9fr] lg:px-16 lg:py-20">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="max-w-2xl"
          >
            <motion.p
              variants={fadeUp}
              className="inline-flex items-center gap-2  px-4 py-2 text-[12px] font-bold uppercase tracking-[0.22em] text-blue-900 shadow-sm "
            >
              <span>Stoduo Warehouse</span>
            </motion.p>

            <motion.h1
              variants={fadeUp}
              className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-blue-950 sm:text-5xl lg:text-6xl"
            >
              Gudang lebih tertata,
              <span className="mt-1 block text-blue-800">
                bisnis makin berkembang.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-6 max-w-xl text-base leading-8 text-slate-700 sm:text-lg"
            >
              Stoduo Warehouse membantu Anda mengelola stok, memantau pergerakan
              barang, dan menjaga operasional gudang tetap rapi dalam satu
              sistem yang mudah digunakan.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <Link
                href="/dashboard"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition duration-300 hover:-translate-y-0.5 hover:bg-blue-950"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5 transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                >
                  <path d="M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11" />
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8z" />
                  <path d="M6 13h12" />
                  <path d="M6 17h12" />
                </svg>
                Lihat dashboard
              </Link>
              <a
                href="#fitur"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white/70 px-6 py-3.5 text-sm font-bold text-blue-950 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-white"
              >
                Pelajari fitur
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-4"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m6 9 6 6 6-6"
                  />
                </svg>
              </a>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-10 flex flex-wrap gap-x-6 gap-y-3"
            >
              {highlights.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-sm font-medium text-slate-700"
                >
                  <span className="flex size-5 items-center justify-center rounded-full bg-blue-900 text-white">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      className="size-3"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m5 12 4 4 10-10"
                      />
                    </svg>
                  </span>
                  {item}
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Hero visual */}
          <motion.div
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 30,
              scale: reduceMotion ? 1 : 0.98,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.8,
              delay: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative mx-auto w-full max-w-xl lg:max-w-none"
          >
            <div className="relative rounded-[28px] border border-white/70 bg-white/65 p-4 shadow-[0_24px_80px_rgba(30,58,138,0.18)] backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-800">
                    Ringkasan gudang
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    Operasional hari ini
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  Sistem aktif
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    label: "Barang masuk",
                    value: "128",
                    tone: "bg-blue-50 text-blue-900 ring-blue-100",
                  },
                  {
                    label: "Barang keluar",
                    value: "96",
                    tone: "bg-amber-50 text-amber-900 ring-amber-100",
                  },
                  {
                    label: "Stok aman",
                    value: "98%",
                    tone: "bg-emerald-50 text-emerald-900 ring-emerald-100",
                  },
                ].map((card, i) => (
                  <motion.div
                    key={card.label}
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.55,
                      delay: 0.45 + i * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`rounded-2xl p-4 ring-1 ${card.tone}`}
                  >
                    <p className="text-xs font-medium opacity-80">
                      {card.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight">
                      {card.value}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">
                    Pergerakan stok mingguan
                  </p>
                  <p className="text-xs text-slate-500">Terpantau</p>
                </div>
                <div className="mt-4 flex items-end gap-2 sm:gap-3">
                  {[38, 56, 44, 72, 64, 84, 76].map((h, i) => (
                    <div
                      key={i}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div className="relative flex h-32 w-full items-end overflow-hidden rounded-full bg-blue-100/80">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{
                            duration: reduceMotion ? 0 : 0.9,
                            delay: reduceMotion ? 0 : 0.55 + i * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="w-full rounded-full bg-gradient-to-t from-blue-900 to-blue-500"
                        />
                      </div>
                      <span className="text-[10px] font-medium text-slate-500">
                        {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <motion.div
                  initial={{ opacity: 0, x: reduceMotion ? 0 : -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.9,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Aktivitas terbaru
                  </p>
                  <div className="mt-3 space-y-3">
                    {[
                      {
                        name: "Karton kemasan",
                        note: "Masuk 24 unit",
                        dot: "bg-emerald-500",
                      },
                      {
                        name: "Bahan baku A",
                        note: "Keluar 12 unit",
                        dot: "bg-amber-500",
                      },
                    ].map((item) => (
                      <div key={item.name} className="flex items-start gap-3">
                        <span
                          className={`mt-1.5 size-2 rounded-full ${item.dot}`}
                        />
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">{item.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: reduceMotion ? 0 : 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-2xl bg-blue-950 p-4 text-white"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-200">
                    Kenapa Stoduo?
                  </p>
                  <p className="mt-3 text-lg font-semibold leading-7">
                    Semua info gudang penting tampil dalam satu tempat.
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-sm text-blue-100">
                    <span className="inline-block size-2 rounded-full bg-emerald-400" />
                    Mudah dipantau setiap hari
                  </div>
                </motion.div>
              </div>
            </div>

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
              transition={
                reduceMotion
                  ? undefined
                  : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
              }
              className="absolute -left-2 top-10 hidden rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-lg shadow-blue-900/10 backdrop-blur sm:block lg:-left-8"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Status
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                Stok terkontrol
              </p>
            </motion.div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-blue-900/70 lg:flex"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em]">
            Scroll
          </span>
          <motion.span
            animate={reduceMotion ? undefined : { y: [0, 6, 0] }}
            transition={
              reduceMotion
                ? undefined
                : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
            }
            className="h-8 w-px bg-blue-900/30"
          />
        </motion.div>
      </section>

      {/* STATS STRIP */}
      <section className="border-y border-blue-100/80 bg-white/70 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 sm:px-10 lg:grid-cols-4 lg:px-16">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{
                duration: 0.55,
                delay: i * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-center lg:text-left"
            >
              <p className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium capitalize text-slate-600">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ABOUT / INTRO */}
      <section className="relative mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.25 }}
          >
            <motion.p
              variants={fadeUp}
              className="text-sm font-bold uppercase tracking-[0.2em] text-blue-800"
            >
              Kenapa Stoduo Warehouse
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className="mt-4 max-w-lg text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl"
            >
              Satu tempat untuk mengelola gudang dengan lebih tenang.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-xl text-base leading-8 text-slate-600"
            >
              Banyak masalah gudang bermula dari data yang tercecer dan stok
              yang sulit dipantau. Stoduo Warehouse hadir untuk membantu Anda
              melihat kondisi gudang dengan lebih jelas, sehingga operasional
              harian bisa berjalan lebih rapi dan terkontrol.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 space-y-4">
              {[
                "Kurangi risiko stok selisih karena pencatatan lebih rapi.",
                "Bantu tim mengetahui kondisi barang tanpa harus menebak-nebak.",
                "Buat proses kerja gudang lebih terarah dari hari ke hari.",
              ].map((point) => (
                <div key={point} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-900">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="size-3.5"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m5 12 4 4 10-10"
                      />
                    </svg>
                  </span>
                  <p className="text-sm leading-7 text-slate-700 sm:text-base">
                    {point}
                  </p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.25 }}
            className="relative"
          >
            <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-blue-100 via-white to-blue-50" />
            <div className="relative grid gap-4 sm:grid-cols-2">
              {[
                {
                  label: "Penerimaan",
                  desc: "Barang masuk tercatat rapi",
                  color: "from-blue-900 to-blue-700",
                },
                {
                  label: "Penyimpanan",
                  desc: "Lokasi stok lebih jelas",
                  color: "from-slate-800 to-slate-700",
                },
                {
                  label: "Pengeluaran",
                  desc: "Barang keluar mudah dilacak",
                  color: "from-blue-700 to-blue-500",
                },
                {
                  label: "Kontrol",
                  desc: "Kondisi gudang lebih siap",
                  color: "from-slate-900 to-blue-900",
                },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.1 + i * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`rounded-2xl bg-gradient-to-br ${item.color} p-6 text-white shadow-lg shadow-blue-900/10 ${i === 1 ? "sm:translate-y-6" : ""} ${i === 2 ? "sm:-translate-y-2" : ""} ${i === 3 ? "sm:translate-y-4" : ""}`}
                >
                  <div className="mb-8 flex size-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                    <span className="text-sm font-bold">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="text-lg font-semibold">{item.label}</p>
                  <p className="mt-2 text-sm leading-6 text-blue-50/85">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="fitur" className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.25 }}
            className="mx-auto max-w-2xl text-center"
          >
            <motion.p
              variants={fadeUp}
              className="text-sm font-bold uppercase tracking-[0.2em] text-blue-800"
            >
              Fitur utama
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl"
            >
              Semua yang dibutuhkan untuk menjaga gudang tetap terkendali.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-5 text-base leading-8 text-slate-600"
            >
              Fokus pada hal penting: visibilitas stok, alur kerja yang jelas,
              dan data yang bisa diandalkan.
            </motion.p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-14 grid gap-6 sm:grid-cols-2 xl:grid-cols-4"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                whileHover={reduceMotion ? undefined : { y: -6 }}
                className="group rounded-3xl border border-slate-200/80 bg-[#f8fbff] p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-blue-900/5"
              >
                <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-900 text-white shadow-md shadow-blue-900/15 transition-transform duration-300 group-hover:scale-105">
                  {feature.icon}
                </div>
                <h3 className="mt-6 text-xl font-semibold tracking-tight text-slate-950">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-16">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.25 }}
            className="lg:sticky lg:top-28"
          >
            <motion.p
              variants={fadeUp}
              className="text-sm font-bold uppercase tracking-[0.2em] text-blue-800"
            >
              Cara kerja
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl"
            >
              Mulai kelola gudang dengan langkah yang sederhana.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-lg text-base leading-8 text-slate-600"
            >
              Stoduo Warehouse dirancang agar mudah dipahami, sehingga tim bisa
              langsung fokus pada pekerjaan utama.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8">
              <a
                href="#mulai"
                className="inline-flex items-center gap-2 text-sm font-bold text-blue-900 underline decoration-blue-300 underline-offset-4 transition hover:decoration-blue-900"
              >
                Mulai sekarang
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-4"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 12h14m-6-5 5 5-5 5"
                  />
                </svg>
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="space-y-5"
          >
            {steps.map((step) => (
              <motion.div
                key={step.number}
                variants={fadeUp}
                className="relative overflow-hidden rounded-3xl border border-blue-100 bg-white p-7 shadow-sm sm:p-8"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blue-950 text-base font-bold text-white">
                    {step.number}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-slate-950">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                      {step.description}
                    </p>
                  </div>
                </div>
                <div className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-blue-50" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section id="mulai" className="px-6 pb-20 sm:px-10 lg:px-16 lg:pb-28">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-blue-950 px-8 py-14 text-white shadow-2xl shadow-blue-950/20 sm:px-12 lg:px-16 lg:py-16"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 size-56 rounded-full bg-blue-300/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-200">
                Siap mulai?
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Bawa pengelolaan gudang Anda ke level yang lebih rapi.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-8 text-blue-100/85">
                Lihat bagaimana Stoduo Warehouse membantu memantau stok dan
                aktivitas gudang dalam satu tampilan.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-950 transition duration-300 hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Buka dashboard
              </Link>
              <Link
                href="/form/register"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-white/10"
              >
                Daftar sekarang
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
      <footer />
    </div>
  );
}
