import argparse
import json
import re
from pathlib import Path

import joblib
import pandas as pd
import pytesseract
from PIL import Image, ImageOps
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

SLOT_LABELS = {
    "surat_permohonan",
    "ktp",
    "kk",
    "izin_usaha",
    "dokumen_usaha",
    "pendukung",
}


def ocr_document(path):
    path = Path(path)
    if path.suffix.lower() == ".pdf":
        import fitz
        pieces = []
        with fitz.open(path) as document:
            for page in document[:5]:
                text = page.get_text().strip()
                if text:
                    pieces.append(text)
                elif page.rect.width > 0:
                    import io
                    pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
                    image = Image.open(io.BytesIO(pix.tobytes("png")))
                    pieces.append(pytesseract.image_to_string(image, lang="ind+eng"))
        return "\n".join(pieces).strip()

    image = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    return pytesseract.image_to_string(image, lang="ind+eng").strip()


def extract_fields(text, slot):
    clean = re.sub(r"\s+", " ", text)
    fields = {}
    patterns = {
        "surat_permohonan": [r"\bnama\s*[:\-]?\s*([A-Za-z .'-]{3,60})", r"\btanggal\s*[:\-]?\s*([0-9./-]{6,20})"],
        "ktp": [r"\bnama\s*[:\-]?\s*([A-Za-z .'-]{3,60})", r"\bnik\s*[:\-]?\s*([0-9]{16})", r"\balamat\s*[:\-]?\s*(.{3,80})"],
        "kk": [r"\bno(?:mor)?\s*kk\s*[:\-]?\s*([0-9]{16})", r"\bkepala\s+keluarga\s*[:\-]?\s*([A-Za-z .'-]{3,60})"],
        "izin_usaha": [r"\bnama\s+usaha\s*[:\-]?\s*([A-Za-z0-9 .'-]{3,60})", r"\bnib\s*[:\-]?\s*([0-9A-Za-z-]{5,30})"],
        "dokumen_usaha": [r"\bnama\s+usaha\s*[:\-]?\s*([A-Za-z0-9 .'-]{3,60})", r"\balamat\s*[:\-]?\s*(.{3,80})"],
        "pendukung": [r"\bnama\s*[:\-]?\s*([A-Za-z .'-]{3,60})", r"\btanggal\s*[:\-]?\s*([0-9./-]{6,20})"],
    }
    for index, pattern in enumerate(patterns[slot]):
        match = re.search(pattern, clean, re.I)
        fields[f"field_{index + 1}"] = match.group(1).strip() if match else None
    fields["slot"] = slot
    fields["ocr_length"] = len(text)
    return fields


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--labels", required=True)
    parser.add_argument("--documents", required=True)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    data = pd.read_csv(args.labels)
    if not {"document", "slot"}.issubset(data.columns):
        raise SystemExit("labels.csv harus memiliki kolom document,slot")

    unknown = set(data["slot"]) - SLOT_LABELS
    if unknown:
        raise SystemExit(f"Slot tidak didukung: {sorted(unknown)}")

    texts, slots, paths = [], [], []
    documents_dir = Path(args.documents)
    missing = []
    for row in data.itertuples(index=False):
        path = documents_dir / row.document
        if not path.exists():
            missing.append(row.document)
            continue
        texts.append(ocr_document(path))
        slots.append(row.slot)
        paths.append(str(path))
    if missing:
        raise SystemExit(f"Dokumen tidak ditemukan: {missing}")

    counts = pd.Series(slots).value_counts()
    if counts.min() < 2:
        raise SystemExit("Setiap slot memerlukan minimal 2 dokumen")

    train_text, test_text, train_slot, test_slot = train_test_split(
        texts, slots, test_size=0.25, random_state=args.seed, stratify=slots
    )
    vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=1)
    train_features = vectorizer.fit_transform(train_text)
    test_features = vectorizer.transform(test_text)
    model = LogisticRegression(max_iter=2000, random_state=args.seed)
    model.fit(train_features, train_slot)

    predictions = model.predict(test_features)
    report = classification_report(test_slot, predictions, output_dict=True, zero_division=0)
    output = Path("ml-document-output")
    output.mkdir(exist_ok=True)
    joblib.dump({"vectorizer": vectorizer, "model": model}, output / "slot_classifier.joblib")
    (output / "classification_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    print(json.dumps({
        "documents_used": len(texts),
        "train_documents": len(train_text),
        "test_documents": len(test_text),
        "slot_counts": counts.to_dict(),
        "report": report,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
