# Stoduo Warehouse

Stoduo Warehouse adalah aplikasi warehouse management sederhana untuk mencatat
barang, mengelola gudang, memantau stok per gudang, serta mencatat transaksi
stok masuk dan keluar.

Repository ini terdiri dari frontend Next.js dan backend REST API Express.

## Ringkasan Fitur

- Autentikasi pengguna dengan JSON Web Token.
- Role pengguna: `Admin`, `Staff`, dan `Review`.
- Pengelolaan produk dan gudang.
- Saldo stok per kombinasi gudang dan produk.
- Batas minimum stok.
- Transaksi stok masuk, stok keluar, pembaruan, dan pembatalan.
- Jejak audit perubahan transaksi.
- Kontrol akses berdasarkan role pada endpoint backend.

Status implementasi dapat berubah seiring pengembangan. Kontrak API yang masih
direncanakan dijelaskan pada dokumentasi, dan tidak semua endpoint pada dokumen
berarti sudah tersedia.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Backend | Node.js 20, Express 5 |
| Database | PostgreSQL 17 melalui driver `pg` |
| Autentikasi | bcrypt dan JSON Web Token |
| Development tooling | npm, nodemon, Docker Compose |

## Struktur Direktori

```text
stoduo-werehouse/
├── docs-stoduo-werehouse/   Dokumentasi kebutuhan dan rancangan sistem
├── stoduo-Backend/          REST API Express
├── stoduo-Frontend/         Aplikasi web Next.js
├── docker-compose.yml       Layanan PostgreSQL lokal
└── README.md
```

## Prasyarat

- Node.js 20.9 atau lebih baru
- npm
- Docker Desktop atau Docker Engine
- Git

## Instalasi

### 1. Clone repository

```powershell
git clone https://github.com/giaberlian19/Stoduo-werehouse.git
cd Stoduo-werehouse
```

### 2. Jalankan PostgreSQL

```powershell
docker compose up -d postgres
```

Layanan PostgreSQL tersedia pada port host `5433`.

| Pengaturan | Nilai |
|---|---|
| Host | `localhost` |
| Port | `5433` |
| Database | `stoduo_warehouse` |
| User | `postgres` |
| Password | Sesuai konfigurasi Docker Compose |

Untuk menghentikan database:

```powershell
docker compose down
```

Data PostgreSQL disimpan pada volume Docker `stoduo_data`.

### 3. Konfigurasi backend

Masuk ke folder backend:

```powershell
cd .\stoduo-Backend
npm install
```

Buat atau perbarui file `.env`:

```dotenv
PORT=5000

DB_HOST=localhost
DB_PORT=5433
DB_NAME=stoduo_warehouse
DB_USER=postgres
DB_PASSWORD=<password-database>

JWT_SECRET=<secret-jwt-yang-kuat>
```

Nilai `JWT_SECRET` sebaiknya berupa string acak yang tidak digunakan bersama
lingkungan lain.

Pastikan database dan tabel yang dibutuhkan sudah tersedia sebelum menggunakan
endpoint bisnis. Repository saat ini belum menyediakan skrip migrasi atau seed
database otomatis.

### 4. Jalankan backend

Development mode:

```powershell
npm run dev
```

Production mode:

```powershell
npm start
```

Backend berjalan pada `http://localhost:5000`.

### 5. Konfigurasi frontend

Buka terminal baru dari root repository:

```powershell
cd .\stoduo-Frontend
npm install
```

Buat atau perbarui `.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Karena browser Next.js membaca variabel ini, `NEXT_PUBLIC_API_URL` harus menunjuk
ke base URL API yang dapat dijangkau pengguna.

### 6. Jalankan frontend

```powershell
npm run dev
```

Buka `http://localhost:3000`.

## Route API yang Tersedia

Base URL lokal adalah `http://localhost:5000/api`.

| Area | Prefix |
|---|---|
| Status API | `GET /` dan `GET /api/health` |
| Autentikasi | `/api/auth` |
| Pengguna | `/api/users` |
| Role | `/api/roles` |
| Gudang | `/api/warehouses` |
| Produk | `/api/products` |
| Stok gudang | `/api/warehouse-stocks` |
| Transaksi stok | `/api/stock-transactions` |
| Audit transaksi | `/api/stock-transaction-audits` |

Endpoint yang dilindungi membutuhkan header:

```http
Authorization: Bearer <access_token>
```

Daftar endpoint dan contoh request terperinci tersedia pada
[dokumentasi API](./docs-stoduo-werehouse/ApiDocument.md).

## Perintah Pengembangan

Backend:

```powershell
cd .\stoduo-Backend
npm run dev
npm start
```

Frontend:

```powershell
cd .\stoduo-Frontend
npm run dev
npm run build
npm start
npm run lint
```

## Build Frontend Produksi

```powershell
cd .\stoduo-Frontend
npm run build
npm start
```

Backend dapat dijalankan dalam mode produksi dengan `npm start`.

## Dokumentasi

- [Ikhtisar proyek](./docs-stoduo-werehouse/project-overview.md)
- [Kebutuhan sistem](./docs-stoduo-werehouse/Requiments.md)
- [Panduan instalasi](./docs-stoduo-werehouse/installation-guide.md)
- [Arsitektur sistem](./docs-stoduo-werehouse/system-architecture.md)
- [Desain database](./docs-stoduo-werehouse/database-design.md)
- [Proses bisnis](./docs-stoduo-werehouse/business-process.md)
- [Dokumentasi API](./docs-stoduo-werehouse/ApiDocument.md)

## Status Pengembangan

Fitur utama backend dan frontend sedang dikembangkan. Sebelum digunakan sebagai
aplikasi produksi, repository perlu dilengkapi dengan:

- Skrip migration dan seed database.
- Konfigurasi test dan pengujian otomatis.
- Penyelarasan seluruh prefix dan kontrak endpoint.
- Penyelesaian alur UI pada dashboard dan halaman gudang.
- Deployment configuration untuk frontend dan backend.

## Lisensi

Lisensi proyek belum ditentukan.
