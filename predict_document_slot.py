"""Predict a document slot for a synthetic or authorized development sample only."""
import argparse
import joblib

from ml_document_pipeline import ocr_document, normalize_ocr_text


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("document")
    parser.add_argument("--model", default="ml-document-output/slot_classifier.joblib")
    args = parser.parse_args()

    bundle = joblib.load(args.model)
    text = normalize_ocr_text(ocr_document(args.document))
    features = bundle["vectorizer"].transform([text])
    predicted_slot = bundle["model"].predict(features)[0]
    probabilities = bundle["model"].predict_proba(features)[0]
    scores = dict(zip(bundle["model"].classes_, probabilities))

    print(f"Jenis dokumen indikatif: {predicted_slot}")
    print("Skor model:")
    for slot, score in sorted(scores.items(), key=lambda item: item[1], reverse=True):
        print(f"- {slot}: {score:.3%}")
    print("Catatan: bukan pemeriksaan keaslian dokumen dan bukan keputusan kelayakan PPSE.")
    print("Teks OCR dan data identitas tidak dicetak.")


if __name__ == "__main__":
    main()
