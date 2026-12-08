import type { Metadata } from "next";
import FormLogin from "@/components/form/login/page";

export const metadata: Metadata = {
  title: "Login | Stoduo Warehouse",
  description: "Login ke Stoduo Warehouse",
};

export default function LoginPage() {
  return <FormLogin />;
}
