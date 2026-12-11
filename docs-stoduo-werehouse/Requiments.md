# Kebutuhan Website Stoduo Warehouse

## 1. Gambaran Umum

Stoduo Warehouse adalah website sederhana untuk membantu petugas gudang mencatat
barang, mengelola beberapa gudang, dan memantau jumlah stok. Sistem berfokus pada
pencatatan stok masuk dan stok keluar secara manual, bukan pada proses penjualan
atau pengelolaan bisnis stokis secara menyeluruh.

## 2. Tujuan

- Menyimpan daftar barang dalam satu tempat.
- Mengetahui jumlah stok barang di setiap gudang.
- Mencatat setiap penambahan dan pengeluaran stok.
- Memudahkan petugas melihat riwayat, grafik pergerakan stok, dan barang yang
  hampir habis.
- Menyimpan kapasitas yang ditentukan admin untuk setiap gudang.

## 3. Pengguna

### Role dan Hak Akses

Versi awal menggunakan tiga role berikut:

| Fitur | Admin | Staff | Review |
|---|---|---|---|
| Barang | Lihat, tambah, ubah, hapus | Lihat, tambah, ubah, hapus | Lihat saja |
| Gudang | Lihat, tambah, ubah, hapus/nonaktifkan | Tidak dapat mengakses | Lihat saja |
| Saldo awal dan batas minimum | Kelola | Tidak dapat mengakses | Lihat saja |
| Stok masuk dan pengiriman/stok keluar | Lihat, tambah, ubah, hapus/batalkan | Tidak dapat mengakses | Lihat saja |
| Dashboard, grafik, dan riwayat | Lihat | Tidak dapat mengakses | Lihat saja |
| Akun dan penetapan role | Kelola akun dan role | Tidak dapat mengakses | Tidak dapat mengakses |

Setiap akun dapat memiliki satu atau beberapa role. Jika akun memiliki lebih dari
satu role, akses gabungannya mengikuti hak akses role-role tersebut. Role `Review`
tidak dapat mengubah data.

## 4. Ruang Lingkup Fitur

### 4.1 Masuk ke Sistem

- Pengguna masuk menggunakan akun yang telah disediakan.
- Halaman dan data pengelolaan gudang hanya dapat diakses setelah pengguna masuk
  dan memiliki role yang sesuai.
- Sistem memeriksa hak akses di backend, bukan hanya menyembunyikan tombol pada
  antarmuka.

### 4.2 Data Barang

- Pengguna dapat menambahkan barang dengan informasi:
  - kode barang yang unik;
  - nama barang;
  - satuan, misalnya pcs, box, atau kg;
  - keterangan (opsional).
- Admin dan Staff dapat melihat, mencari, menambahkan, mengubah, dan menghapus
  data barang.
- Review hanya dapat melihat data barang.
- Barang hanya dapat dihapus jika belum memiliki saldo atau riwayat. Penghapusan
  barang yang masih direferensikan ditolak agar riwayat tetap utuh.

### 4.3 Data Gudang

- Admin dapat menambahkan lebih dari satu gudang, melihat daftar gudang,
  mengubah informasi, dan menghapus gudang.
- Review dapat melihat data gudang. Staff tidak dapat mengakses pengelolaan gudang.
- Informasi gudang mencakup nama, kode unik, kapasitas yang diinput admin, dan
  satuan kapasitas. Lokasi atau keterangan dapat diisi secara opsional.
- Kapasitas disimpan dan ditampilkan sebagai informasi untuk setiap gudang.
  Aturan perhitungan pemakaian kapasitas atau penolakan transaksi berdasarkan
  kapasitas belum termasuk versi awal.
- Gudang yang belum memiliki saldo atau riwayat dapat dihapus. Gudang yang sudah
  memiliki saldo atau riwayat dinonaktifkan agar data historis tetap tersimpan.

### 4.4 Stok Masuk dan Keluar

- Admin memilih gudang dan barang saat mencatat stok masuk atau pengiriman/stok
  keluar. Staff tidak dapat membuat atau mengubah transaksi stok.
- Setiap catatan menyimpan jenis transaksi, barang, jumlah, tanggal, dan
  keterangan (opsional), serta gudang terkait.
- Stok barang dicatat secara terpisah untuk setiap gudang. Barang yang sama dapat
  tersedia di lebih dari satu gudang.
- Sistem memperbarui stok barang pada gudang yang dipilih setelah transaksi
  berhasil dicatat.
- Jumlah transaksi harus lebih dari nol.
- Stok keluar tidak boleh melebihi stok barang yang tersedia di gudang terpilih.
- Stok tidak boleh menjadi negatif.
- Admin dapat menentukan stok awal per barang dan per gudang; stok awal dicatat
  sebagai saldo awal.
- Batas minimum stok (opsional) dicatat per barang pada setiap gudang.
- Admin dapat mengubah atau menghapus transaksi yang sudah tersimpan. Perubahan
  saldo dan riwayat audit harus disimpan secara konsisten; penghapusan transaksi
  dilakukan dengan pembatalan tercatat, bukan menghapus jejaknya. Jika
  pembatalan membuat saldo negatif, sistem menolaknya.

### 4.5 Ringkasan, Grafik, dan Riwayat

- Admin dan Review dapat membuka ringkasan yang menampilkan jumlah gudang aktif,
  jumlah jenis barang, ringkasan stok per barang, dan jumlah barang yang berada
  pada atau di bawah batas minimum.
- Staff tidak dapat membuka dashboard, grafik, atau riwayat transaksi.
- Admin dan Review dapat melihat ringkasan seluruh gudang atau memilih satu gudang.
- Admin dan Review dapat melihat grafik jumlah stok masuk dan keluar berdasarkan
  transaksi dan periode waktu.
- Grafik dapat difilter berdasarkan gudang dan periode waktu. Jumlah barang
  ditampilkan per barang agar satuan yang berbeda tidak dijumlahkan menjadi satu.
- Admin dan Review dapat melihat daftar barang beserta stok terkini pada gudang
  yang dipilih.
- Admin dan Review dapat melihat riwayat stok masuk dan keluar, diurutkan dari
  yang terbaru, serta memfilter riwayat berdasarkan gudang dan jenis transaksi.
- Pengguna yang memiliki akses dapat mencari barang berdasarkan kode atau nama.

### 4.6 Peringatan Stok Minimum

- Jika batas minimum diisi untuk barang pada suatu gudang, sistem menandai barang
  ketika stok di gudang tersebut sama dengan atau kurang dari batas tersebut.
- Peringatan cukup ditampilkan pada ringkasan dan daftar barang; notifikasi
  otomatis tidak diperlukan.

## 5. Kebutuhan Nonfungsional

- Website dapat digunakan melalui browser desktop maupun ponsel.
- Antarmuka menggunakan bahasa Indonesia dan mudah dipahami petugas gudang.
- Perubahan stok dan riwayat transaksi harus tersimpan secara konsisten.
- Sistem menampilkan pesan yang jelas jika input tidak valid atau transaksi
  gagal disimpan.
- Akses pengelolaan data harus memerlukan autentikasi dan mengikuti role pengguna.
- Perubahan atau pembatalan transaksi harus tercatat beserta pengguna dan waktu
  perubahannya.

## 6. Di Luar Ruang Lingkup Versi Awal

Fitur berikut tidak diperlukan untuk versi sederhana ini:

- pemindahan stok antar gudang dengan satu transaksi transfer otomatis;
- pengelolaan cabang, zona, rak, atau lokasi bertingkat di dalam gudang;
- transaksi penjualan, kasir, dan pengelolaan pelanggan;
- pemesanan atau pembelian barang dan pengelolaan pemasok;
- barcode, pemindaian, dan pencetakan label;
- pelacakan nomor lot, tanggal kedaluwarsa, atau nomor seri;
- akuntansi, laporan keuangan, dan perhitungan harga pokok;
- persetujuan berjenjang, pengaturan izin per tindakan yang dapat dikonfigurasi,
  dan otomatisasi pengadaan.

## 7. Kriteria Penerimaan

- Petugas dapat masuk dan membuka halaman pengelolaan gudang.
- Petugas dapat menambahkan barang dan melihat stoknya pada daftar barang.
- Admin dapat menambahkan dua atau lebih gudang dan mengisi kapasitas masing-masing.
- Admin dapat mengelola transaksi stok masuk dan keluar; perubahan transaksi
  memperbarui saldo dan meninggalkan jejak audit.
- Staff hanya dapat melakukan CRUD pada data barang, sedangkan Review hanya dapat
  melihat data.
- Stok barang yang sama pada gudang berbeda tercatat dan ditampilkan secara
  terpisah.
- Pencatatan stok masuk menambah stok barang sesuai jumlah transaksi.
- Pencatatan stok keluar mengurangi stok pada gudang terpilih sesuai jumlah
  transaksi.
- Sistem menolak jumlah nol/negatif dan stok keluar yang melebihi stok di gudang
  terpilih.
- Riwayat transaksi menampilkan perubahan stok yang telah dicatat.
- Grafik menunjukkan stok masuk dan keluar, serta dapat difilter berdasarkan
  gudang dan periode waktu.
- Barang dengan stok pada atau di bawah batas minimum mudah dikenali.
