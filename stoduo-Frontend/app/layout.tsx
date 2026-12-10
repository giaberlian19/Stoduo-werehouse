import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import FooterVisibility from "@/components/footer-visibility";
import NavbarVisibility from "@/components/navbar-visibility";
import AuthGuard from "@/components/authGuard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Stoduo Warehouse",
    template: "%s | Stoduo Warehouse",
  },
  description: "Warehouse Management System",
};

// Kerangka bersama semua halaman; guard, navigasi, dan footer ditempatkan di sini.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NavbarVisibility />

        <main className="flex-1">
          <AuthGuard>{children}</AuthGuard>
        </main>
        <FooterVisibility />
      </body>
    </html>
  );
}
