import type { Metadata } from "next";
import ProductManager from "@/components/products/productManager";

export const metadata: Metadata = {
  title: "Produk | Stoduo Warehouse",
  description: "Kelola data produk warehouse",
};

export default function ProductsPage() {
  return (
    <ProductManager />
  );
}
