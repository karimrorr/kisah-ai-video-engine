# KISAH AI CLOUD ENGINE

Fondasi awal website pembuat adegan cerita berbantuan AI. Versi ini menyediakan dashboard, formulir prompt, backend Node.js, dan endpoint server untuk meminta gambar dari Pollinations.

## Fitur pada versi 0.1

- Dashboard responsif untuk HP dan desktop.
- Formulir judul dan deskripsi adegan.
- Endpoint backend `POST /api/image`.
- Integrasi server-side dengan Pollinations Image API.
- Unduh gambar hasil generasi.
- Endpoint pemeriksaan server `GET /api/health`.

## Belum tersedia

- Generasi video MP4 dan animasi bergerak.
- Gerakan kamera sinematik yang benar-benar diterapkan ke video.
- Narator otomatis dan musik otomatis.
- Ekspor video 1080p.
- Sistem akun pengguna dan penyimpanan proyek permanen.

Fitur tersebut adalah tahap pengembangan berikutnya, bukan fitur aktif pada paket awal ini.

## Menjalankan secara lokal

Memerlukan Node.js 18 atau lebih baru.

```bash
npm install
```

Atur environment variable `POLLINATIONS_API_KEY` dengan secret key milikmu. Jangan menaruh secret key di file `public/`, HTML, JavaScript browser, atau repository GitHub.

Linux/macOS:

```bash
export POLLINATIONS_API_KEY="isi_secret_key_di_terminal"
npm start
```

Windows PowerShell:

```powershell
$env:POLLINATIONS_API_KEY="isi_secret_key_di_terminal"
npm start
```

Buka `http://localhost:3000`.

## Deploy ke Render

1. Unggah isi repository ini ke GitHub.
2. Di Render, pilih New > Web Service.
3. Hubungkan repository GitHub `kisah-ai-video-engine`.
4. Build Command: `npm install`.
5. Start Command: `npm start`.
6. Tambahkan Environment Variable:
   - `POLLINATIONS_API_KEY` = secret key dari akun Pollinations.
   - `POLLINATIONS_IMAGE_MODEL` = `black-forest-labs/flux.1-schnell`.
7. Deploy dan uji `/api/health`.

Jangan mengunggah `.env` atau secret key ke GitHub. Atur key hanya melalui Environment Variables di Render.

## Pollinations

API gambar menggunakan base URL `https://gen.pollinations.ai` dan autentikasi Bearer dari backend. Pembuatan gambar memerlukan API key yang valid dan dapat bergantung pada saldo, batas, izin model, dan ketentuan layanan saat digunakan.

Dokumentasi resmi: https://gen.pollinations.ai/

## Struktur proyek

```text
kisah-ai-video-engine/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── render.yaml
├── server.js
└── README.md
```
