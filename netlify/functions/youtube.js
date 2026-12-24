"use strict";

const APIPEDIA_FETCH_URL = "https://api.apipedia.id/v1/dl/youtube/fetch";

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

function isSafeHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function formatBytes(bytes) {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) return "";
  const mb = num / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(num / 1024)} KB`;
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(payload),
  };
}

function normalizeFormats(rawFormats) {
  if (!Array.isArray(rawFormats)) return [];

  const result = [];
  const seenUrls = new Set();

  for (const f of rawFormats) {
    if (!f || typeof f.url !== "string" || !isSafeHttpUrl(f.url)) continue;
    if (seenUrls.has(f.url)) continue;
    seenUrls.add(f.url);

    const ext = typeof f.ext === "string" && f.ext ? f.ext.toLowerCase() : "mp4";
    const isAudio =
      f.resolution === "audio only" ||
      f.vcodec === "none" ||
      ext === "m4a" ||
      ext === "mp3" ||
      ext === "opus";

    const resText =
      typeof f.resolution === "string" && f.resolution && f.resolution !== "audio only"
        ? f.resolution
        : f.height
          ? `${f.height}p`
          : "";
    const size = formatBytes(f.filesize || f.filesize_approx);
    const baseLabel = isAudio
      ? `Audio ${ext.toUpperCase()}`
      : resText
        ? `${ext.toUpperCase()} ${resText}`
        : ext.toUpperCase();

    result.push({
      id: String(f.format_id || result.length + 1),
      kind: isAudio ? "audio" : "video",
      ext,
      label: size ? `${baseLabel} (${size})` : baseLabel,
      note: isAudio ? "Suara saja" : f.acodec === "none" ? "Video saja" : "Video + audio",
      url: f.url,
    });
  }

  return result;
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(204, {});
  }

  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { error: "Method not allowed." });
  }

  const params = event.queryStringParameters || {};
  const apiKey = (process.env.APIPEDIA_API_KEY || "").trim();

  if (params.health === "1") {
    return jsonResponse(200, {
      ok: true,
      provider: "apipedia",
      configured: Boolean(apiKey),
    });
  }

  const targetUrl = (params.url || "").trim();
  if (!isYouTubeUrl(targetUrl)) {
    return jsonResponse(400, {
      error: "Tautan YouTube tidak valid. Gunakan URL dari youtube.com atau youtu.be.",
    });
  }

  if (!apiKey) {
    return jsonResponse(503, {
      error: "APIPEDIA_API_KEY belum diatur di Environment variables Netlify.",
    });
  }

  try {
    const res = await fetch(APIPEDIA_FETCH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ url: targetUrl }),
    });

    const payload = await res.json().catch(() => ({}));

    if (!res.ok) {
      const apiMsg =
        (payload && (payload.message || payload.error || (payload.data && payload.data.message))) ||
        "Gagal mengambil video dari APIPedia.";
      return jsonResponse(res.status >= 400 && res.status < 600 ? res.status : 502, {
        error: String(apiMsg),
      });
    }

    const data = payload && payload.data ? payload.data : payload;
    const formats = normalizeFormats(data.formats);

    if (formats.length === 0) {
      return jsonResponse(422, {
        error: "Format unduhan tidak ditemukan untuk video ini. Pastikan video bersifat publik.",
      });
    }

    return jsonResponse(200, {
      provider: "apipedia",
      id: data.id || "",
      title: data.title || "Video YouTube",
      channel: data.channel || data.uploader || "",
      duration: Number(data.duration) || 0,
      thumbnail: isSafeHttpUrl(data.thumbnail) ? data.thumbnail : "",
      formats,
    });
  } catch (err) {
    console.error("APIPedia error:", err);
    return jsonResponse(502, {
      error: "Gagal terhubung ke APIPedia. Coba lagi beberapa saat.",
    });
  }
};
