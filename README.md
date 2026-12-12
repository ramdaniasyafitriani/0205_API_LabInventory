# 0205_API_LabInventory

**Backend REST API untuk LabInventory — Aplikasi Manajemen Inventaris dan Peminjaman Alat Laboratorium**

| | |
|---|---|
| **Nama Lengkap** | Ramdania Syafitriani |
| **NIM** | 20240140205 |
| **Kelas** | _(isi kelas)_ |
| **Mata Kuliah** | Pemrograman Aplikasi Mobile (PAM) |
| **Program Studi** | Teknologi Informasi, Fakultas Teknik, UMY |

---

## 1. Deskripsi Singkat

Repository ini berisi **backend REST API** untuk aplikasi Android LabInventory. API melayani autentikasi (JWT), manajemen kategori dan alat laboratorium, transaksi peminjaman/pengembalian beserta unggah foto bukti kondisi alat, dan notifikasi, dengan otorisasi berbasis peran (**Mahasiswa** dan **Admin/Asisten Lab**).

Aplikasi Android (client) ada di repository terpisah: [`0205_LabInventory`](https://github.com/ramdaniasyafitriani/0205_LabInventory).

## 2. Teknologi yang Digunakan

- **Runtime & bahasa:** Node.js, JavaScript
- **Autentikasi:** JWT (Access Token & Refresh Token)
- **Otorisasi:** Role-Based Access Control (RBAC) melalui middleware
- **Basis data:** relasional, sesuai rancangan pada SRS
- **Unggah file:** upload middleware untuk foto bukti kondisi alat (disimpan di folder `uploads/`)
- **5 Entitas Utama:** Users, LabCategories, Equipments, Borrowings, Notifications

## 3. Struktur Proyek

```
src/
├── config/          # db.js (koneksi basis data), jwt.js (konfigurasi JWT)
├── controllers/     # auth, category, equipment, borrowing, notification
├── middlewares/     # authMiddleware, rbacMiddleware, uploadMiddleware
├── models/          # user, category, equipment, borrowing, notification
├── routes/          # auth, category, equipment, borrowing, notification
├── services/        # logika bisnis tiap modul
├── utils/           # validationHelper.js
└── app.js           # entry point aplikasi
uploads/             # penyimpanan foto bukti kondisi alat
seed.js              # data awal (seeder)
```

## 4. Cara Menjalankan

1. Clone repository dan masuk ke foldernya:
   ```bash
   git clone https://github.com/ramdaniasyafitriani/0205_API_LabInventory.git
   cd 0205_API_LabInventory
   ```
2. Install dependensi:
   ```bash
   npm install
   ```
3. Buat file `.env` di root proyek, lalu isi konfigurasi basis data dan secret JWT sesuai yang dibaca oleh `src/config/db.js` dan `src/config/jwt.js`. **File `.env` tidak ikut di-commit.**
4. _(Opsional)_ Isi data awal:
   ```bash
   node seed.js
   ```
5. Jalankan server:
   ```bash
   npm start
   ```
   _(sesuaikan dengan script di `package.json`, mis. `node src/app.js`)_

## 5. Dokumen Proyek

- 📄 [SRS LabInventory v0.2 (revisi, versi terbaru)](https://github.com/ramdaniasyafitriani/0205_LabInventory/blob/main/docs/SRS_LabInventory_v0.2.pdf)
- 📄 [SRS LabInventory v0.1 (versi awal)](https://github.com/ramdaniasyafitriani/0205_LabInventory/blob/main/docs/SRS_LabInventory_v0.1.pdf)

## 6. Progress Mingguan (Weekly Progress)

### 📅 Minggu ke-5

**Jumat, 11 Desember 2026**

- **Aktivitas:** Pengembangan backend REST API LabInventory dengan struktur berlapis di folder `src/`:
  - **Config:** koneksi basis data (`db.js`) dan konfigurasi JWT (`jwt.js`).
  - **Models:** `userModel`, `categoryModel`, `equipmentModel`, `borrowingModel`, dan `notificationModel` sesuai 5 entitas pada SRS.
  - **Controllers:** `authController`, `categoryController`, `equipmentController`, `borrowingController`, dan `notificationController`.
  - **Routes:** `authRoutes`, `categoryRoutes`, `equipmentRoutes`, `borrowingRoutes`, dan `notificationRoutes`.
  - **Middlewares:** `authMiddleware` (verifikasi JWT), `rbacMiddleware` (otorisasi berbasis peran Mahasiswa/Admin), dan `uploadMiddleware` (unggah foto bukti kondisi alat).
  - **Services:** `authService`, `categoryService`, `equipmentService`, `borrowingService`, dan `notificationService`.
  - **Utils:** `validationHelper` untuk validasi input.
  - **Entry point & pendukung:** `app.js`, folder `uploads/`, `seed.js`, konfigurasi `.env`, dan `package.json`.
- **Output:** Backend REST API lengkap (config, models, controllers, routes, middlewares, services, utils, seeder).
- **Status:** Selesai.

**Sabtu, 12 Desember 2026**

- **Aktivitas:** Memisahkan backend dari repository aplikasi Android ke repository tersendiri (`0205_API_LabInventory`) dan mengunggah seluruh kode backend ke GitHub.
- **Output:** Repository backend REST API terpisah.
- **Status:** Selesai.
