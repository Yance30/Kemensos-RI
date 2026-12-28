# PPSE — Prototipe Pencatatan Asesmen

Prototipe lokal untuk pencatatan asesmen awal Program Pemberdayaan Sosial Ekonomi (PPSE). Ruang lingkupnya mencatat sumber program perlindungan sosial, arah pemberdayaan usaha/akses kerja/kelompok, dan kebutuhan Ability–Asset–Access (3A).

PPSE dijelaskan Kemensos sebagai pemberdayaan sosial ekonomi bagi KPM PKH, ATENSI, dan/atau Program Sembako melalui penguatan Ability, Asset, dan Access. Informasi resmi: https://kemensos.go.id/layanan-publik/ppse

## Status dan batas penggunaan

- Ini prototipe independen, bukan aplikasi resmi Kemensos.
- Tidak terhubung ke DTSEN, SIKS-NG, Cek Bansos, atau layanan pemerintah.
- Tidak menentukan kelayakan, memverifikasi kepesertaan, membuktikan keaslian dokumen, atau menetapkan penerima.
- API Laravel adalah staging tanpa autentikasi dan hanya untuk data sintetis/lokal.
- Jangan masukkan NIK, dokumen identitas asli, atau data penerima manfaat nyata.
- Hasil ML hanya indikasi jenis dokumen dan tidak digunakan aplikasi utama sebagai keputusan program.

## Struktur proyek

- frontend — React + Vite; ringkasan, pencatatan asesmen, pemantauan staging.
- backend/laravel — API staging untuk catatan PPSE tanpa NIK/dokumen.
- ml-service — API OCR/pengenal slot dokumen untuk pengembangan.
- generate_ml_document_synthetic.py dan ml_document_pipeline.py — sampel sintetis dan pelatihan klasifikasi slot dokumen.

## Menjalankan frontend

    cd "D:\KEMENSOS RI\frontend"
    npm install
    npm run dev

Frontend memakai proxy Vite ke Laravel pada 127.0.0.1:8001 dan ML service pada 127.0.0.1:8010. Pencatatan dan pemantauan memerlukan Laravel staging.

## Menjalankan Laravel staging

    cd "D:\KEMENSOS RI\backend\laravel"
    composer install
    Copy-Item .env.example .env
    New-Item -ItemType File -Force database\database.sqlite
    php artisan key:generate
    php artisan migrate
    php artisan serve --host=127.0.0.1 --port=8001

Database mulai kosong. Jangan seed data nyata.

## Menjalankan layanan ML (opsional)

Petunjuk ada di ml-service/README.md. Layanan ini tidak membuat keputusan program.

## Alur kerja

1. Catat konteks KPM dan program terkait.
2. Catat kebutuhan Ability, Asset, dan Access.
3. Pendamping melakukan verifikasi serta asesmen sesuai pedoman dan kewenangan.
4. Rekomendasi dan tindak lanjut tetap dilakukan manusia melalui proses resmi.
