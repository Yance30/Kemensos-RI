# Pipeline ML PPSE - Tahap Awal

Pipeline ini belum boleh dianggap model kelayakan produksi.

## Struktur data

Letakkan dokumen berlabel di:

- `ml-data/documents/`
- `ml-data/labels.csv`

Kolom `labels.csv`:

```csv
document,label
contoh.pdf,layak
```

Label yang didukung:

- `layak`
- `tidak_layak`
- `perlu_klarifikasi`

`labels.csv` awal berisi dataset sintetis untuk pengujian pipeline. Dokumen nyata hanya boleh ditambahkan setelah dianonimkan/berizin dan diperiksa ground truth.

## Jalankan

```powershell
cd "d:\KEMENSOS RI"
py ml_pipeline.py --labels ml-data\labels.csv --documents ml-data\documents --seed 42
```

Pipeline akan:

1. OCR dokumen menggunakan Tesseract atau PyMuPDF.
2. Membuat fitur TF-IDF dari teks OCR.
3. Membagi data secara acak reproducible.
4. Melatih Logistic Regression.
5. Menyimpan model dan laporan ke `ml-output/`.

Catatan: pengaturan split acak tidak boleh dipakai sebagai evaluasi produksi sampai data riil cukup dan kebocoran/duplikasi kasus diperiksa.

## Status dataset saat ini

Folder `ml-data/` saat ini berisi dataset sintetis kecil untuk membuktikan bahwa pipeline berjalan. Hasil 100% pada dataset sintetis tidak berarti model siap untuk PPSE; model produksi memerlukan dokumen nyata berizin, ground truth, jumlah sampel memadai, review ganda, dan evaluasi terpisah.
