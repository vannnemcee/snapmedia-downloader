"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn, execFile } = require("child_process");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function isYouTubeUrl(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === "youtube.com" ||
      host === "youtu.be" ||
      host.endsWith(".youtube.com")
    );
  } catch {
    return false;
  }
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function probeCommand(cmd, args) {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: 5000, windowsHide: true }, (err) => {
      resolve(!err);
    });
  });
}

async function resolveYtDlp() {
  if (await probeCommand("yt-dlp", ["--version"])) {
    return { cmd: "yt-dlp", baseArgs: [] };
  }
  if (await probeCommand("python", ["-m", "yt_dlp", "--version"])) {
    return { cmd: "python", baseArgs: ["-m", "yt_dlp"] };
  }
  return null;
}

async function hasFfmpeg() {
  return probeCommand("ffmpeg", ["-version"]);
}

function sanitizeFilename(name, fallback = "youtube-video") {
  const cleaned = String(name || "")
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return cleaned || fallback;
}

function formatBytes(bytes) {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) return "";
  const mb = num / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(num / 1024)} KB`;
}

function buildFormatOptions(info, ffmpegAvailable) {
  const raw = Array.isArray(info.formats) ? info.formats : [];
  const options = [];
  const seenHeights = new Set();

  // Combined MP4 formats (playable immediately without merging)
  const progressive = raw
    .filter(
      (f) =>
        f &&
        f.vcodec &&
        f.vcodec !== "none" &&
        f.acodec &&
        f.acodec !== "none" &&
        f.ext === "mp4" &&
        typeof f.format_id === "string"
    )
    .sort((a, b) => (b.height || 0) - (a.height || 0));

  for (const f of progressive) {
    const height = f.height || 0;
    if (seenHeights.has(height)) continue;
    seenHeights.add(height);
    const size = formatBytes(f.filesize || f.filesize_approx);
    const resLabel = height > 0 ? `MP4 ${height}p` : "MP4";
    options.push({
      id: f.format_id,
      kind: "video",
      ext: "mp4",
      label: size ? `${resLabel} (${size})` : resLabel,
      note: "Video + audio",
    });
  }

  // If ffmpeg is installed, offer higher-quality merged video+audio option
  if (ffmpegAvailable) {
    const heights = raw
      .filter((f) => f && f.vcodec && f.vcodec !== "none" && (f.height || 0) >= 1080)
      .map((f) => f.height || 0);
    const maxHeight = heights.length > 0 ? Math.max(...heights) : 0;
    if (maxHeight >= 1080 && !seenHeights.has(maxHeight)) {
      options.unshift({
        id: "best-mp4",
        kind: "video",
        ext: "mp4",
        label: `MP4 ${maxHeight}p (terbaik)`,
        note: "Digabung dengan ffmpeg",
      });
    }
  }

  // Fallback combined best if progressive list is empty
  if (options.length === 0) {
    options.push({
      id: "best",
      kind: "video",
      ext: "mp4",
      label: "Video terbaik",
      note: "Otomatis dari yt-dlp",
    });
  }

  // Audio-only option
  const audioOnly = raw
    .filter(
      (f) =>
        f &&
        (!f.vcodec || f.vcodec === "none") &&
        f.acodec &&
        f.acodec !== "none" &&
        typeof f.format_id === "string"
    )
    .sort((a, b) => (b.abr || 0) - (a.abr || 0));

  if (audioOnly.length > 0) {
    const bestAudio = audioOnly[0];
    const size = formatBytes(bestAudio.filesize || bestAudio.filesize_approx);
    const ext = bestAudio.ext === "m4a" || bestAudio.ext === "webm" ? bestAudio.ext : "m4a";
    options.push({
      id: bestAudio.format_id,
      kind: "audio",
      ext,
      label: size ? `Audio ${ext.toUpperCase()} (${size})` : `Audio ${ext.toUpperCase()}`,
      note: "Suara saja",
    });
  }

  return options;
}

async function handleYouTubeInfo(reqUrl, res) {
  const targetUrl = (reqUrl.searchParams.get("url") || "").trim();
  if (!isYouTubeUrl(targetUrl)) {
    sendJson(res, 400, { error: "Tautan YouTube tidak valid." });
    return;
  }

  const ytdlp = await resolveYtDlp();
  if (!ytdlp) {
    sendJson(res, 503, {
      error: "yt-dlp belum terpasang di komputer ini. Jalankan: pip install -U yt-dlp",
      code: "YTDLP_MISSING",
    });
    return;
  }

  const ffmpegAvailable = await hasFfmpeg();
  const args = [
    ...ytdlp.baseArgs,
    "--dump-single-json",
    "--no-playlist",
    "--no-warnings",
    "--",
    targetUrl,
  ];

  execFile(
    ytdlp.cmd,
    args,
    { timeout: 30000, maxBuffer: 25 * 1024 * 1024, windowsHide: true },
    (err, stdout, stderr) => {
      if (err) {
        const message = String(stderr || err.message || "").slice(0, 240);
        sendJson(res, 502, {
          error: "Gagal membaca info video YouTube. Pastikan video publik dan yt-dlp versi terbaru.",
          detail: message,
        });
        return;
      }

      try {
        const info = JSON.parse(stdout);
        const formats = buildFormatOptions(info, ffmpegAvailable);
        sendJson(res, 200, {
          id: info.id || "",
          title: info.title || "Video YouTube",
          channel: info.channel || info.uploader || "",
          duration: Number(info.duration) || 0,
          thumbnail: info.thumbnail || "",
          ffmpeg: ffmpegAvailable,
          formats,
        });
      } catch {
        sendJson(res, 502, { error: "Respons yt-dlp tidak dapat dibaca." });
      }
    }
  );
}

async function handleYouTubeDownload(req, reqUrl, res) {
  const targetUrl = (reqUrl.searchParams.get("url") || "").trim();
  const formatId = (reqUrl.searchParams.get("formatId") || "best").trim();
  const extRaw = (reqUrl.searchParams.get("ext") || "mp4").trim().toLowerCase();
  const titleRaw = reqUrl.searchParams.get("title") || "youtube-video";

  if (!isYouTubeUrl(targetUrl)) {
    sendJson(res, 400, { error: "Tautan YouTube tidak valid." });
    return;
  }

  if (!/^[a-zA-Z0-9_-]{1,24}$/.test(formatId)) {
    sendJson(res, 400, { error: "Parameter format tidak valid." });
    return;
  }

  const allowedExt = ["mp4", "m4a", "webm"];
  const safeExt = allowedExt.includes(extRaw) ? extRaw : "mp4";
  const safeName = sanitizeFilename(titleRaw);

  const ytdlp = await resolveYtDlp();
  if (!ytdlp) {
    sendJson(res, 503, {
      error: "yt-dlp belum terpasang. Jalankan: pip install -U yt-dlp",
    });
    return;
  }

  const formatSelector =
    formatId === "best-mp4"
      ? "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b"
      : formatId === "best"
        ? "b[ext=mp4]/b"
        : formatId;

  const args = [
    ...ytdlp.baseArgs,
    "--no-playlist",
    "--no-warnings",
    "-f",
    formatSelector,
    "-o",
    "-",
    "--",
    targetUrl,
  ];

  const contentType =
    safeExt === "m4a" ? "audio/mp4" : safeExt === "webm" ? "video/webm" : "video/mp4";

  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Disposition": `attachment; filename="${safeName}.${safeExt}"`,
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store",
  });

  const child = spawn(ytdlp.cmd, args, { windowsHide: true });
  child.stdout.pipe(res);

  child.on("error", () => {
    if (!res.headersSent) {
      sendJson(res, 500, { error: "Gagal menjalankan yt-dlp." });
    } else {
      res.end();
    }
  });

  child.on("close", (code) => {
    if (code !== 0 && !res.writableEnded) {
      res.end();
    }
  });

  req.on("close", () => {
    if (!child.killed) {
      child.kill();
    }
  });
}

function serveStatic(reqUrl, res) {
  let pathname = "/";
  try {
    pathname = decodeURIComponent(reqUrl.pathname);
  } catch {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }

  if (pathname === "/") pathname = "/index.html";
  const resolved = path.normalize(path.join(ROOT_DIR, pathname));

  if (!resolved.startsWith(ROOT_DIR + path.sep) && resolved !== path.join(ROOT_DIR, "index.html")) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  // Block hidden dotfiles like .git / .agents
  const relParts = path.relative(ROOT_DIR, resolved).split(path.sep);
  if (relParts.some((part) => part.startsWith("."))) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(resolved, (err, stats) => {
    if (err || !stats.isFile()) {
      // SPA fallback for clean routes like /tiktok-downloader
      if (!path.extname(pathname)) {
        const indexPath = path.join(ROOT_DIR, "index.html");
        res.writeHead(200, { "Content-Type": MIME_TYPES[".html"] || "text/html; charset=utf-8" });
        fs.createReadStream(indexPath).pipe(res);
        return;
      }
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    fs.createReadStream(resolved).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  if (req.method !== "GET") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }

  if (reqUrl.pathname === "/api/health") {
    const [ytdlp, ffmpeg] = await Promise.all([resolveYtDlp(), hasFfmpeg()]);
    sendJson(res, 200, {
      ok: true,
      ytdlp: Boolean(ytdlp),
      ffmpeg,
    });
    return;
  }

  if (reqUrl.pathname === "/api/youtube/info") {
    await handleYouTubeInfo(reqUrl, res);
    return;
  }

  if (reqUrl.pathname === "/api/youtube/download") {
    await handleYouTubeDownload(req, reqUrl, res);
    return;
  }

  serveStatic(reqUrl, res);
});

server.listen(PORT, HOST, () => {
  console.log(`Server berjalan di http://${HOST}:${PORT}`);
  console.log("Buka alamat tersebut di browser untuk memakai TikTok & YouTube Downloader.");
});
