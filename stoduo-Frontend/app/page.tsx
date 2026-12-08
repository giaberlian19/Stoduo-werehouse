import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import jumbotron from "@/public/img/bgjumbotron.jpg";

export const metadata: Metadata = {
  title: "Home | Stoduo Warehouse",
  description:
    "Kelola persediaan dan aktivitas gudang dengan Stoduo Warehouse.",
};

export default function Home() {
  return (
    <>
      <section className="relative isolate grid min-h-[calc(100svh-4rem)] w-full items-center overflow-hidden bg-blue-50">
        <Image
          src={jumbotron}
          alt=""
          fill
          priority
          sizes="100vw"
          className="z-0 object-cover object-center"
        />
        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-blue-50/95 via-blue-50/80 to-blue-100/40" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-16">
          <div className="max-w-2xl">
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-blue-800">
              Stoduo Warehouse
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-blue-950 sm:text-5xl lg:text-6xl">
              Gudang lebih tertata,
              <br />
              <span className="text-blue-800">bisnis makin berkembang.</span>
            </h1>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-950"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                  aria-hidden="true"
                >
                  <path d="M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11" />
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8z" />
                  <path d="M6 13h12" />
                  <path d="M6 17h12" />
                </svg>
                Lihat dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>
      *bagian penjelasan Stodou werehouse
      <div>
        <section></section>
      </div>
    </>
  );
}
