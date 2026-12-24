# SnapMedia Downloader

Aplikasi web downloader untuk **TikTok** (video HD, standar, slide foto, audio), **YouTube** (pilih kualitas MP4/audio dengan batas harian 3 unduhan per browser), **Instagram**, **Facebook**, dan **X (Twitter)**.

## Struktur Folder

```text
.
├── index.html                  # Landing page utama
├── tiktok-downloader.html      # Halaman TikTok Downloader
├── youtube-downloader.html     # Halaman YouTube Downloader
├── instagram-downloader.html   # Halaman Instagram Downloader
├── facebook-downloader.html    # Halaman Facebook Downloader
├── x-downloader.html           # Halaman X (Twitter) Downloader
├── assets/
│   ├── css/
│   │   └── style.css           # Stylesheet utama
│   └── js/
│       └── script.js           # Logika frontend semua halaman
├── netlify/
│   └── functions/
│       ├── youtube.js          # Serverless function YouTube (fallback otomatis)
│       └── social.js           # Serverless function Instagram, Facebook & X
├── server.js                   # Server Node.js lokal (tanpa dependency npm)
├── netlify.toml                # Konfigurasi deploy & redirect Netlify
├── Dockerfile                  # Konfigurasi Docker untuk backend YouTube (yt-dlp + ffmpeg)
├── DESIGN.md                   # Referensi sistem desain
└── LICENSE                     # Lisensi MIT
```

## API & Environment Variables

| Platform | Sumber API | Environment Variable di Netlify | Catatan |
|---|---|---|---|
| **TikTok** | `https://www.tikwm.com/api/` | *(Tidak perlu API key)* | Publik gratis, langsung dari browser (`&hd=1` untuk opsi HD & deteksi slide foto) |
| **YouTube** | [APIPedia](https://apipedia.id/docs/youtube-downloader) (utama) | `APIPEDIA_API_KEY` | Token diambil di console `apipedia.id` (kuota gratis harian) |
| **YouTube (cadangan 1)** | [VidKraken](https://vidkraken.com/dashboard) | `VIDKRAKEN_API_KEY` | Dipakai otomatis jika APIPedia gagal atau diblokir |
| **YouTube (cadangan 2)** | [VidKraken](https://vidkraken.com/dashboard) | `VIDKRAKEN_API_KEY_2` | Dipakai otomatis jika key cadangan 1 habis/error |
| **Instagram, Facebook & X** | [APIPedia](https://apipedia.id/) | `APIPEDIA_SOCIAL_API_KEY` | Token dengan izin API Instagram Downloader, Facebook Downloader, dan X Downloader |

> **Penting:** Jangan pernah menaruh API key langsung di file HTML atau JavaScript. Simpan semua key di menu **Environment variables** pada dashboard Netlify dan centang **Contains secret values**.

### Catatan Kuota & Keterbatasan
- Halaman YouTube menerapkan batas maksimal **3 unduhan per hari per browser** (disimpan di `localStorage` dan reset otomatis setiap ganti hari) agar kuota API tetap awet.
- Endpoint Instagram di APIPedia berbasis `yt-dlp`, jadi fokus utamanya adalah video/Reels (postingan foto tunggal atau carousel tanpa video bisa ditolak).
- Semua layanan hanya mendukung konten **publik**.

## Deploy Online di Netlify

1. Fork atau clone repository ini ke akun GitHub kamu.
2. Hubungkan repository ke [Netlify](https://www.netlify.com/).
   - `netlify.toml` sudah mengatur `publish = "."`, `functions = "netlify/functions"`, serta redirect otomatis dari URL lama (`/tiktok`, `/youtube`, `/instagram`, `/facebook`, `/x`) ke file `*-downloader.html`.
3. Masuk ke **Project configuration → Environment variables**, lalu tambahkan variable yang kamu butuhkan:
   - `APIPEDIA_API_KEY`
   - `VIDKRAKEN_API_KEY` *(opsional, cadangan 1)*
   - `VIDKRAKEN_API_KEY_2` *(opsional, cadangan 2)*
   - `APIPEDIA_SOCIAL_API_KEY`
4. Klik **Deploys → Trigger deploy → Deploy site**.

## Menjalankan Mode Lokal (Tanpa API Key untuk YouTube)

Jika ingin menjalankan proyek sendiri di komputer lokal (khususnya **YouTube** tanpa batas kuota API pihak ketiga), gunakan `server.js` + `yt-dlp`:

### Persiapan
- **Node.js** 18+ (disarankan 22+)
- **Python 3** dan **`yt-dlp`**:
  ```powershell
  pip install -U yt-dlp
  ```
- **`ffmpeg`** *(opsional, untuk menggabungkan video 1080p+ dengan audio)*:
  ```powershell
  winget install Gyan.FFmpeg
  ```

### Jalankan server
```powershell
node server.js
```

Lalu buka di browser:
- Landing page: `http://127.0.0.1:3000`
- TikTok: `http://127.0.0.1:3000/tiktok-downloader.html`
- YouTube: `http://127.0.0.1:3000/youtube-downloader.html`

> Saat berjalan lokal di `http://127.0.0.1:3000`, `assets/js/script.js` otomatis menggunakan `/api/youtube/*` dari `server.js`. Sementara di Netlify (HTTPS), halaman otomatis memakai `/.netlify/functions/youtube` dan `/.netlify/functions/social`.

## Deploy Backend Docker (Alternatif YouTube Online)

File `Dockerfile` juga tersedia jika suatu saat kamu ingin menjalankan `server.js` + `yt-dlp` + `ffmpeg` secara online di **Render**, **Railway**, atau **Fly.io**:

1. Deploy repository ini sebagai **Web Service** dengan runtime **Docker**.
2. Pastikan `https://<domain-backend>/api/health` mengembalikan `{"ok":true,"ytdlp":true,"ffmpeg":true}`.
3. Isi konstanta `YOUTUBE_API_BASE` di `assets/js/script.js` dengan URL backend tersebut, lalu push ke GitHub.

## Lisensi

Proyek ini menggunakan [MIT License](LICENSE).
