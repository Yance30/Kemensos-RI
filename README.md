# PPSE Prototype

Prototipe antarmuka dan pencatatan alur Pengajuan & Verifikasi PPSE.

## Target stack

- Frontend: React + Vite (JavaScript/JSX).
- Backend: Laravel API (PHP).
- Target database: Microsoft SQL Server.
- ML helper eksperimen: Python + FastAPI, terpisah dari alur utama.

PPSE merupakan program pemberdayaan sosial ekonomi melalui penguatan Ability, Asset, dan Access. Rujukan program: https://kemensos.go.id/index.php/layanan-publik/ppse

## Status integrasi saat ini

- React menampilkan demo lokal untuk layar Pemohon/Stakeholder dan Verifikasi/Staf. Form dan file saat ini hanya berada di memori browser; belum dikirim ke Laravel.
- Laravel menyediakan API staging catatan PPSE dengan skema asesmen 3A. Koneksi API tersebut belum disambungkan ke layar React saat ini.
- Laravel dikonfigurasi untuk target SQL Server. Database, kredensial, dan ekstensi PHP SQL Server harus disiapkan di mesin pengembangan sebelum migrasi.
- FastAPI menyediakan eksperimen OCR dan klasifikasi slot dokumen. React belum memanggil layanan ML.
- Ini prototipe independen, bukan aplikasi resmi Kemensos. Jangan gunakan data penerima manfaat atau dokumen identitas asli.

## Menjalankan frontend

    cd "D:\KEMENSOS RI\frontend"
    npm install
    npm run dev

Buka http://127.0.0.1:5173.

## Menyiapkan backend Laravel dan SQL Server

1. Siapkan database SQL Server bernama `ppse` dan login aplikasi dengan izin yang sesuai.
2. Pastikan PHP memiliki ekstensi `sqlsrv` dan `pdo_sqlsrv` serta Microsoft ODBC Driver for SQL Server.
3. Dari folder Laravel:

       cd "D:\KEMENSOS RI\backend\laravel"
       composer install
       Copy-Item .env.example .env

4. Sesuaikan `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `.env`, kemudian jalankan:

       php artisan key:generate
       php artisan migrate
       php artisan serve --host=127.0.0.1 --port=8001

API staging: `/api/health`, `/api/applications`, dan `/api/applications/{id}/status`.

## Layanan ML opsional

Lihat [README ML](README_ML.md) dan [petunjuk ml-service](ml-service/README.md). Layanan ini hanya memberi indikasi slot dokumen; bukan pemeriksaan keaslian atau keputusan PPSE.
