# Proses Bisnis Stoduo Warehouse

## Aktor

- **Pengguna:** masuk ke aplikasi dan menggunakan fitur sesuai role yang dimiliki.
- **Admin:** mengelola akun/role, data barang, serta data gudang sesuai hak akses.

Nama role dan pembagian hak akses yang spesifik akan ditentukan saat aturan akses
aplikasi dirancang. Satu pengguna dapat memiliki satu atau beberapa role.

## Alur Utama

```mermaid
flowchart TD
    Start([Mulai]) --> Login[Pengguna masuk]
    Login --> Valid{Akun valid dan aktif?}
    Valid -- Tidak --> LoginError[Tampilkan pesan gagal masuk]
    LoginError --> Login
    Valid -- Ya --> Access{Role memiliki akses?}
    Access -- Tidak --> Denied[Tampilkan akses ditolak]
    Access -- Ya --> Dashboard[Dashboard dan daftar gudang]
    Dashboard --> Choice{Pilih aktivitas}
    Choice -->|Kelola barang| Product[Tambah atau ubah data barang]
    Choice -->|Kelola gudang| Warehouse[Tambah atau ubah data gudang]
    Choice -->|Stok masuk| Inbound[Catat stok masuk]
    Choice -->|Stok keluar| Outbound[Catat stok keluar]
    Choice -->|Pantau stok| Monitor[Lihat ringkasan, grafik, dan riwayat]
    Product --> Dashboard
    Warehouse --> Dashboard
    Inbound --> Dashboard
    Outbound --> Dashboard
    Monitor --> Dashboard
```

## Pengelolaan Barang dan Gudang

1. Pengguna yang memiliki akses mencatat barang dengan kode unik, nama, satuan,
   dan keterangan opsional.
2. Admin membuat satu atau lebih gudang dengan kode, nama, dan kapasitas beserta
   satuan yang diinput admin.
3. Kapasitas disimpan dan ditampilkan sebagai informasi. Sistem versi awal tidak
   menghitung pemakaian kapasitas dan tidak menolak transaksi berdasarkan nilai
   kapasitas.
4. Barang dapat dimasukkan ke saldo gudang tertentu. Saldo awal dan batas minimum
   stok dicatat untuk setiap pasangan barang-gudang.
5. Gudang atau barang yang sudah memiliki riwayat dinonaktifkan, bukan dihapus
   permanen.

## Pencatatan Stok Masuk dan Keluar

1. Pengguna memilih gudang, barang, jenis transaksi, jumlah, tanggal, dan
   keterangan opsional.
2. Sistem memvalidasi bahwa gudang dan barang aktif serta jumlah lebih dari nol.
3. Untuk stok keluar, sistem memeriksa saldo barang pada gudang yang dipilih.
   Transaksi ditolak jika jumlahnya melebihi saldo.
4. Jika valid, sistem menyimpan transaksi dan memperbarui saldo terkait secara
   atomik: keduanya berhasil atau keduanya dibatalkan.
5. Transaksi yang tersimpan muncul di riwayat dan menjadi sumber grafik
   pergerakan stok.
6. Transaksi versi awal tidak diedit atau dihapus. Kesalahan dicatat koreksinya
   melalui transaksi baru.

## Pemantauan

- Dashboard dapat menampilkan ringkasan semua gudang atau gudang yang dipilih.
- Stok minimum dievaluasi pada setiap barang di masing-masing gudang.
- Grafik menampilkan jumlah masuk dan keluar menurut periode, gudang, dan barang.
- Jumlah barang dengan satuan berbeda tidak dijumlahkan menjadi satu angka.
- Pengguna dapat memfilter riwayat berdasarkan gudang, barang, jenis, dan tanggal.

## Kondisi Gagal yang Ditangani

- Akun tidak valid, nonaktif, atau tidak mempunyai role yang sesuai.
- Kode barang, kode gudang, atau nama role sudah digunakan.
- Gudang/barang tidak ditemukan atau sudah dinonaktifkan.
- Jumlah transaksi nol atau negatif.
- Saldo tidak cukup untuk transaksi keluar.
- Penyimpanan transaksi atau saldo gagal; tidak boleh terjadi pembaruan setengah
  berhasil.