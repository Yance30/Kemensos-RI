from pathlib import Path
from PIL import Image, ImageDraw


OUTPUT = Path("ml-document-data/documents")
OUTPUT.mkdir(parents=True, exist_ok=True)

TEMPLATES = {
    "surat_permohonan": ["SURAT PERMOHONAN BANTUAN", "Nama: Pemohon Sintetis", "Tanggal: 12-01-2026", "Mohon bantuan usaha"],
    "ktp": ["KARTU TANDA PENDUDUK", "NIK: 3200000000000001", "Nama: Pemohon Sintetis", "Alamat: Jalan Sintetis 1"],
    "kk": ["KARTU KELUARGA", "Nomor KK: 3200000000000002", "Kepala Keluarga: Pemohon Sintetis", "Nama Anggota: Anggota Sintetis"],
    "izin_usaha": ["IZIN USAHA", "Nama Usaha: Usaha Sintetis", "NIB: 1234567890", "Alamat: Jalan Usaha Sintetis"],
    "dokumen_usaha": ["DOKUMEN USAHA", "Nama Usaha: Usaha Sintetis", "Jenis Usaha: Perdagangan", "Alamat: Jalan Usaha Sintetis"],
    "pendukung": ["SERTIFIKAT PELATIHAN", "Nama: Pemohon Sintetis", "Tanggal: 12-01-2026", "Pelatihan Usaha Sintetis"],
}

rows = ["document,slot"]
for slot, template in TEMPLATES.items():
    for index in range(1, 13):
        lines = list(template)
        lines.append(f"CONTOH {slot.upper()} {index}")
        image = Image.new("RGB", (1600, 700), "white")
        draw = ImageDraw.Draw(image)
        y = 55
        for line in lines:
            draw.text((60, y), line, fill="black")
            y += 78
        filename = f"{slot}_{index:02d}.png"
        image.save(OUTPUT / filename)
        rows.append(f"{filename},{slot}")

Path("ml-document-data/labels.csv").write_text("\n".join(rows) + "\n", encoding="utf-8")
print("Generated 72 synthetic labeled documents")
