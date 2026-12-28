# Backend staging PPSE

API Laravel lokal untuk catatan asesmen awal PPSE. API menerima nama untuk catatan, wilayah, program terkait, jalur pemberdayaan, dan ringkasan kebutuhan 3A. API tidak menerima NIK atau file dokumen.

Jalankan Laravel staging sesuai petunjuk di README utama. Endpoint prototipe:

- GET /api/health
- GET /api/applications
- POST /api/applications
- PATCH /api/applications/{id}/status

Tidak ada autentikasi. API tidak boleh diekspos ke internet atau diisi data penerima manfaat nyata.
