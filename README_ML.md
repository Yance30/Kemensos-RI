# Bantuan ML untuk jenis dokumen PPSE

Pipeline ini hanya membantu mengelompokkan jenis dokumen pada data pengembangan. Pipeline tidak menilai kelayakan, memeriksa kepesertaan, memutuskan pemberian bantuan, atau membuktikan keaslian dokumen.

## Label pengembangan

- identitas_kpm
- kartu_keluarga
- rencana_usaha
- bukti_usaha
- rencana_akses_kerja
- dokumen_pendukung

Dataset dari generate_ml_document_synthetic.py sepenuhnya sintetis. Kinerja pada sampel sintetis bukan ukuran akurasi dokumen nyata. Jangan masukkan dokumen pribadi/asli ke pipeline ini.

## Menyiapkan contoh sintetis

    cd "D:\KEMENSOS RI"
    py generate_ml_document_synthetic.py

## Melatih klasifikasi slot

Pastikan Tesseract OCR terpasang bersama bahasa Indonesia dan Inggris. Bila lokasinya tidak terdeteksi otomatis, atur environment variable TESSERACT_CMD.

    py -m pip install -r ml-service\requirements.txt
    py ml_document_pipeline.py --labels ml-document-data\labels.csv --documents ml-document-data\documents --seed 42

Model dan laporan ditulis ke ml-document-output, yang dikecualikan Git karena merupakan artefak hasil generate.

## Menjalankan satu prediksi sintetis

    py predict_document_slot.py ml-document-data\documents\identitas_kpm_01.png

Prediksi hanya memberi kandidat jenis dokumen. Teks OCR dan pola nomor identitas tidak ditampilkan. Hasil tetap harus diperiksa manusia.
