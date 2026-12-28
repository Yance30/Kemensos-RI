# Arsitektur prototipe PPSE

## Komponen

    React + Vite
      -> Laravel staging API (catatan asesmen PPSE)
      -> SQLite lokal untuk pengembangan

    FastAPI OCR helper (opsional)
      -> kandidat jenis dokumen dari sampel sintetis

Frontend mengirim catatan ke API Laravel lokal melalui proxy Vite /laravel-api. Layanan ML tersedia melalui /ml-api untuk eksperimen; aplikasi utama belum mengirim dokumen ke ML.

## Batas prototipe

- Tidak ada koneksi ke DTSEN, SIKS-NG, atau layanan Kemensos.
- Tidak ada autentikasi, otorisasi petugas, enkripsi data, atau pengelolaan dokumen.
- Tidak boleh dipakai untuk data penerima manfaat nyata.
- Status di database hanya status kerja prototipe, bukan keputusan/penetapan resmi.
- Kelayakan dan rekomendasi PPSE tidak boleh ditentukan oleh model.

Sebelum pemakaian operasional diperlukan desain keamanan dan privasi, autentikasi dan otorisasi berbasis peran, audit trail, kebijakan retensi, uji aksesibilitas, integrasi resmi yang disetujui, dan pemutakhiran kriteria sesuai pedoman berlaku.

## Menjalankan API staging

    cd "D:\KEMENSOS RI\backend\laravel"
    composer install
    Copy-Item .env.example .env
    New-Item -ItemType File -Force database\database.sqlite
    php artisan key:generate
    php artisan migrate
    php artisan serve --host=127.0.0.1 --port=8001

## Menjalankan layanan ML (opsional)

    cd "D:\KEMENSOS RI\ml-service"
    py -m pip install -r requirements.txt
    py -m uvicorn main:app --host 127.0.0.1 --port 8010

Tesseract OCR harus dipasang terpisah dan mendukung bahasa Indonesia (ind) serta Inggris (eng). Konfigurasi jalur melalui TESSERACT_CMD dan bahasa melalui OCR_LANG.
