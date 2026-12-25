<p align="center">
  <img src="assets/img/logo.svg" alt="Logo SnapMedia" width="88" height="88" />
</p>

<h1 align="center">SnapMedia Downloader</h1>

<p align="center">
  Aplikasi web downloader (Single Page App) untuk <strong>TikTok</strong> (video HD, standar, slide foto, audio), <strong>YouTube</strong> (pilih kualitas MP4/audio dengan batas harian 5 unduhan per browser), <strong>Instagram</strong>, <strong>Facebook</strong>, dan <strong>X (Twitter)</strong>.
</p>

<p align="center">
  <a href="https://snapmedia-downloader.netlify.app/"><strong>https://snapmedia-downloader.netlify.app/</strong></a>
</p>

## Struktur Folder

```text
.
├── index.html                  # Halaman utama (SPA - semua menu dirender lewat JS)
├── assets/
│   ├── css/
│   │   └── style.css           # Stylesheet utama (termasuk mode terang & gelap)
│   ├── img/
│   │   └── logo.svg            # Logo & favicon SnapMedia
│   └── js/
│       └── script.js           # Router SPA, suara klik, dan logika semua downloader
├── netlify/
│   └── functions/
│       ├── youtube.js          # Serverless function YouTube
│       └── social.js           # Serverless function Instagram, Facebook & X
├── server.js                   # Server Node.js lokal (tanpa dependency npm)
├── netlify.toml                # Konfigurasi deploy & redirect Netlify
├── DESIGN.md                   # Referensi sistem desain
└── LICENSE                     # Lisensi MIT
```

## Routing (Single Page App)

Semua halaman dikelola dari satu file `index.html` menggunakan History API (clean URL tanpa `#/`) di `assets/js/script.js`:
- `/` - Beranda
- `/tiktok-downloader` - TikTok Downloader
- `/youtube-downloader` - YouTube Downloader
- `/instagram-downloader` - Instagram Downloader
- `/facebook-downloader` - Facebook Downloader
- `/x-downloader` - X (Twitter) Downloader
- `/tentang` - Tentang SnapMedia & pembuat (`VetzDev`)

URL lama (`/tiktok`, `/youtube`, `/instagram`, `/facebook`, `/x`, `/about`, `*-downloader.html`) otomatis di-redirect (301) ke URL bersih lewat `netlify.toml`, dan akses langsung/refresh halaman didukung oleh SPA fallback di `netlify.toml` maupun `server.js`.

## API & Environment Variables

| Platform | Sumber API | Environment Variable di Netlify | Catatan |
|---|---|---|---|
| **TikTok** | `https://www.tikwm.com/api/` | *(Tidak perlu API key)* | Publik gratis, langsung dari browser (`&hd=1` untuk opsi HD & deteksi slide foto) |
| **YouTube** | [APIPedia](https://apipedia.id/docs/youtube-downloader) & [VidKraken](https://vidkraken.com/dashboard) | `APIPEDIA_API_KEY`, `VIDKRAKEN_API_KEY` | Token diambil di dashboard masing-masing |
| **Instagram, Facebook & X** | [APIPedia](https://apipedia.id/) | `APIPEDIA_SOCIAL_API_KEY` | Token dengan izin API Instagram Downloader, Facebook Downloader, dan X Downloader |

> **Penting:** Jangan pernah menaruh API key langsung di file HTML atau JavaScript. Simpan semua key di menu **Environment variables** pada dashboard Netlify dan centang **Contains secret values**.

## Menjalankan Mode Lokal

```powershell
pip install -U yt-dlp
node server.js
```

Lalu buka `http://127.0.0.1:3000`.

## Lisensi

Proyek ini menggunakan [MIT License](LICENSE).
