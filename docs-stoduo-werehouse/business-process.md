# Proses Bisnis Stoduo Warehouse

## Aktor dan Hak Akses

- **Admin:** mengelola akun dan penetapan role, barang, gudang, saldo awal, batas
  stok minimum, dan transaksi stok masuk/keluar. Admin dapat mengubah atau
  membatalkan transaksi; seluruh perubahan harus meninggalkan jejak audit.
- **Staff:** hanya dapat melihat, menambah, mengubah, dan menghapus data barang.
  Staff tidak mengelola gudang atau saldo/transaksi stok.
- **Review:** hanya dapat melihat barang, gudang, saldo, transaksi, dashboard,
  grafik, serta jejak audit. Review tidak dapat mengubah data.

Satu akun dapat memiliki satu atau beberapa role. Jika beberapa role diberikan,
hak akses akun merupakan gabungan hak akses role-role tersebut.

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

1. Admin atau Staff mencatat barang dengan kode unik, nama, satuan, dan keterangan
   opsional. Review hanya melihat data barang.
2. Admin membuat, mengubah, atau menghapus gudang dengan kode, nama, dan kapasitas
   beserta satuan yang diinput admin. Review hanya melihat data gudang.
3. Gudang tanpa saldo atau riwayat dapat dihapus. Gudang yang telah digunakan
   dinonaktifkan agar riwayat tetap utuh.
4. Kapasitas disimpan dan ditampilkan sebagai informasi. Sistem versi awal tidak
   menghitung pemakaian kapasitas dan tidak menolak transaksi berdasarkan nilai
   kapasitas.
5. Admin memasukkan barang ke saldo gudang tertentu dan menetapkan saldo awal
   serta batas minimum untuk setiap pasangan barang-gudang.
6. Barang hanya dapat dihapus jika belum memiliki saldo atau riwayat. Penghapusan
   barang yang masih direferensikan ditolak agar data historis tetap utuh.

## Pencatatan Stok Masuk dan Keluar

1. Admin memilih gudang, barang, jenis transaksi, jumlah, tanggal, dan
   keterangan opsional.
2. Sistem memvalidasi bahwa gudang dan barang aktif serta jumlah lebih dari nol.
3. Untuk stok keluar, sistem memeriksa saldo barang pada gudang yang dipilih.
   Transaksi ditolak jika jumlahnya melebihi saldo.
4. Jika valid, sistem menyimpan transaksi dan memperbarui saldo terkait secara
   atomik: keduanya berhasil atau keduanya dibatalkan.
5. Jika Admin mengubah transaksi, sistem membalik dampak transaksi lama, lalu
   menerapkan nilai baru ke saldo terkait dalam satu transaksi database.
6. Jika Admin menghapus transaksi, sistem membatalkannya secara logis, membalik
   dampaknya pada saldo, dan menyimpan alasan/perubahan di jejak audit.
7. Perubahan atau pembatalan ditolak jika saldo akhir akan menjadi negatif.
   Transaksi dan saldo tidak boleh mengalami perubahan setengah berhasil.
8. Riwayat yang tersimpan menjadi sumber grafik. Transaksi yang dibatalkan tetap
   dapat dilihat pada riwayat dan jejak audit, tetapi tidak dihitung pada grafik.

## Pemantauan

- Admin dan Review dapat melihat ringkasan semua gudang atau gudang yang dipilih.
- Staff hanya dapat melihat dan mengelola data barang, tanpa akses ke dashboard,
  saldo gudang, atau riwayat transaksi.
- Stok minimum dievaluasi pada setiap barang di masing-masing gudang.
- Grafik menampilkan jumlah masuk dan keluar menurut periode, gudang, dan barang.
- Jumlah barang dengan satuan berbeda tidak dijumlahkan menjadi satu angka.
- Admin dan Review dapat memfilter riwayat berdasarkan gudang, barang, jenis,
  dan tanggal.

## Kondisi Gagal yang Ditangani

- Akun tidak valid, nonaktif, atau tidak mempunyai role yang sesuai.
- Pengguna mencoba mengakses tindakan di luar hak akses role-nya.
- Kode barang, kode gudang, atau nama role sudah digunakan.
- Gudang/barang tidak ditemukan atau sudah dinonaktifkan.
- Jumlah transaksi nol atau negatif.
- Saldo tidak cukup untuk transaksi keluar.
- Perubahan/pembatalan transaksi akan membuat saldo menjadi negatif.
- Penyimpanan transaksi atau saldo gagal; tidak boleh terjadi pembaruan setengah
  berhasil.