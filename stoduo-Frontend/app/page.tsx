"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

export default function ApiTestPage() {
  const [message, setMessage] = useState("Menghubungkan...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function testConnection() {
      try {
        const data = await apiRequest("/");

        setMessage(data.message);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Koneksi gagal");
      } finally {
        setLoading(false);
      }
    }

    testConnection();
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border p-8 shadow-sm">
        <h1 className="text-2xl font-bold mb-4">Stoduo Warehouse API Test</h1>

        {loading ? (
          <p>Menghubungkan ke Backend...</p>
        ) : error ? (
          <div className="text-red-600">
            <p className="font-bold">Koneksi Gagal!</p>
            <p>{error}</p>
          </div>
        ) : (
          <div className="text-green-600">
            <p className="font-bold">Backend Berhasil Terhubung!</p>
            <p>{message}</p>
          </div>
        )}
      </div>
    </main>
  );
}
