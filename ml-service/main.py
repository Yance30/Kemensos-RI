from pathlib import Path
from typing import Optional

import io
import joblib
import pytesseract
from fastapi import FastAPI, File, Form, UploadFile
from PIL import Image, ImageOps

import fitz


ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = ROOT / "ml-document-output" / "slot_classifier.joblib"
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

app = FastAPI(title="PPSE Document ML Service", version="0.1")


def ocr_document(contents: bytes, filename: str) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix == ".pdf":
        pieces = []
        with fitz.open(stream=contents, filetype="pdf") as document:
            for page in document[:5]:
                text = page.get_text().strip()
                if text:
                    pieces.append(text)
                elif page.rect.width > 0:
                    pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
                    image = Image.open(io.BytesIO(pix.tobytes("png")))
                    pieces.append(pytesseract.image_to_string(image, lang="ind+eng"))
        return "\n".join(pieces).strip()

    image = ImageOps.exif_transpose(Image.open(io.BytesIO(contents))).convert("RGB")
    return pytesseract.image_to_string(image, lang="ind+eng").strip()


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_available": MODEL_PATH.exists(),
        "model_path": str(MODEL_PATH),
    }


@app.post("/analyze/document-slot")
async def analyze_document_slot(
    document: UploadFile = File(...),
    expected_slot: Optional[str] = Form(default=None),
):
    contents = await document.read()
    text = ocr_document(contents, document.filename or "document")
    if not MODEL_PATH.exists():
        return {
            "document_name": document.filename,
            "ocr_status": "Berhasil" if text else "Tidak ada teks terbaca",
            "ocr_text_excerpt": text[:500],
            "ocr_text_length": len(text),
            "predicted_slot": None,
            "confidence": None,
            "probabilities": {},
            "slot_match": "model_belum_tersedia",
            "authenticity_status": "tidak_dapat_diuji",
        }

    bundle = joblib.load(MODEL_PATH)
    features = bundle["vectorizer"].transform([text])
    predicted = str(bundle["model"].predict(features)[0])
    probabilities = bundle["model"].predict_proba(features)[0]
    probability_map = {
        str(label): float(score)
        for label, score in zip(bundle["model"].classes_, probabilities)
    }
    confidence = probability_map.get(predicted, 0.0)

    if confidence < 0.50:
        slot_match = "tidak_yakin"
    elif expected_slot and predicted != expected_slot:
        slot_match = "tidak_sesuai"
    elif expected_slot and predicted == expected_slot:
        slot_match = "sesuai"
    else:
        slot_match = "tidak_dapat_dinilai"

    return {
        "document_name": document.filename,
        "ocr_status": "Berhasil" if text else "Tidak ada teks terbaca",
        "ocr_text_excerpt": text[:500],
        "ocr_text_length": len(text),
        "predicted_slot": predicted,
        "expected_slot": expected_slot,
        "confidence": round(confidence, 4),
        "probabilities": probability_map,
        "slot_match": slot_match,
        "authenticity_status": "tidak_dapat_diuji",
    }
