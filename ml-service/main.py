"""PPSE document-slot helper. It does not decide authenticity or program eligibility."""
import io
import os
from pathlib import Path
from typing import Optional

import fitz
import joblib
import pytesseract
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = ROOT / "ml-document-output" / "slot_classifier.joblib"
MAX_UPLOAD_BYTES = 10 * 1024 * 1024
MAX_PDF_PAGES = 5
SLOT_LABELS = {
    "identitas_kpm", "kartu_keluarga", "rencana_usaha",
    "bukti_usaha", "rencana_akses_kerja", "dokumen_pendukung",
}
ALLOWED_SUFFIXES = {".pdf", ".jpg", ".jpeg", ".png"}

configured_tesseract = os.getenv("TESSERACT_CMD")
if configured_tesseract:
    pytesseract.pytesseract.tesseract_cmd = configured_tesseract

app = FastAPI(
    title="PPSE Document Slot Helper",
    version="0.2.0",
    description="Development-only document slot triage; no authenticity or eligibility decision.",
)


def ocr_document(contents: bytes, filename: str) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix not in ALLOWED_SUFFIXES:
        raise HTTPException(status_code=415, detail="Format yang didukung: PDF, JPG, JPEG, PNG.")

    try:
        if suffix == ".pdf":
            pieces = []
            with fitz.open(stream=contents, filetype="pdf") as document:
                if document.page_count > 100:
                    raise HTTPException(status_code=413, detail="Jumlah halaman PDF melebihi batas.")
                for page in document[:MAX_PDF_PAGES]:
                    text = page.get_text().strip()
                    if not text and page.rect.width > 0:
                        pix = page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5), alpha=False)
                        image = Image.open(io.BytesIO(pix.tobytes("png")))
                        text = pytesseract.image_to_string(image, lang=os.getenv("OCR_LANG", "ind+eng"))
                    if text:
                        pieces.append(text)
            return "\n".join(pieces).strip()

        image = Image.open(io.BytesIO(contents))
        image.verify()
        image = ImageOps.exif_transpose(Image.open(io.BytesIO(contents))).convert("RGB")
        return pytesseract.image_to_string(image, lang=os.getenv("OCR_LANG", "ind+eng")).strip()
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=422, detail="Dokumen tidak dapat dibaca oleh layanan OCR.") from error


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "ppse-document-slot-helper",
        "model_available": MODEL_PATH.exists(),
        "scope": "document-slot-triage-only",
    }


@app.post("/analyze/document-slot")
async def analyze_document_slot(
    document: UploadFile = File(...),
    expected_slot: Optional[str] = Form(default=None),
):
    contents = await document.read(MAX_UPLOAD_BYTES + 1)
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Ukuran file melebihi batas 10 MB.")
    if expected_slot and expected_slot not in SLOT_LABELS:
        raise HTTPException(status_code=422, detail="Jenis slot dokumen tidak dikenal.")

    filename = document.filename or "document"
    text = ocr_document(contents, filename)
    common = {
        "document_received": True,
        "ocr_status": "Berhasil" if text else "Tidak ada teks terbaca",
        "ocr_text_length": len(text),
        "expected_slot": expected_slot,
        "authenticity_status": "not_assessed",
        "eligibility_status": "not_assessed",
        "decision_scope": "Jenis dokumen indikatif saja; pemeriksaan dan keputusan tetap dilakukan petugas.",
    }

    if not MODEL_PATH.exists() or not text:
        return {
            **common,
            "predicted_slot": None,
            "confidence": None,
            "probabilities": {},
            "slot_match": "model_belum_tersedia" if not MODEL_PATH.exists() else "tidak_yakin",
        }

    try:
        bundle = joblib.load(MODEL_PATH)
        features = bundle["vectorizer"].transform([text])
        predicted = str(bundle["model"].predict(features)[0])
        probabilities = bundle["model"].predict_proba(features)[0]
        probability_map = {
            str(label): float(score)
            for label, score in zip(bundle["model"].classes_, probabilities)
        }
    except Exception as error:
        raise HTTPException(status_code=503, detail="Model slot dokumen gagal dimuat.") from error

    confidence = probability_map.get(predicted, 0.0)
    if confidence < 0.55:
        slot_match = "tidak_yakin"
    elif expected_slot and predicted != expected_slot:
        slot_match = "tidak_sesuai"
    elif expected_slot and predicted == expected_slot:
        slot_match = "sesuai"
    else:
        slot_match = "tidak_dapat_dinilai"

    return {
        **common,
        "predicted_slot": predicted,
        "confidence": round(confidence, 4),
        "probabilities": probability_map,
        "slot_match": slot_match,
    }
