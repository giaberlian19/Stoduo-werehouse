import Link from "next/link";

// Tautan footer merangkum rute utama dan tindakan akun.
const links = [
  { label: "Home", href: "/" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Warehouses", href: "/form/register" },
];

// Footer bersama berisi navigasi, tautan akun, dan deskripsi aplikasi.
export default function Footer() {
  return (
    <footer className="bg-blue-950 text-blue-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:px-10 md:grid-cols-[1.4fr_0.8fr_0.8fr] lg:px-16 lg:py-14">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-3"
            aria-label="Stoduo Warehouse home"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-blue-800 text-white">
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
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
                <path d="M9 9h.01M15 9h.01" />
              </svg>
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Stoduo <span className="font-medium text-blue-300">Warehouse</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-blue-200">
            Bantu kelola informasi gudang dan persediaan dengan lebih rapi
            melalui satu tempat.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-white">Navigasi</h2>
          <ul className="mt-4 space-y-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-blue-200 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold text-white">Akun</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <Link
                href="/form/login"
                className="text-sm text-blue-200 transition-colors hover:text-white"
              >
                Log in
              </Link>
            </li>
            <li>
              <Link
                href="/form/register"
                className="text-sm text-blue-200 transition-colors hover:text-white"
              >
                Daftar warehouse
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-blue-900/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs text-blue-300 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-16">
          <p>© Stoduo Warehouse. All rights reserved.</p>
          <p>Dibuat untuk pengelolaan gudang yang lebih teratur.</p>
        </div>
      </div>
    </footer>
  );
}