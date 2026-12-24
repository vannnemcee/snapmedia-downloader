"use strict";

const BASE_URL = "https://api.apipedia.id/v1/dl";

function isSafeHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function detectSocialPlatform(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const host = parsed.hostname.toLowerCase();
    if (host === "instagram.com" || host.endsWith(".instagram.com")) {
      return "instagram";
    }
    if (
      host === "facebook.com" ||
      host.endsWith(".facebook.com") ||
      host === "fb.watch" ||
      host.endsWith(".fb.watch")
    ) {
      return "facebook";
    }
    if (
      host === "x.com" ||
      host.endsWith(".x.com") ||
      host === "twitter.com" ||
      host.endsWith(".twitter.com")
    ) {
      return "x";
    }
    return null;
  } catch {
    return null;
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
    const isImage = ["jpg", "jpeg", "png", "webp"].includes(ext);
    const isAudio =
      !isImage &&
      (f.resolution === "audio only" ||
        f.vcodec === "none" ||
        ext === "m4a" ||
        ext === "mp3" ||
        ext === "opus");

    const resText =
      typeof f.resolution === "string" && f.resolution && f.resolution !== "audio only"
        ? f.resolution
        : f.height
          ? `${f.height}p`
          : "";
    const size = formatBytes(f.filesize || f.filesize_approx);
    const baseLabel = isImage
      ? `Foto ${ext.toUpperCase()}`
      : isAudio
        ? `Audio ${ext.toUpperCase()}`
        : resText
          ? `${ext.toUpperCase()} ${resText}`
          : ext.toUpperCase();

    result.push({
      id: String(f.format_id || result.length + 1),
      kind: isImage ? "image" : isAudio ? "audio" : "video",
      ext,
      label: size ? `${baseLabel} (${size})` : baseLabel,
      note: isImage ? "Gambar" : isAudio ? "Suara saja" : "Video",
      url: f.url,
    });
  }

  return result;
}

function getEndpointCandidates(platform) {
  if (platform === "instagram") return [`${BASE_URL}/instagram/fetch`];
  if (platform === "facebook") return [`${BASE_URL}/facebook/fetch`];
  return [`${BASE_URL}/x/fetch`, `${BASE_URL}/twitter/fetch`];
}

function getPlatformLabel(platform) {
  if (platform === "instagram") return "Instagram";
  if (platform === "facebook") return "Facebook";
  return "X (Twitter)";
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(204, {});
  }

  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { error: "Method not allowed." });
  }

  const params = event.queryStringParameters || {};
  const apiKey = (process.env.APIPEDIA_SOCIAL_API_KEY || "").trim();

  if (params.health === "1") {
    return jsonResponse(200, {
      ok: true,
      configured: Boolean(apiKey),
    });
  }

  const targetUrl = (params.url || "").trim();
  const platform = detectSocialPlatform(targetUrl);
  if (!platform) {
    return jsonResponse(400, {
      error: "Tautan tidak valid. Gunakan URL dari Instagram, Facebook, atau X (Twitter).",
    });
  }

  if (!apiKey) {
    return jsonResponse(503, {
      error: "Layanan belum dikonfigurasi.",
    });
  }

  const endpoints = getEndpointCandidates(platform);
  let lastError = "Gagal mengambil media. Pastikan postingan bersifat publik lalu coba lagi.";
  let lastStatus = 502;

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ url: targetUrl }),
      });

      const payload = await res.json().catch(() => ({}));
      if (res.status === 404 && endpoints.length > 1) {
        continue;
      }

      if (!res.ok) {
        lastStatus = res.status >= 400 && res.status < 600 ? res.status : 502;
        if (res.status === 422) {
          lastError = "Konten privat, dihapus, atau tidak didukung.";
        }
        continue;
      }

      const data = payload && payload.data ? payload.data : payload;
      const formats = normalizeFormats(data.formats);

      if (formats.length === 0) {
        lastStatus = 422;
        lastError = "Format unduhan tidak ditemukan untuk postingan ini.";
        continue;
      }

      return jsonResponse(200, {
        platform,
        platformLabel: getPlatformLabel(platform),
        id: data.id || "",
        title: data.title || `Postingan ${getPlatformLabel(platform)}`,
        channel: data.channel || data.uploader || "",
        duration: Number(data.duration) || 0,
        thumbnail: isSafeHttpUrl(data.thumbnail) ? data.thumbnail : "",
        formats,
      });
    } catch (err) {
      console.error("Social fetch error:", err);
      lastStatus = 502;
      lastError = "Gagal terhubung ke layanan unduhan. Coba lagi beberapa saat.";
    }
  }

  return jsonResponse(lastStatus, { error: lastError });
};
