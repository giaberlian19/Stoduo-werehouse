"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/navbar";

// Menyembunyikan navbar pada halaman login dan pendaftaran.
export default function NavbarVisibility() {
  const pathname = usePathname();

  if (pathname === "/form" || pathname.startsWith("/form/")) {
    return null;
  }

  return <Navbar />;
}
