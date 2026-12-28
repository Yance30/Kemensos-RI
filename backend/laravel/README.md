# PPSE staging API

Laravel API untuk prototipe pencatatan asesmen awal Program Pemberdayaan Sosial Ekonomi. Database pengembangan memakai SQLite dan mulai kosong.

    composer install
    Copy-Item .env.example .env
    New-Item -ItemType File -Force database\database.sqlite
    php artisan key:generate
    php artisan migrate
    php artisan serve --host=127.0.0.1 --port=8001

Route:

- GET /api/health
- GET /api/applications
- POST /api/applications
- PATCH /api/applications/{application}/status

API staging tidak memiliki autentikasi. Jangan pakai data pribadi nyata atau menaruh service ini di jaringan publik.
