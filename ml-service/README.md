# PPSE document-slot helper

FastAPI service for local development experiments that classify synthetic/authorized documents by likely slot. It does not verify authenticity, extract identity fields, or decide PPSE eligibility. OCR text is held in process memory for the request and is not returned or stored by this service.

    py -m pip install -r requirements.txt
    py -m uvicorn main:app --host 127.0.0.1 --port 8010

Environment variables:

- TESSERACT_CMD — optional path to the Tesseract executable.
- OCR_LANG — Tesseract languages, default ind+eng.

Maximum upload is 10 MB. Do not send real identity documents to this prototype.
