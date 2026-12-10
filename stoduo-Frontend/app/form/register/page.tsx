import type { Metadata } from "next";
import FormRegister from "@/components/form/register/page";

export const metadata: Metadata = {
  title: "Daftar | Stoduo Warehouse",
  description: "Buat akun Stoduo Warehouse",
};

// Titik masuk rute pendaftaran akun beserta metadata khusus halaman.
export default function RegisterPage() {
  return <FormRegister />;
}
