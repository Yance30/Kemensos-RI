# React + Laravel + SQL Server + ML Target

## Status environment

- Windows 11 terdeteksi.
- ODBC SQL Server tersedia.
- SQL Server instance/servis aktif tidak terdeteksi.
- sqlcmd tidak terdeteksi.
- PHP SQLSRV/pdo_sqlsrv tidak terdeteksi.
- React, Laravel staging, dan FastAPI ML dapat berjalan secara terpisah.

## Arsitektur

```text
React
  -> Laravel API (auth, batch job, data, SQL Server)
  -> Python ML/OCR service
  -> SQL Server production
```

## ML service

```powershell
cd "d:\KEMENSOS RI\ml-service"
py -m uvicorn main:app --host 127.0.0.1 --port 8010
```

Health:

```text
http://127.0.0.1:8010/health
```

React proxy: `/ml-api`.

## SQL Server

Laravel belum dapat menjalankan koneksi produksi sampai:

1. SQL Server instance tersedia dan dapat diakses.
2. Database, login, dan permission disiapkan.
3. Microsoft ODBC driver dan PHP SQLSRV/pdo_sqlsrv terpasang.
4. `.env` Laravel mengarah ke instance tersebut.

Credential tidak boleh disimpan atau dikirim ke chat.

## Status model

Baseline saat ini dilatih dari data sintetis. Hasil sintetik tidak boleh dianggap performa PPSE nyata. Dataset real berlabel, field template, evaluasi holdout, dan review ganda masih diperlukan sebelum produksi.
