# Dokumentasi API Stoduo Warehouse

## Status

Dokumen ini adalah rancangan kontrak API berdasarkan kebutuhan website dan ERD.
Backend saat ini baru menyediakan endpoint pemeriksaan dasar `GET /`; endpoint
lain di bawah ini belum dianggap sudah diimplementasikan.

## Konvensi

- Base URL lokal: `http://localhost:5000`
- Prefix endpoint aplikasi: `/api/v1`
- Format request dan response: JSON dengan `Content-Type: application/json`.
- Endpoint selain login memerlukan header:

  ```http
  Authorization: Bearer <access_token>
  ```

- Hak akses endpoint mengikuti matriks role pada bagian berikutnya. Backend wajib
  memeriksa role pada setiap request, bukan hanya menyembunyikan tombol di UI.
- Tanggal dan waktu dikirim menggunakan format ISO 8601.
- Daftar data menggunakan pagination dengan parameter `page` (mulai dari 1) dan
  `limit` (default 20, maksimum 100).

## Role dan Hak Akses

Versi awal menggunakan tiga role: `Admin`, `Staff`, dan `Review`. Satu pengguna
dapat memiliki satu atau beberapa role; hak aksesnya merupakan gabungan dari
role yang dimiliki.

| Resource | Admin | Staff | Review |
|---|---|---|---|
| Barang | Lihat, tambah, ubah, hapus | Lihat, tambah, ubah, hapus | Lihat saja |
| Gudang | Lihat, tambah, ubah, hapus/nonaktifkan | Tidak dapat mengakses | Lihat saja |
| Saldo awal dan batas minimum | Kelola | Tidak dapat mengakses | Lihat saja |
| Transaksi stok | Lihat, tambah, ubah, hapus/batalkan | Tidak dapat mengakses | Lihat saja |
| Jejak audit transaksi | Lihat | Tidak dapat mengakses | Lihat saja |
| Dashboard dan grafik | Lihat | Tidak dapat mengakses | Lihat saja |
| Pengguna dan penetapan role | Kelola | Tidak dapat mengakses | Tidak dapat mengakses |

Penghapusan barang/gudang yang masih memiliki referensi atau riwayat dilakukan
dengan menonaktifkan data. Penghapusan transaksi selalu berupa pembatalan logis
agar riwayat perubahan tetap tersedia.

## Format Response

### Berhasil

Data tunggal:

```json
{
  "data": {
    "id": 1
  }
}
```

Daftar:

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 0,
    "totalPages": 0
  }
}
```

### Gagal

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Jumlah transaksi harus lebih dari nol.",
    "details": []
  }
}
```

`details` dapat berisi rincian validasi dan boleh berupa array kosong jika tidak
ada rincian tambahan.

## Endpoint

### Status API

| Method | Endpoint | Keterangan | Auth |
|---|---|---|---|
| GET | `/` | Memastikan server berjalan | Tidak |

### Autentikasi dan Pengguna

| Method | Endpoint | Keterangan | Akses |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Mendaftarkan akun baru dengan role `Review` | Publik |
| POST | `/api/v1/auth/login` | Masuk dan memperoleh access token | Publik |
| GET | `/api/v1/auth/me` | Melihat profil dan role pengguna aktif | Semua role |
| GET | `/api/v1/users` | Melihat daftar akun | Admin |
| POST | `/api/v1/users` | Membuat akun dan menetapkan role | Admin |
| PATCH | `/api/v1/users/{userId}` | Mengubah nama atau status akun | Admin |
| GET | `/api/v1/roles` | Melihat tiga role yang tersedia | Admin |
| PUT | `/api/v1/users/{userId}/roles` | Mengganti daftar role pengguna | Admin |

#### Login

`POST /api/v1/auth/login`

Request:

```json
{
  "username": "petugas",
  "password": "kata-sandi"
}
```

Response `200`:

```json
{
  "data": {
    "accessToken": "<access_token>",
    "tokenType": "Bearer",
    "user": {
      "id": 1,
      "name": "Petugas Gudang",
      "username": "petugas",
      "roles": [
        {
          "id": 1,
          "name": "nama-role"
        }
      ]
    }
  }
}
```

`PUT /api/v1/users/{userId}/roles` menerima daftar ID role:

```json
{
  "roleIds": [1, 2]
}
```

Pengguna dapat memiliki satu atau beberapa role. Hanya role `Admin`, `Staff`, dan
`Review` yang tersedia pada versi awal; penetapan role lain ditolak.

### Gudang

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/v1/warehouses` | Daftar gudang; Admin dan Review |
| POST | `/api/v1/warehouses` | Membuat gudang; Admin |
| GET | `/api/v1/warehouses/{warehouseId}` | Detail gudang; Admin dan Review |
| PATCH | `/api/v1/warehouses/{warehouseId}` | Mengubah data; Admin |
| DELETE | `/api/v1/warehouses/{warehouseId}` | Menghapus atau menonaktifkan gudang; Admin |

Request `POST /api/v1/warehouses`:

```json
{
  "code": "GDG-01",
  "name": "Gudang Utama",
  "capacity": 100,
  "capacityUnit": "rak",
  "location": "Lantai 1",
  "description": "Gudang utama"
}
```

`capacityUnit`, `location`, dan `description` mengikuti kebutuhan data gudang;
lokasi dan keterangan boleh `null` atau tidak dikirim. Kapasitas disimpan sebagai
informasi dan tidak digunakan untuk menghitung pemakaian atau menolak transaksi.
Gudang yang memiliki riwayat dinonaktifkan dengan mengubah `isActive` menjadi
`false`, bukan dihapus permanen.

Permintaan `DELETE` menghapus permanen hanya jika gudang belum memiliki saldo
atau riwayat. Jika masih direferensikan, endpoint menonaktifkan gudang agar
riwayat stok tetap utuh.

### Barang

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/v1/products` | Daftar barang; Admin, Staff, dan Review |
| POST | `/api/v1/products` | Membuat barang; Admin dan Staff |
| GET | `/api/v1/products/{productId}` | Detail barang; Admin, Staff, dan Review |
| PATCH | `/api/v1/products/{productId}` | Mengubah data; Admin dan Staff |
| DELETE | `/api/v1/products/{productId}` | Menghapus barang yang belum direferensikan; Admin |

Request `POST /api/v1/products`:

```json
{
  "code": "BRG-001",
  "name": "Kardus",
  "unit": "pcs",
  "description": "Kardus ukuran sedang"
}
```

Kode barang harus unik. `DELETE` hanya menghapus permanen barang yang belum
memiliki referensi saldo atau transaksi. Jika masih memiliki referensi,
permintaan ditolak dengan konflik (`409`) agar data stok dan riwayat tetap utuh.

### Stok per Gudang

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/v1/warehouses/{warehouseId}/stocks` | Daftar saldo stok; Admin dan Review |
| POST | `/api/v1/warehouses/{warehouseId}/stocks` | Menetapkan saldo awal; Admin |
| PATCH | `/api/v1/warehouses/{warehouseId}/stocks/{productId}` | Mengubah batas minimum; Admin |

Request `POST /api/v1/warehouses/{warehouseId}/stocks`:

```json
{
  "productId": 1,
  "openingQuantity": 25,
  "minimumStock": 5
}
```

`openingQuantity` dan `minimumStock` boleh bernilai nol; `minimumStock` boleh
tidak diisi. Kombinasi barang dan gudang hanya boleh dibuat satu kali. Perubahan
saldo setelah saldo awal ditetapkan harus menggunakan endpoint transaksi, bukan
mengubah jumlah secara langsung.

### Transaksi Stok

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/v1/stock-transactions` | Riwayat transaksi; Admin dan Review |
| POST | `/api/v1/stock-transactions` | Mencatat stok masuk atau keluar; Admin |
| GET | `/api/v1/stock-transactions/{transactionId}` | Detail transaksi; Admin dan Review |
| PATCH | `/api/v1/stock-transactions/{transactionId}` | Mengubah transaksi; Admin |
| DELETE | `/api/v1/stock-transactions/{transactionId}` | Membatalkan transaksi; Admin |
| GET | `/api/v1/stock-transactions/{transactionId}/audit-trail` | Melihat jejak perubahan; Admin dan Review |

Parameter filter `GET /api/v1/stock-transactions`:

| Parameter | Keterangan |
|---|---|
| `warehouseId` | Filter gudang |
| `productId` | Filter barang |
| `type` | `IN` atau `OUT` |
| `from` | Tanggal mulai, inklusif |
| `to` | Tanggal akhir, inklusif |
| `includeVoided` | Sertakan transaksi yang dibatalkan; default `true` untuk riwayat |
| `page`, `limit` | Pagination |

Request `POST /api/v1/stock-transactions`:

```json
{
  "warehouseId": 1,
  "productId": 1,
  "type": "IN",
  "quantity": 10,
  "transactionDate": "2026-11-28T10:00:00+07:00",
  "note": "Barang diterima"
}
```

`type` hanya menerima `IN` atau `OUT`. `quantity` harus lebih dari nol. Untuk
transaksi `OUT`, jumlah tidak boleh melebihi saldo barang pada gudang tersebut.
Identitas pengguna pencatat diambil dari access token, bukan dari body request.
Pembuatan transaksi dan perubahan saldo harus berhasil atau gagal bersama-sama.
Pembuatan transaksi juga dicatat sebagai aksi `CREATE` pada jejak audit.

`PATCH` menerima perubahan pada gudang, barang, jenis, jumlah, tanggal, atau
keterangan. Backend membalik dampak transaksi lama, menerapkan nilai baru, dan
mencatat nilai sebelum/sesudah di jejak audit dalam satu operasi database.
Perubahan ditolak jika saldo akhir pada gudang mana pun akan menjadi negatif.

Contoh body `PATCH` (semua field bersifat opsional):

```json
{
  "warehouseId": 1,
  "productId": 1,
  "type": "OUT",
  "quantity": 3,
  "transactionDate": "2026-11-28T11:00:00+07:00",
  "note": "Koreksi jumlah pengiriman"
}
```

`DELETE` membatalkan transaksi secara logis, mengembalikan dampaknya pada saldo,
dan mencatat siapa serta kapan pembatalan dilakukan. Transaksi tidak dihapus
permanen. Jika pembalikan akan membuat saldo negatif, API menolak pembatalan
dengan `409 Conflict`.

Transaksi yang dibatalkan tetap tersedia pada riwayat dan jejak audit, tetapi
tidak dihitung ke dalam ringkasan saldo maupun grafik.

Response `201`:

```json
{
  "data": {
    "id": 101,
    "warehouseId": 1,
    "productId": 1,
    "type": "IN",
    "quantity": 10,
    "status": "ACTIVE",
    "transactionDate": "2026-11-28T10:00:00+07:00",
    "note": "Barang diterima",
    "createdBy": {
      "id": 1,
      "name": "Petugas Gudang"
    }
  }
}
```

Response pembatalan memuat status `VOIDED` dan waktu pembatalan. Endpoint audit
mengembalikan aksi, pengguna, waktu, serta snapshot sebelum/sesudah perubahan,
contoh:

```json
{
  "data": [
    {
      "action": "UPDATE",
      "actorUserId": 1,
      "changedAt": "2026-11-28T11:00:00+07:00",
      "before": {
        "type": "IN",
        "quantity": 10
      },
      "after": {
        "type": "OUT",
        "quantity": 3
      }
    }
  ]
}
```

### Ringkasan dan Grafik

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/v1/dashboard/summary` | Ringkasan gudang, barang, dan stok minimum |
| GET | `/api/v1/reports/stock-movements` | Data grafik stok masuk dan keluar |

`GET /api/v1/dashboard/summary` menerima `warehouseId` (opsional). Jika tidak
diisi, ringkasan mencakup semua gudang. Saldo barang ditampilkan per barang dan
gudang, bukan dijumlahkan lintas satuan.

Parameter `GET /api/v1/reports/stock-movements`:

| Parameter | Keterangan |
|---|---|
| `from`, `to` | Rentang tanggal transaksi |
| `warehouseId` | Filter gudang; jika kosong, semua gudang |
| `productId` | Filter barang (opsional) |
| `groupBy` | `day` atau `month`; default `day` |

Contoh response grafik:

```json
{
  "data": [
    {
      "date": "2026-11-28",
      "warehouseId": 1,
      "productId": 1,
      "productName": "Kardus",
      "unit": "pcs",
      "incomingQuantity": 10,
      "outgoingQuantity": 2
    }
  ]
}
```

Hasil grafik dikelompokkan per tanggal, gudang, dan barang. Jumlah dari barang
dengan satuan berbeda tidak dijumlahkan menjadi satu nilai.
Endpoint ringkasan dan grafik hanya dapat digunakan oleh Admin dan Review.

## Kode Status HTTP

| Status | Penggunaan |
|---|---|
| `200 OK` | Request berhasil |
| `201 Created` | Data berhasil dibuat |
| `400 Bad Request` | Format atau validasi request tidak sesuai |
| `401 Unauthorized` | Token tidak ada atau tidak valid |
| `403 Forbidden` | Pengguna tidak memiliki role yang berhak |
| `404 Not Found` | Data tidak ditemukan |
| `409 Conflict` | Kode duplikat, saldo tidak cukup, atau relasi duplikat |
| `500 Internal Server Error` | Kesalahan server yang tidak terduga |

## Aturan Umum Validasi

- ID harus merujuk ke data yang ada dan aktif.
- Kode gudang, kode barang, dan nama role harus unik.
- Kapasitas, saldo, dan batas minimum tidak boleh negatif.
- Jumlah transaksi harus lebih besar dari nol.
- Kesalahan response tidak boleh menyertakan kata sandi, token, atau detail
  internal database.