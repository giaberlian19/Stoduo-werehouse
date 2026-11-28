# ERD Stoduo Warehouse

## Diagram

```mermaid
erDiagram
    USERS ||--o{ STOCK_TRANSACTIONS : records
    USERS ||--o{ USER_ROLES : assigned
    ROLES ||--o{ USER_ROLES : grants
    WAREHOUSES ||--o{ WAREHOUSE_STOCKS : contains
    PRODUCTS ||--o{ WAREHOUSE_STOCKS : stocked_as
    WAREHOUSE_STOCKS ||--o{ STOCK_TRANSACTIONS : has_movements

    USERS {
        bigint id PK
        varchar name
        varchar username UK
        varchar password_hash
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    ROLES {
        bigint id PK
        varchar name UK
        text description
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    USER_ROLES {
        bigint user_id PK, FK
        bigint role_id PK, FK
        timestamp assigned_at
    }

    WAREHOUSES {
        bigint id PK
        varchar code UK
        varchar name
        numeric capacity
        varchar capacity_unit
        varchar location
        text description
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    PRODUCTS {
        bigint id PK
        varchar code UK
        varchar name
        varchar unit
        text description
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    WAREHOUSE_STOCKS {
        bigint id PK
        bigint warehouse_id FK
        bigint product_id FK
        numeric quantity
        numeric minimum_stock
        timestamp created_at
        timestamp updated_at
    }

    STOCK_TRANSACTIONS {
        bigint id PK
        bigint warehouse_stock_id FK
        bigint user_id FK
        varchar transaction_type
        numeric quantity
        timestamp transaction_date
        text note
        timestamp created_at
    }
```

## Entitas dan Aturan Data

### `USERS`

Akun pengguna untuk autentikasi dan pencatatan petugas yang membuat transaksi.

- `username` harus unik.
- `password_hash` menyimpan kata sandi dalam bentuk hash, bukan teks biasa.
- Pengguna dapat ditetapkan ke satu atau beberapa role melalui `USER_ROLES`.
- Akun dapat dinonaktifkan tanpa menghapus riwayat transaksinya.

### `ROLES` dan `USER_ROLES`

`ROLES` menyimpan jenis role yang tersedia, sedangkan `USER_ROLES` menghubungkan
akun pengguna dengan role yang dimilikinya.

- Nama role harus unik.
- Kombinasi `user_id` dan `role_id` harus unik.
- Role digunakan untuk menentukan akses pengguna. Daftar role dan rincian hak
  aksesnya ditetapkan saat aturan akses aplikasi dirancang.
- Role yang telah digunakan dinonaktifkan, bukan dihapus permanen.

### `WAREHOUSES`

Menyimpan data setiap gudang yang dikelola.

- `code` harus unik.
- `capacity` dan `capacity_unit` diisi oleh admin dan hanya disimpan serta
  ditampilkan; kapasitas tidak dihitung dari stok dan tidak membatasi transaksi.
- `location` dan `description` bersifat opsional.
- Gudang yang telah memiliki riwayat dinonaktifkan, bukan dihapus permanen.

### `PRODUCTS`

Menyimpan informasi umum barang. Stok barang tidak disimpan di entitas ini karena
jumlahnya dapat berbeda pada setiap gudang.

- `code` harus unik.
- `unit` menyatakan satuan barang, misalnya pcs, box, atau kg.
- Barang yang memiliki riwayat dinonaktifkan, bukan dihapus permanen.

### `WAREHOUSE_STOCKS`

Menghubungkan barang dengan gudang dan menyimpan saldo barang di gudang tersebut.
Satu baris mewakili saldo satu barang pada satu gudang.

- Kombinasi `warehouse_id` dan `product_id` harus unik.
- `quantity` adalah saldo terkini, termasuk stok awal yang ditetapkan admin.
- `minimum_stock` adalah batas minimum opsional untuk barang di gudang tersebut.
- `quantity` dan `minimum_stock` tidak boleh bernilai negatif.

### `STOCK_TRANSACTIONS`

Mencatat perubahan saldo stok masuk dan keluar. Data transaksi menjadi sumber
riwayat dan grafik pergerakan stok.

- `warehouse_stock_id` menentukan barang sekaligus gudang yang terdampak.
- `user_id` mencatat pengguna yang membuat transaksi.
- `transaction_type` hanya berisi `IN` atau `OUT`.
- `quantity` harus lebih besar dari nol.
- Transaksi keluar tidak boleh melebihi saldo pada `WAREHOUSE_STOCKS` terkait.
- Grafik dibuat dengan mengelompokkan jumlah transaksi masuk dan keluar
  berdasarkan tanggal, gudang, dan barang; tabel grafik terpisah tidak diperlukan.

## Relasi

- Satu gudang memiliki banyak saldo barang (`WAREHOUSES` 1:N
  `WAREHOUSE_STOCKS`).
- Satu barang dapat tersimpan di banyak gudang
  (`PRODUCTS` 1:N `WAREHOUSE_STOCKS`).
- Satu saldo barang-gudang dapat memiliki banyak transaksi
  (`WAREHOUSE_STOCKS` 1:N `STOCK_TRANSACTIONS`).
- Satu pengguna dapat mencatat banyak transaksi
  (`USERS` 1:N `STOCK_TRANSACTIONS`).
- Pengguna dan role memiliki relasi banyak-ke-banyak melalui `USER_ROLES`
  (`USERS` 1:N `USER_ROLES`, `ROLES` 1:N `USER_ROLES`).

## Catatan Implementasi

- Gunakan tipe numerik untuk kapasitas dan jumlah agar satuan seperti kg dapat
  menyimpan nilai pecahan.
- Simpan transaksi dan perubahan saldo dalam satu operasi database transaksional
  agar riwayat dan jumlah stok tetap konsisten.
- Stok awal dicatat pada `WAREHOUSE_STOCKS.quantity`; pada versi awal, stok awal
  tidak menjadi transaksi masuk tersendiri.