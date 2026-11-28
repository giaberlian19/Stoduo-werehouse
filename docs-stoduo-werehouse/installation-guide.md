# Panduan Instalasi Stoduo Warehouse

Panduan ini menjelaskan cara menjalankan frontend dan backend pada lingkungan
pengembangan lokal.

## Prasyarat

- Node.js versi 20.9 atau lebih baru.
- npm.
- Git, jika proyek akan diambil dari repository.

PostgreSQL direncanakan untuk penyimpanan data aplikasi. Namun, koneksi database
dan migrasi belum tersedia pada backend saat ini, sehingga PostgreSQL belum
diperlukan untuk menjalankan starter frontend dan endpoint dasar backend.

## Mendapatkan Source Code

Jika repository belum tersedia di komputer:

```powershell
git clone <url-repository>
cd stoduo-werehouse
```

Jika source code sudah tersedia, buka PowerShell pada folder root repository.

## Menjalankan Backend

Buka terminal PowerShell pertama:

```powershell
cd .\stoduo-Backend
npm install
npm run dev
```

Backend berjalan secara default di `http://localhost:5000`. Untuk memeriksa
endpoint dasar, buka `http://localhost:5000/`. Backend akan mengembalikan pesan
bahwa API berjalan.

Environment variable `PORT` dapat digunakan untuk mengganti port. Jika tidak
diatur, backend menggunakan port `5000`. Koneksi database belum dikonfigurasi;
jangan menambahkan variabel koneksi yang belum digunakan oleh aplikasi.

## Menjalankan Frontend

Buka terminal PowerShell kedua dari folder root repository:

```powershell
cd .\stoduo-Frontend
npm install
npm run dev
```

Buka `http://localhost:3000` di browser. Frontend saat ini masih berupa halaman
starter Next.js dan belum terhubung ke seluruh endpoint API yang direncanakan.

## Menjalankan Mode Produksi Lokal

Untuk memeriksa build frontend:

```powershell
cd .\stoduo-Frontend
npm run build
npm start
```

Untuk menjalankan backend tanpa nodemon:

```powershell
cd .\stoduo-Backend
npm start
```

## Menghentikan Server

Pilih terminal server yang berjalan, lalu tekan `Ctrl+C`.

## Pemecahan Masalah

- **Port sudah digunakan:** hentikan proses yang memakai port `3000` atau `5000`,
  atau atur `PORT` untuk backend.
- **Perintah `npm` tidak ditemukan:** pastikan Node.js dan npm sudah terpasang,
  lalu buka terminal baru.
- **Dependency gagal dipasang:** periksa koneksi jaringan dan versi Node.js,
  kemudian jalankan kembali `npm install` di folder aplikasi yang bersangkutan.
- **Fitur database belum berjalan:** ini kondisi yang diharapkan saat ini.
  Backend belum memiliki konfigurasi koneksi dan migrasi database.

## Catatan Status

Perintah di atas menjalankan aplikasi yang tersedia saat ini. Endpoint bisnis,
autentikasi, akses role, penyimpanan PostgreSQL, dan tampilan warehouse masih
merupakan bagian dari rancangan dan perlu diimplementasikan.