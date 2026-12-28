# Arsitektur target PPSE

## Stack

    React + Vite (frontend)
          │
          │ HTTP API (target integrasi)
          ▼
    Laravel API (backend)
          │
          ▼
    Microsoft SQL Server (database target)

    Python + FastAPI (layanan ML eksperimen, terpisah)

## Kondisi implementasi sekarang

- React menampilkan dua layar demo: pengajuan pemohon dan verifikasi staf.
- Form dan file demo hanya disimpan dalam state browser. Belum ada request dari layar tersebut ke backend.
- Laravel memiliki API staging untuk pencatatan asesmen PPSE berbasis 3A.
- Laravel menggunakan driver `sqlsrv` sebagai target. Koneksi nyata belum diverifikasi karena alamat server, database, login, dan ekstensi PHP tergantung pada mesin pengembang.
- FastAPI memiliki endpoint OCR/klasifikasi slot dokumen, tetapi frontend belum mengirim dokumen ke layanan ini.
- Tidak ada integrasi DTSEN, SIKS-NG, Cek Bansos, atau layanan Kemensos.

## Menyiapkan SQL Server untuk Laravel

- Buat database `ppse` pada SQL Server.
- Pasang Microsoft ODBC Driver for SQL Server dan ekstensi PHP `sqlsrv` serta `pdo_sqlsrv` yang cocok dengan versi PHP.
- Salin `backend/laravel/.env.example` menjadi `.env`.
- Isi `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD`.
- Jalankan `php artisan migrate` dari folder `backend/laravel`.

Opsi `DB_TRUST_SERVER_CERTIFICATE` default-nya `false`. Untuk SQL Server pengembangan dengan sertifikat self-signed, pengembang dapat mengubah opsi lokal tersebut setelah memastikan jaringan dan server yang digunakan.

## Menjalankan backend

    cd "D:\KEMENSOS RI\backend\laravel"
    composer install
    Copy-Item .env.example .env
    php artisan key:generate
    php artisan migrate
    php artisan serve --host=127.0.0.1 --port=8001

## Menjalankan ML helper

    cd "D:\KEMENSOS RI\ml-service"
    py -m pip install -r requirements.txt
    py -m uvicorn main:app --host 127.0.0.1 --port 8010

## Sebelum penggunaan operasional

Rancang autentikasi dan otorisasi, proteksi data dan file, audit, kebijakan retensi, validasi kebijakan program, pemantauan, evaluasi ML yang representatif, serta integrasi resmi yang disetujui. Model tidak mengambil keputusan kelayakan atau menetapkan penerima.
