# SnapMedia Downloader (TikTok & YouTube)

Aplikasi web downloader untuk **TikTok** (video MP4, slide foto, audio) dan **YouTube** (pilih kualitas video atau audio).

## Struktur file

- `index.html` - Landing page utama
- `tiktok.html` - TikTok Downloader (jalan langsung di browser lewat `tikwm.com`)
- `youtube.html` - YouTube Downloader (memakai backend `server.js` + `yt-dlp`)
- `server.js` - Server Node.js tanpa dependency npm tambahan
- `Dockerfile` - Konfigurasi deploy backend YouTube (Node 22 + `yt-dlp` + `ffmpeg`)

## Deploy Online (Netlify + Render Gratis)

### 1. Deploy Backend YouTube ke Render (Gratis, Docker)

1. Push proyek ini ke GitHub.
2. Buka [render.com](https://render.com) dan login dengan GitHub.
3. Pilih **New** > **Web Service** > pilih repository ini.
4. Pada bagian **Runtime / Language**, pilih **Docker**.
5. Pilih plan **Free**, lalu klik **Create Web Service**.
6. Setelah selesai deploy, salin URL backend kamu, misalnya:
   `https://nama-app-kamu.onrender.com`
7. Cek dengan membuka `https://nama-app-kamu.onrender.com/api/health` (harus tampil `{"ok":true,"ytdlp":true,"ffmpeg":true}`).

*(Alternatif lain yang mendukung Dockerfile: Railway atau Fly.io.)*

### 2. Hubungkan ke Frontend Netlify

1. Buka file `script.js`.
2. Cari bagian `YOUTUBE_API_BASE`, lalu isi dengan URL backend Render kamu:
   ```js
   const YOUTUBE_API_BASE = "https://nama-app-kamu.onrender.com";
   ```
3. Push perubahan ke GitHub — Netlify akan otomatis deploy ulang.

## Menjalankan Lokal

```powershell
pip install -U yt-dlp
node server.js
```

Lalu buka `http://127.0.0.1:3000`.
