<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>PPSE Staging API</title>
    <style>
        body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f4f7f4; color: #18312c; font: 15px "Segoe UI", Arial, sans-serif; }
        main { width: min(620px, calc(100% - 40px)); padding: 30px; border: 1px solid #dce6dd; border-radius: 10px; background: white; }
        h1 { margin: 0 0 8px; color: #10563d; font-size: 25px; }
        p { color: #62746a; line-height: 1.6; }
        .badge { display: inline-block; padding: 5px 9px; border-radius: 20px; color: #785c21; background: #f9f0d9; font-size: 10px; font-weight: 700; letter-spacing: .08em; }
        a { color: #177451; font-weight: 600; }
        code { padding: 3px 6px; border-radius: 4px; background: #edf3ed; }
    </style>
</head>
<body>
<main>
    <span class="badge">PROTOTIPE LOKAL</span>
    <h1>PPSE staging API</h1>
    <p>API ini menyimpan catatan asesmen awal PPSE untuk pengembangan lokal. Ini bukan layanan resmi Kementerian Sosial dan tidak terhubung ke DTSEN atau SIKS-NG.</p>
    <p>Health check: <a href="{{ url('/api/health') }}">{{ url('/api/health') }}</a></p>
    <p>Jangan gunakan data penerima manfaat nyata atau membuka API ini ke jaringan publik.</p>
</main>
</body>
</html>
