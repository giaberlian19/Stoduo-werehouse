"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/footer";

export default function FooterVisibility() {
  const pathname = usePathname();

  if (pathname === "/form" || pathname.startsWith("/form/")) {
    return null;
  }

  return <Footer />;
}
