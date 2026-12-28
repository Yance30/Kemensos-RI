import argparse
import json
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


def ocr_document(path):
    path = Path(path)
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        import fitz

        pieces = []
        with fitz.open(path) as document:
            for page in document[:5]:
                text = page.get_text().strip()
                if text:
                    pieces.append(text)
                elif page.rect.width > 0:
                    pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
                    image = Image.open(__import__("io").BytesIO(pix.tobytes("png")))
                    pieces.append(pytesseract.image_to_string(image, lang="ind+eng"))
        return "\n".join(pieces).strip()

    image = Image.open(path)
    image = ImageOps.exif_transpose(image).convert("RGB")
    return pytesseract.image_to_string(image, lang="ind+eng").strip()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--labels", required=True)
    parser.add_argument("--documents", required=True)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    labels_path = Path(args.labels)
    documents_dir = Path(args.documents)
    data = pd.read_csv(labels_path)
    required = {"document", "label"}
    if not required.issubset(data.columns):
        raise SystemExit("labels.csv harus memiliki kolom document,label")

    allowed = {"layak", "tidak_layak", "perlu_klarifikasi"}
    unknown = set(data["label"]) - allowed
    if unknown:
        raise SystemExit(f"Label tidak didukung: {sorted(unknown)}")

    texts = []
    labels = []
    missing = []
    for row in data.itertuples(index=False):
        path = documents_dir / row.document
        if not path.exists():
            missing.append(row.document)
            continue
        texts.append(ocr_document(path))
        labels.append(row.label)
    if missing:
        raise SystemExit(f"Dokumen tidak ditemukan: {missing}")

    if len(set(labels)) < 2:
        raise SystemExit("Minimal 2 label untuk melatih model")

    counts = pd.Series(labels).value_counts()
    if counts.min() < 2:
        raise SystemExit("Setiap label perlu minimal 2 dokumen")

    stratify = labels if counts.min() >= 2 else None
    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.25, random_state=args.seed, stratify=stratify
    )

    vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=1)
    X_train_features = vectorizer.fit_transform(X_train)
    X_test_features = vectorizer.transform(X_test)

    model = LogisticRegression(max_iter=1000, random_state=args.seed)
    model.fit(X_train_features, y_train)
    predictions = model.predict(X_test_features)

    report = classification_report(y_test, predictions, output_dict=True, zero_division=0)
    output = Path("ml-output")
    output.mkdir(exist_ok=True)
    joblib.dump({"vectorizer": vectorizer, "model": model}, output / "document_classifier.joblib")
    (output / "classification_report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(json.dumps({
        "documents_used": len(texts),
        "train_documents": len(X_train),
        "test_documents": len(X_test),
        "label_counts": counts.to_dict(),
        "report": report,
        "model": str((output / "document_classifier.joblib").resolve()),
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
