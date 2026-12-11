# Desain Database Stoduo Warehouse

Dokumen ini menjelaskan bagaimana data pengguna, barang, gudang, saldo, dan
transaksi disimpan serta saling berhubungan. Database yang direncanakan adalah
PostgreSQL. Ini adalah rancangan; skema dan koneksi database belum diterapkan di
backend.

## 1. Gambaran Singkat

Desain ini menggunakan delapan tabel utama:

| Tabel | Fungsi |
|---|---|
| `users` | Menyimpan akun pengguna |
| `roles` | Menyimpan tiga jenis role |
| `user_roles` | Menghubungkan pengguna dengan satu atau beberapa role |
| `warehouses` | Menyimpan data dan kapasitas gudang |
| `products` | Menyimpan informasi umum barang |
| `warehouse_stocks` | Menyimpan saldo barang pada masing-masing gudang |
| `stock_transactions` | Mencatat stok masuk dan stok keluar |
| `stock_transaction_audits` | Menyimpan perubahan dan pembatalan transaksi |

Inti desain stok:

1. Satu barang dapat berada di beberapa gudang.
2. Saldo barang disimpan per kombinasi barang dan gudang.
3. Setiap perubahan setelah saldo awal dicatat sebagai transaksi masuk atau
   keluar.

## 2. Diagram Relasi

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned_to
    USERS ||--o{ STOCK_TRANSACTIONS : records
    USERS ||--o{ STOCK_TRANSACTION_AUDITS : changes
    WAREHOUSES ||--o{ WAREHOUSE_STOCKS : stores
    PRODUCTS ||--o{ WAREHOUSE_STOCKS : stocked_in
    WAREHOUSE_STOCKS ||--o{ STOCK_TRANSACTIONS : changes
    STOCK_TRANSACTIONS ||--o{ STOCK_TRANSACTION_AUDITS : audited_by

    USERS {
        bigint id PK
        varchar name
        varchar username UK
        text password_hash
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    ROLES {
        bigint id PK
        varchar name UK
        text description
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    USER_ROLES {
        bigint user_id PK, FK
        bigint role_id PK, FK
        timestamptz assigned_at
    }

    WAREHOUSES {
        bigint id PK
        varchar code UK
        varchar name
        numeric capacity
        varchar capacity_unit
        text location
        text description
        boolean is_active
    }

    PRODUCTS {
        bigint id PK
        varchar code UK
        varchar name
        varchar unit
        text description
        boolean is_active
    }

    WAREHOUSE_STOCKS {
        bigint id PK
        bigint warehouse_id FK
        bigint product_id FK
        numeric quantity
        numeric minimum_stock
        timestamptz created_at
        timestamptz updated_at
    }

    STOCK_TRANSACTIONS {
        bigint id PK
        bigint warehouse_stock_id FK
        bigint user_id FK
        bigint voided_by_user_id FK
        varchar transaction_type
        numeric quantity
        timestamptz transaction_date
        text note
        timestamptz voided_at
        timestamptz created_at
        timestamptz updated_at
    }

    STOCK_TRANSACTION_AUDITS {
        bigint id PK
        bigint stock_transaction_id FK
        bigint actor_user_id FK
        varchar action
        jsonb before_data
        jsonb after_data
        timestamptz created_at
    }
```

`PK` berarti primary key, `FK` berarti foreign key, dan `UK` berarti nilai unik.

## 3. Tabel dan Kolom

Tipe data di bawah menggunakan tipe PostgreSQL. Kolom `id` menggunakan bilangan
otomatis (`BIGSERIAL` atau identity). Kolom waktu disimpan dengan zona waktu.

### `users` — akun pengguna

| Kolom | Tipe | Wajib? | Keterangan |
|---|---|---:|---|
| `id` | `BIGINT` | Ya | Primary key |
| `name` | `VARCHAR(100)` | Ya | Nama pengguna |
| `username` | `VARCHAR(50)` | Ya | Nama login; harus unik |
| `password_hash` | `TEXT` | Ya | Hash kata sandi, bukan kata sandi asli |
| `is_active` | `BOOLEAN` | Ya | Status akun; default `true` |
| `created_at` | `TIMESTAMPTZ` | Ya | Waktu akun dibuat |
| `updated_at` | `TIMESTAMPTZ` | Ya | Waktu akun terakhir diubah |

Akun yang pernah mencatat transaksi dinonaktifkan, bukan dihapus, agar identitas
pencatat di riwayat tetap tersedia.

### `roles` — jenis akses

| Kolom | Tipe | Wajib? | Keterangan |
|---|---|---:|---|
| `id` | `BIGINT` | Ya | Primary key |
| `name` | `VARCHAR(50)` | Ya | Nama role; harus unik |
| `description` | `TEXT` | Tidak | Penjelasan singkat role |
| `is_active` | `BOOLEAN` | Ya | Status role; default `true` |
| `created_at` | `TIMESTAMPTZ` | Ya | Waktu role dibuat |
| `updated_at` | `TIMESTAMPTZ` | Ya | Waktu role terakhir diubah |

Versi awal menggunakan tiga role: `Admin`, `Staff`, dan `Review`. Hak aksesnya
diterapkan oleh backend sesuai matriks pada dokumen kebutuhan. Pengguna dengan
lebih dari satu role memperoleh gabungan hak akses role-role tersebut.

### `user_roles` — penetapan role kepada pengguna

| Kolom | Tipe | Wajib? | Keterangan |
|---|---|---:|---|
| `user_id` | `BIGINT` | Ya | FK ke `users.id` |
| `role_id` | `BIGINT` | Ya | FK ke `roles.id` |
| `assigned_at` | `TIMESTAMPTZ` | Ya | Waktu role diberikan |

Primary key gabungan adalah (`user_id`, `role_id`). Kombinasi yang sama tidak
boleh dicatat dua kali. Tabel penghubung ini memungkinkan satu pengguna memiliki
satu atau beberapa role dan satu role dimiliki banyak pengguna.

### `warehouses` — data gudang

| Kolom | Tipe | Wajib? | Keterangan |
|---|---|---:|---|
| `id` | `BIGINT` | Ya | Primary key |
| `code` | `VARCHAR(30)` | Ya | Kode gudang; harus unik |
| `name` | `VARCHAR(100)` | Ya | Nama gudang |
| `capacity` | `NUMERIC(14,3)` | Ya | Nilai kapasitas yang diinput admin |
| `capacity_unit` | `VARCHAR(30)` | Ya | Satuan kapasitas, misalnya `rak` atau `m3` |
| `location` | `TEXT` | Tidak | Lokasi gudang |
| `description` | `TEXT` | Tidak | Keterangan tambahan |
| `is_active` | `BOOLEAN` | Ya | Status gudang; default `true` |

Kapasitas disimpan dan ditampilkan sebagai informasi. Versi awal tidak menghitung
pemakaian kapasitas dan tidak menolak transaksi berdasarkan kapasitas.

### `products` — data barang

| Kolom | Tipe | Wajib? | Keterangan |
|---|---|---:|---|
| `id` | `BIGINT` | Ya | Primary key |
| `code` | `VARCHAR(50)` | Ya | Kode barang; harus unik |
| `name` | `VARCHAR(150)` | Ya | Nama barang |
| `unit` | `VARCHAR(30)` | Ya | Satuan barang, misalnya `pcs`, `box`, atau `kg` |
| `description` | `TEXT` | Tidak | Keterangan tambahan |
| `is_active` | `BOOLEAN` | Ya | Status barang; default `true` |

Informasi barang disimpan terpisah dari jumlah stoknya. Dengan demikian, barang
yang sama dapat memiliki saldo berbeda di setiap gudang.

### `warehouse_stocks` — saldo barang per gudang

| Kolom | Tipe | Wajib? | Keterangan |
|---|---|---:|---|
| `id` | `BIGINT` | Ya | Primary key |
| `warehouse_id` | `BIGINT` | Ya | FK ke `warehouses.id` |
| `product_id` | `BIGINT` | Ya | FK ke `products.id` |
| `quantity` | `NUMERIC(14,3)` | Ya | Saldo terkini; default `0` |
| `minimum_stock` | `NUMERIC(14,3)` | Tidak | Batas peringatan stok minimum |
| `created_at` | `TIMESTAMPTZ` | Ya | Waktu saldo barang dibuat |
| `updated_at` | `TIMESTAMPTZ` | Ya | Waktu saldo terakhir berubah |

Kombinasi (`warehouse_id`, `product_id`) harus unik. Stok awal diisi pada
`quantity`. Jika `minimum_stock` kosong, barang tersebut tidak menggunakan
peringatan stok minimum.

### `stock_transactions` — riwayat perubahan stok

| Kolom | Tipe | Wajib? | Keterangan |
|---|---|---:|---|
| `id` | `BIGINT` | Ya | Primary key |
| `warehouse_stock_id` | `BIGINT` | Ya | FK ke `warehouse_stocks.id` |
| `user_id` | `BIGINT` | Ya | FK ke `users.id`; pembuat transaksi |
| `transaction_type` | `VARCHAR(3)` | Ya | Hanya `IN` atau `OUT` |
| `quantity` | `NUMERIC(14,3)` | Ya | Jumlah perubahan, harus lebih dari `0` |
| `transaction_date` | `TIMESTAMPTZ` | Ya | Waktu transaksi barang |
| `note` | `TEXT` | Tidak | Keterangan transaksi |
| `voided_at` | `TIMESTAMPTZ` | Tidak | Waktu transaksi dibatalkan; `NULL` berarti aktif |
| `voided_by_user_id` | `BIGINT` | Tidak | FK ke `users.id`; Admin yang membatalkan |
| `created_at` | `TIMESTAMPTZ` | Ya | Waktu transaksi dibuat |
| `updated_at` | `TIMESTAMPTZ` | Ya | Waktu transaksi terakhir diubah |

Setiap transaksi mengarah ke satu saldo barang-gudang. Barang dan gudang dapat
ditemukan melalui relasi tersebut, sehingga transaksi tidak menyimpan ID barang
dan ID gudang secara terpisah. Transaksi yang dihapus oleh Admin tidak dihapus
fisik; transaksi ditandai batal agar riwayat dan jejak audit tetap tersedia.

### `stock_transaction_audits` — jejak perubahan transaksi

| Kolom | Tipe | Wajib? | Keterangan |
|---|---|---:|---|
| `id` | `BIGINT` | Ya | Primary key |
| `stock_transaction_id` | `BIGINT` | Ya | FK ke `stock_transactions.id` |
| `actor_user_id` | `BIGINT` | Ya | FK ke `users.id`; pengguna yang melakukan perubahan |
| `action` | `VARCHAR(10)` | Ya | `CREATE`, `UPDATE`, atau `VOID` |
| `before_data` | `JSONB` | Tidak | Nilai sebelum perubahan; kosong untuk `CREATE` |
| `after_data` | `JSONB` | Tidak | Nilai setelah perubahan; kosong saat `VOID` |
| `created_at` | `TIMESTAMPTZ` | Ya | Waktu aksi dicatat |

Setiap pembuatan, perubahan, atau pembatalan transaksi menghasilkan satu baris
audit yang menyimpan data sebelum dan/atau sesudah aksi.

## 4. Hubungan Antar Tabel

- `users` ke `roles` adalah banyak-ke-banyak melalui `user_roles`.
- `warehouses` ke `products` adalah banyak-ke-banyak melalui `warehouse_stocks`.
- Satu baris `warehouse_stocks` dapat memiliki banyak
  `stock_transactions`.
- Satu pengguna dapat mencatat banyak `stock_transactions`.
- Satu transaksi stok dapat memiliki banyak catatan audit.
- Satu pengguna dapat melakukan banyak perubahan yang tercatat di tabel audit.

## 5. Aturan Penting

1. Kode barang, kode gudang, username, dan nama role harus unik.
2. Saldo stok, batas minimum, dan kapasitas tidak boleh negatif.
3. Jumlah transaksi harus lebih besar dari nol.
4. Stok keluar tidak boleh melebihi saldo pada gudang yang dipilih.
5. Barang atau gudang tanpa referensi dapat dihapus. Penghapusan barang yang
   masih memiliki saldo atau riwayat ditolak agar relasi dan data historis tetap utuh.
6. Saldo awal disimpan di `warehouse_stocks.quantity` dan tidak menjadi
   transaksi masuk tersendiri pada versi awal.
7. Kapasitas gudang tidak digunakan untuk menghitung pemakaian atau membatasi
   transaksi.
8. Perubahan dan penghapusan transaksi hanya dapat dilakukan Admin dan selalu
   dicatat di `stock_transaction_audits`. Penghapusan berarti pembatalan logis.

## 6. Cara Menyimpan Transaksi Stok

Untuk stok masuk:

```text
saldo baru = saldo saat ini + jumlah masuk
```

Untuk stok keluar:

```text
saldo baru = saldo saat ini - jumlah keluar
```

Pembuatan, perubahan, atau pembatalan transaksi dan pembaruan saldo harus
dilakukan dalam satu transaksi database:

1. Mulai transaksi database.
2. Kunci atau periksa baris saldo barang-gudang yang dipilih.
3. Pastikan saldo cukup untuk transaksi keluar.
4. Untuk transaksi baru, catat transaksi. Untuk perubahan/pembatalan, balik
   dampak transaksi lama terlebih dahulu.
5. Validasi saldo akhir tidak negatif, lalu terapkan dampak transaksi baru jika
   transaksi tidak dibatalkan.
6. Tambahkan catatan audit dan perbarui saldo.
7. Commit. Jika salah satu langkah gagal, rollback seluruh perubahan.

Cara ini mencegah riwayat tersimpan tanpa perubahan saldo, atau saldo berubah
tanpa riwayat.

## 7. Data Grafik

Grafik tidak memerlukan tabel khusus. Data diambil dari transaksi yang belum
dibatalkan, lalu dikelompokkan berdasarkan tanggal, gudang, barang, dan jenis
transaksi. Jumlah barang dengan satuan berbeda tidak dijumlahkan menjadi satu
angka. Riwayat dan audit tetap dapat menampilkan transaksi yang dibatalkan.

## 8. Catatan Implementasi

- Gunakan `NUMERIC(14,3)` untuk kapasitas dan jumlah agar nilai pecahan dapat
  disimpan.
- Tambahkan index pada `stock_transactions(warehouse_stock_id, transaction_date)`
  untuk membantu pencarian riwayat.
- Foreign key menjaga agar saldo tidak menunjuk ke barang atau gudang yang tidak
  ada.
- Untuk menjaga riwayat, hindari penghapusan permanen terhadap pengguna, role,
  barang, gudang, dan transaksi yang sudah digunakan.
- Tabel `permissions` belum diperlukan selama aturan akses role sederhana dan
  ditentukan aplikasi. Tambahkan model izin terpisah hanya jika izin perlu
  dikelola secara dinamis.