# Arsitektur Sistem Stoduo Warehouse

## Gambaran Arsitektur

```mermaid
flowchart LR
    User[Pengguna dan browser] -->|HTTP| Web[Frontend Next.js]
    Web -->|REST API, JSON| API[Backend Express]
    API -->|SQL melalui driver pg| DB[(PostgreSQL)]
```

Diagram menggambarkan arsitektur yang direncanakan. Frontend dan backend sudah
memiliki aplikasi dasar, tetapi koneksi database dan sebagian besar fitur bisnis
belum diimplementasikan.

## Komponen

| Komponen | Tanggung jawab | Status |
|---|---|---|
| Frontend Next.js | Halaman web, input pengguna, menampilkan data dan grafik | Starter Next.js tersedia; fitur gudang belum selesai |
| Backend Express | REST API, validasi input, autentikasi, pemeriksaan role, aturan stok | Server dasar tersedia; saat ini hanya endpoint status `GET /` |
| PostgreSQL | Menyimpan pengguna, role, gudang, barang, saldo, dan transaksi | Direncanakan; konfigurasi koneksi dan migrasi belum tersedia |

## Batas Tanggung Jawab

- Browser berkomunikasi dengan frontend web.
- Frontend berkomunikasi dengan backend melalui HTTP dan JSON; browser tidak
  mengakses database secara langsung.
- Backend memvalidasi identitas, role (Admin, Staff, atau Review), referensi data,
  dan aturan stok sebelum menyimpan perubahan.
- Admin mengelola gudang dan transaksi stok; Staff hanya mengelola data barang;
  Review hanya membaca data.
- Perubahan atau pembatalan transaksi stok oleh Admin menyimpan jejak audit.
- Operasi stok masuk/keluar, perubahan saldo, dan audit dilakukan dalam transaksi
  database yang sama agar data tetap konsisten.
- Grafik dibentuk dari data transaksi; tidak diperlukan tabel grafik terpisah.
- Kapasitas gudang disimpan sebagai nilai dan satuan informatif, bukan sebagai
  batas stok otomatis pada versi awal.

## Alur Request

1. Pengguna mengirim request melalui frontend.
2. Frontend memanggil endpoint API dengan JSON dan access token untuk endpoint
   yang memerlukan login.
3. Backend memeriksa autentikasi, role, validasi request, serta aturan bisnis.
4. Jika membutuhkan data, backend membaca atau mengubah PostgreSQL.
5. Backend mengembalikan response JSON, kemudian frontend menampilkan hasilnya.

## Lingkungan Lokal

- Frontend Next.js: `http://localhost:3000`
- Backend Express: `http://localhost:5000`
- Endpoint API terencana: prefix `/api/v1`
- PostgreSQL akan ditambahkan sebagai layanan backend setelah konfigurasi dan
  migrasi database tersedia.

## Prinsip Keamanan dan Konsistensi

- Kata sandi disimpan sebagai hash dan tidak pernah dikirim kembali pada response.
- Endpoint bisnis memerlukan autentikasi dan menerapkan hak akses Admin, Staff,
  atau Review di backend.
- Pengguna Review hanya memiliki akses baca; Staff hanya dapat mengubah data
  barang.
- Perubahan dan pembatalan transaksi oleh Admin harus tercatat di audit.
- Kegagalan validasi atau penyimpanan dikembalikan sebagai error yang jelas.
- Kesalahan server tidak menampilkan rahasia atau detail internal database.
- Mutasi stok dan pembuatan riwayat transaksi harus berhasil atau gagal bersama.