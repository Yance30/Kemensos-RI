"""Train a synthetic document-slot helper. It does not assess PPSE eligibility."""
import argparse
import json
import os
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

TESSERACT_CMD = os.getenv("TESSERACT_CMD")
if TESSERACT_CMD:
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_CMD

SLOT_LABELS = {
    "identitas_kpm",
    "kartu_keluarga",
    "rencana_usaha",
    "bukti_usaha",
    "rencana_akses_kerja",
    "dokumen_pendukung",
}


def ocr_document(path):
    path = Path(path)
    if path.suffix.lower() == ".pdf":
        import fitz
        import io

        pieces = []
        with fitz.open(path) as document:
            for page in document[:5]:
                text = page.get_text().strip()
                if text:
                    pieces.append(text)
                elif page.rect.width > 0:
                    pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
                    image = Image.open(io.BytesIO(pix.tobytes("png")))
                    pieces.append(pytesseract.image_to_string(image, lang=os.getenv("OCR_LANG", "ind+eng")))
        return "\n".join(pieces).strip()

    image = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    return pytesseract.image_to_string(image, lang=os.getenv("OCR_LANG", "ind+eng")).strip()


def normalize_ocr_text(text):
    """Keep document-layout cues while removing likely identity-number sequences."""
    text = re.sub(r"\b\d{10,20}\b", "[NOMOR DIHAPUS]", text)
    return re.sub(r"\s+", " ", text).strip()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--labels", required=True, help="CSV dengan kolom document,slot")
    parser.add_argument("--documents", required=True)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    data = pd.read_csv(args.labels)
    if not {"document", "slot"}.issubset(data.columns):
        raise SystemExit("labels.csv harus memiliki kolom document,slot")

    unknown = set(data["slot"]) - SLOT_LABELS
    if unknown:
        raise SystemExit(f"Jenis dokumen tidak didukung: {sorted(unknown)}")

    texts, slots = [], []
    documents_dir = Path(args.documents)
    missing = []
    for row in data.itertuples(index=False):
        path = documents_dir / row.document
        if not path.exists():
            missing.append(row.document)
            continue
        texts.append(normalize_ocr_text(ocr_document(path)))
        slots.append(row.slot)
    if missing:
        raise SystemExit(f"Dokumen tidak ditemukan: {missing}")

    counts = pd.Series(slots).value_counts()
    if counts.min() < 2:
        raise SystemExit("Setiap jenis dokumen memerlukan minimal 2 sampel")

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
    (output / "classification_report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print(json.dumps({
        "documents_used": len(texts),
        "train_documents": len(train_text),
        "test_documents": len(test_text),
        "slot_counts": counts.to_dict(),
        "report": report,
        "scope": "Jenis dokumen indikatif saja; bukan pemeriksaan keaslian atau kelayakan PPSE.",
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
