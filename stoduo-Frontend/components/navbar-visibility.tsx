"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/navbar";

export default function NavbarVisibility() {
  const pathname = usePathname();

  if (pathname === "/form" || pathname.startsWith("/form/")) {
    return null;
  }

  return <Navbar />;
}
