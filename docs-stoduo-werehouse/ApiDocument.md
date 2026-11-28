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

- Endpoint yang mengubah data hanya dapat digunakan oleh pengguna dengan role
  yang memiliki akses sesuai aturan aplikasi. Nama role dan matriks hak akses
  ditentukan terpisah.
- Tanggal dan waktu dikirim menggunakan format ISO 8601.
- Daftar data menggunakan pagination dengan parameter `page` (mulai dari 1) dan
  `limit` (default 20, maksimum 100).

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
| POST | `/api/v1/auth/login` | Masuk dan memperoleh access token | Publik |
| GET | `/api/v1/auth/me` | Melihat profil dan role pengguna aktif | Login |
| GET | `/api/v1/users` | Melihat daftar akun | Role berwenang |
| POST | `/api/v1/users` | Membuat akun dan menetapkan role | Role berwenang |
| PATCH | `/api/v1/users/{userId}` | Mengubah nama atau status akun | Role berwenang |
| GET | `/api/v1/roles` | Melihat daftar role aktif | Login |
| POST | `/api/v1/roles` | Membuat role | Role berwenang |
| PATCH | `/api/v1/roles/{roleId}` | Mengubah atau menonaktifkan role | Role berwenang |
| PUT | `/api/v1/users/{userId}/roles` | Mengganti daftar role pengguna | Role berwenang |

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

Pengguna dapat memiliki satu atau beberapa role. Penetapan role yang tidak
tersedia atau tidak aktif ditolak.

### Gudang

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/v1/warehouses` | Daftar gudang; mendukung `search`, `isActive`, `page`, `limit` |
| POST | `/api/v1/warehouses` | Membuat gudang |
| GET | `/api/v1/warehouses/{warehouseId}` | Detail gudang |
| PATCH | `/api/v1/warehouses/{warehouseId}` | Mengubah data atau status gudang |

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

### Barang

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/v1/products` | Daftar barang; mendukung `search`, `isActive`, `page`, `limit` |
| POST | `/api/v1/products` | Membuat barang |
| GET | `/api/v1/products/{productId}` | Detail barang |
| PATCH | `/api/v1/products/{productId}` | Mengubah data atau status barang |

Request `POST /api/v1/products`:

```json
{
  "code": "BRG-001",
  "name": "Kardus",
  "unit": "pcs",
  "description": "Kardus ukuran sedang"
}
```

Kode barang harus unik. Barang yang telah memiliki riwayat transaksi
dinonaktifkan dengan `isActive: false`, bukan dihapus permanen.

### Stok per Gudang

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/v1/warehouses/{warehouseId}/stocks` | Daftar saldo stok di gudang; mendukung `search`, `page`, `limit` |
| POST | `/api/v1/warehouses/{warehouseId}/stocks` | Menambahkan barang ke gudang dan menetapkan saldo awal |
| PATCH | `/api/v1/warehouses/{warehouseId}/stocks/{productId}` | Mengubah batas minimum stok |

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
| GET | `/api/v1/stock-transactions` | Riwayat transaksi |
| POST | `/api/v1/stock-transactions` | Mencatat stok masuk atau keluar |
| GET | `/api/v1/stock-transactions/{transactionId}` | Detail transaksi |

Parameter filter `GET /api/v1/stock-transactions`:

| Parameter | Keterangan |
|---|---|
| `warehouseId` | Filter gudang |
| `productId` | Filter barang |
| `type` | `IN` atau `OUT` |
| `from` | Tanggal mulai, inklusif |
| `to` | Tanggal akhir, inklusif |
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
Transaksi yang sudah tercatat tidak diedit atau dihapus melalui API versi awal;
kesalahan perlu dikoreksi melalui transaksi baru.

Response `201`:

```json
{
  "data": {
    "id": 101,
    "warehouseId": 1,
    "productId": 1,
    "type": "IN",
    "quantity": 10,
    "transactionDate": "2026-11-28T10:00:00+07:00",
    "note": "Barang diterima",
    "createdBy": {
      "id": 1,
      "name": "Petugas Gudang"
    }
  }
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