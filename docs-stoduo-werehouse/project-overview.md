# Ikhtisar Proyek Stoduo Warehouse

## Tentang Proyek

Stoduo Warehouse adalah website sederhana untuk mencatat barang, memantau stok
pada beberapa gudang, dan melihat pergerakan barang masuk serta keluar. Tujuannya
adalah membantu operasional gudang tanpa menambahkan proses penjualan, pembelian,
akuntansi, atau fitur stokis yang kompleks.

## Cakupan Versi Awal

- Autentikasi pengguna dengan tiga role: Admin, Staff, dan Review.
- Pengelolaan data barang dan gudang.
- Pencatatan saldo awal per barang dan per gudang.
- Pencatatan transaksi stok masuk dan keluar.
- Hak akses berbeda untuk mengelola, mengubah, dan melihat data sesuai role.
- Audit untuk perubahan atau pembatalan transaksi stok oleh Admin.
- Riwayat dan grafik transaksi dengan filter gudang serta periode.
- Peringatan sederhana ketika stok mencapai batas minimum.
- Kapasitas tiap gudang diinput admin, disimpan, dan ditampilkan. Kapasitas belum
  dihitung pemakaiannya dan tidak membatasi transaksi.

## Ringkasan Hak Akses

- **Admin:** mengelola barang, gudang, saldo, dan transaksi stok.
- **Staff:** hanya melakukan CRUD pada data barang.
- **Review:** hanya melihat data gudang, barang, saldo, transaksi, grafik, dan
  jejak audit.

Rincian dan batasan hak akses tercantum di [Requiments.md](./Requiments.md).

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Backend | Node.js, Express 5 |
| Database yang direncanakan | PostgreSQL melalui driver `pg` |
| Komunikasi | REST API dengan JSON |

## Struktur Repository

```text
stoduo-werehouse/
├── docs-stoduo-werehouse/  Dokumentasi proyek
├── stoduo-Backend/         Aplikasi API Express
└── stoduo-Frontend/        Aplikasi web Next.js
```

## Status Implementasi

Dokumen di folder ini menjelaskan rancangan produk dan API. Backend saat ini
menyediakan endpoint dasar `GET /`, sedangkan frontend masih berupa halaman
starter. Autentikasi, role, audit transaksi, fitur gudang, transaksi, koneksi
database, dan grafik belum seluruhnya diimplementasikan.

Dokumentasi API menggambarkan kontrak endpoint yang direncanakan dan bukan
jaminan bahwa endpoint tersebut sudah tersedia.

## Peta Dokumentasi

- [Requiments.md](./Requiments.md) — kebutuhan dan batas ruang lingkup.
- [ApiDocument.md](./ApiDocument.md) — rancangan endpoint API dan format data.
- [database-design.md](./database-design.md) — entitas, relasi, dan aturan data.
- [business-process.md](./business-process.md) — alur operasional gudang.
- [system-architecture.md](./system-architecture.md) — susunan komponen sistem.
- [installation-guide.md](./installation-guide.md) — cara menjalankan aplikasi.