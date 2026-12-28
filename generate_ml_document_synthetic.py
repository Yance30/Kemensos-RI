"""Generate a clearly synthetic PPSE document-slot dataset for development only."""
from pathlib import Path

from PIL import Image, ImageDraw

OUTPUT = Path("ml-document-data/documents")
OUTPUT.mkdir(parents=True, exist_ok=True)

TEMPLATES = {
    "identitas_kpm": [
        "CONTOH SINTETIS - DOKUMEN IDENTITAS",
        "Dokumen untuk pencocokan identitas pada asesmen PPSE",
        "Nomor identitas: DATA TIDAK NYATA",
        "Nama: KPM SIMULASI",
    ],
    "kartu_keluarga": [
        "CONTOH SINTETIS - KARTU KELUARGA",
        "Data keluarga untuk asesmen sosial ekonomi",
        "Nomor keluarga: DATA TIDAK NYATA",
        "Kepala keluarga: KPM SIMULASI",
    ],
    "rencana_usaha": [
        "CONTOH SINTETIS - RENCANA USAHA",
        "Pengembangan usaha keluarga",
        "Kebutuhan keterampilan: pelatihan produksi",
        "Rencana: penguatan kemampuan dan aset",
    ],
    "bukti_usaha": [
        "CONTOH SINTETIS - CATATAN KEGIATAN USAHA",
        "Gambaran kegiatan ekonomi keluarga",
        "Jenis kegiatan: usaha simulasi",
        "Kebutuhan akses: pendampingan pasar",
    ],
    "rencana_akses_kerja": [
        "CONTOH SINTETIS - RENCANA AKSES KERJA",
        "Asesmen kesiapan bekerja",
        "Kebutuhan kemampuan: pelatihan keterampilan",
        "Kebutuhan akses: informasi kesempatan kerja",
    ],
    "dokumen_pendukung": [
        "CONTOH SINTETIS - DOKUMEN PENDUKUNG",
        "Catatan tambahan asesmen sosial ekonomi",
        "Kebutuhan keluarga: dukungan pendampingan",
        "Tidak menjadi keputusan kelayakan",
    ],
}

rows = ["document,slot"]
for slot, template in TEMPLATES.items():
    for index in range(1, 13):
        image = Image.new("RGB", (1600, 700), "white")
        draw = ImageDraw.Draw(image)
        lines = [*template, f"SAMPEL SINTETIS {index:02d}"]
        for line_number, line in enumerate(lines):
            draw.text((60, 55 + line_number * 95), line, fill="black")
        filename = f"{slot}_{index:02d}.png"
        image.save(OUTPUT / filename)
        rows.append(f"{filename},{slot}")

Path("ml-document-data/labels.csv").write_text(
    "\n".join(rows) + "\n",
    encoding="utf-8",
)
print(f"Generated {len(rows) - 1} synthetic PPSE document-slot samples")
