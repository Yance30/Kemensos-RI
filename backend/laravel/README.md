# PPSE Laravel API

Laravel API untuk prototipe pencatatan asesmen awal PPSE. Target database adalah Microsoft SQL Server melalui driver PHP `pdo_sqlsrv`.

## Prasyarat

- PHP sesuai kebutuhan Laravel 12.
- Microsoft ODBC Driver for SQL Server.
- Ekstensi PHP `sqlsrv` dan `pdo_sqlsrv` yang cocok dengan versi PHP, arsitektur, dan thread safety instalasi.
- Database SQL Server `ppse` dan login aplikasi yang dapat membuat/mengubah tabel.

## Menjalankan

    composer install
    Copy-Item .env.example .env

Isi host, port, database, username, dan password SQL Server di `.env`. Setelah itu:

    php artisan key:generate
    php artisan migrate
    php artisan serve --host=127.0.0.1 --port=8001

Route staging:

- `GET /api/health`
- `GET /api/applications`
- `POST /api/applications`
- `PATCH /api/applications/{application}/status`

Konfigurasi contoh memakai `DB_CONNECTION=sqlsrv`, host `127.0.0.1`, dan port `1433`. Gunakan `DB_TRUST_SERVER_CERTIFICATE=true` hanya bila diperlukan untuk SQL Server development dengan sertifikat self-signed yang dipercaya di lingkungan lokal.

API tidak memiliki autentikasi. Jangan gunakan data pribadi nyata atau membuka service ini ke jaringan publik.
