import type { Metadata } from "next";
import FormLogin from "@/components/form/login/page";

export const metadata: Metadata = {
  title: "Login | Stoduo Warehouse",
  description: "Login ke Stoduo Warehouse",
};

// Titik masuk rute login beserta metadata khusus halaman.
export default function LoginPage() {
  return <FormLogin />;
}
