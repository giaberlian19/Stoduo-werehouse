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

### Pengguna dengan Role

Website mendukung beberapa role. Setiap akun dapat memiliki satu atau beberapa
role, dan akses ke fitur ditentukan berdasarkan role yang dimiliki. Nama role
beserta rincian hak aksesnya akan ditetapkan saat aturan akses aplikasi dirancang.

## 4. Ruang Lingkup Fitur

### 4.1 Masuk ke Sistem

- Pengguna masuk menggunakan akun yang telah disediakan.
- Halaman dan data pengelolaan gudang hanya dapat diakses setelah pengguna masuk
  dan memiliki role yang sesuai.

### 4.2 Data Barang

- Pengguna dapat menambahkan barang dengan informasi:
  - kode barang yang unik;
  - nama barang;
  - satuan, misalnya pcs, box, atau kg;
  - keterangan (opsional).
- Pengguna dapat melihat, mencari, mengubah, dan menghapus data barang.
- Barang yang sudah memiliki riwayat transaksi sebaiknya tidak dihapus permanen;
  data barang dapat dinonaktifkan agar riwayat tetap utuh.

### 4.3 Data Gudang

- Admin dapat menambahkan lebih dari satu gudang, melihat daftar gudang, dan
  mengubah informasi gudang.
- Informasi gudang mencakup nama, kode unik, kapasitas yang diinput admin, dan
  satuan kapasitas. Lokasi atau keterangan dapat diisi secara opsional.
- Kapasitas disimpan dan ditampilkan sebagai informasi untuk setiap gudang.
  Aturan perhitungan pemakaian kapasitas atau penolakan transaksi berdasarkan
  kapasitas belum termasuk versi awal.
- Gudang yang memiliki riwayat stok tidak dihapus permanen; admin dapat
  menonaktifkannya agar riwayat tetap tersimpan.

### 4.4 Stok Masuk dan Keluar

- Pengguna memilih gudang dan barang saat mencatat stok masuk atau stok keluar.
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

### 4.5 Ringkasan, Grafik, dan Riwayat

- Halaman utama menampilkan jumlah gudang aktif, jumlah jenis barang, ringkasan
  stok per barang, dan jumlah barang yang berada pada atau di bawah batas minimum.
- Pengguna dapat melihat ringkasan seluruh gudang atau memilih satu gudang.
- Pengguna dapat melihat grafik jumlah stok masuk dan keluar berdasarkan
  transaksi dan periode waktu.
- Grafik dapat difilter berdasarkan gudang dan periode waktu. Jumlah barang
  ditampilkan per barang agar satuan yang berbeda tidak dijumlahkan menjadi satu.
- Pengguna dapat melihat daftar barang beserta stok terkini pada gudang yang
  dipilih.
- Pengguna dapat melihat riwayat stok masuk dan keluar, diurutkan dari yang
  terbaru, serta memfilter riwayat berdasarkan gudang dan jenis transaksi.
- Pengguna dapat mencari barang berdasarkan kode atau nama.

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

## 6. Di Luar Ruang Lingkup Versi Awal

Fitur berikut tidak diperlukan untuk versi sederhana ini:

- pemindahan stok antar gudang dengan satu transaksi transfer otomatis;
- pengelolaan cabang, zona, rak, atau lokasi bertingkat di dalam gudang;
- transaksi penjualan, kasir, dan pengelolaan pelanggan;
- pemesanan atau pembelian barang dan pengelolaan pemasok;
- barcode, pemindaian, dan pencetakan label;
- pelacakan nomor lot, tanggal kedaluwarsa, atau nomor seri;
- akuntansi, laporan keuangan, dan perhitungan harga pokok;
- persetujuan berjenjang, pembagian hak akses, dan otomatisasi pengadaan.

## 7. Kriteria Penerimaan

- Petugas dapat masuk dan membuka halaman pengelolaan gudang.
- Petugas dapat menambahkan barang dan melihat stoknya pada daftar barang.
- Admin dapat menambahkan dua atau lebih gudang dan mengisi kapasitas masing-masing.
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
