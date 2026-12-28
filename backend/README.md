# Backend Laravel PPSE

Backend menggunakan Laravel API (PHP) dengan **Microsoft SQL Server sebagai target database**. API staging yang tersedia mencatat asesmen PPSE berbasis 3A.

## Endpoint

- `GET /api/health`
- `GET /api/applications`
- `POST /api/applications`
- `PATCH /api/applications/{id}/status`

Frontend demo saat ini belum mengirim form atau file ke API. Integrasi layar pengajuan, pengelolaan dokumen, autentikasi, dan alur verifikasi masih perlu dibuat.

## Persiapan

Pasang Microsoft ODBC Driver for SQL Server dan ekstensi PHP `sqlsrv` serta `pdo_sqlsrv`. Buat database `ppse`, lalu salin `backend/laravel/.env.example` menjadi `.env` dan isi konfigurasi koneksi.

Jalankan Laravel staging sesuai petunjuk di `backend/laravel/README.md`. API belum memiliki autentikasi; gunakan hanya di lingkungan lokal dengan data simulasi.
