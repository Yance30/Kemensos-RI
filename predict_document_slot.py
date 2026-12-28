import argparse
import joblib

from ml_document_pipeline import ocr_document, extract_fields


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("document")
    parser.add_argument("--model", default="ml-document-output/slot_classifier.joblib")
    args = parser.parse_args()

    bundle = joblib.load(args.model)
    text = ocr_document(args.document)
    features = bundle["vectorizer"].transform([text])
    predicted_slot = bundle["model"].predict(features)[0]
    probabilities = bundle["model"].predict_proba(features)[0]
    scores = dict(zip(bundle["model"].classes_, probabilities))

    print(f"Prediksi slot: {predicted_slot}")
    print("Probabilitas:")
    for slot, score in sorted(scores.items(), key=lambda item: item[1], reverse=True):
        print(f"- {slot}: {score:.3%}")
    print("Field ektraksi:")
    print(extract_fields(text, predicted_slot))


if __name__ == "__main__":
    main()
