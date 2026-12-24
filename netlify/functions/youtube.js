"use strict";

const APIPEDIA_FETCH_URL = "https://api.apipedia.id/v1/dl/youtube/fetch";
const VIDKRAKEN_DOWNLOAD_URL = "https://vidkraken.com/api/v2/download";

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

function normalizeApipediaFormats(rawFormats) {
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

function extractYouTubeId(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.toLowerCase() === "youtu.be") {
      return parsed.pathname.replace(/^\/+/, "").split("/")[0] || "";
    }
    return parsed.searchParams.get("v") || "";
  } catch {
    return "";
  }
}

function buildVidKrakenResult(data, sourceUrl) {
  const videoId = extractYouTubeId(sourceUrl);
  const ext = typeof data.actualFormat === "string" && data.actualFormat
    ? data.actualFormat.toLowerCase()
    : "mp4";
  const resText = data.format && data.format !== "audio" ? `${data.format}p` : "";
  const size = formatBytes(data.fileSize);
  const labelBase = data.format === "audio" ? `Audio ${ext.toUpperCase()}` : resText ? `${ext.toUpperCase()} ${resText}` : ext.toUpperCase();

  return {
    provider: "vidkraken",
    id: data.jobId || videoId,
    title: data.title || "Video YouTube siap diunduh",
    channel: data.author || data.channel || "",
    duration: Number(data.duration) || 0,
    thumbnail: isSafeHttpUrl(data.thumbnail)
      ? data.thumbnail
      : videoId
        ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
        : "",
    formats: [
      {
        id: String(data.format || "720"),
        kind: data.format === "audio" ? "audio" : "video",
        ext,
        label: size ? `${labelBase} (${size})` : labelBase,
        note: "Video YouTube",
        url: data.downloadUrl,
      },
    ],
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function tryApipedia(targetUrl, apiKey) {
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
    const msg =
      (payload && (payload.message || payload.error || (payload.data && payload.data.message))) ||
      `APIPedia error (${res.status}).`;
    return { ok: false, status: res.status, error: String(msg) };
  }

  const data = payload && payload.data ? payload.data : payload;
  const formats = normalizeApipediaFormats(data.formats);
  if (formats.length === 0) {
    return {
      ok: false,
      status: 422,
      error: "Format unduhan tidak ditemukan di APIPedia.",
    };
  }

  return {
    ok: true,
    data: {
      provider: "apipedia",
      id: data.id || "",
      title: data.title || "Video YouTube",
      channel: data.channel || data.uploader || "",
      duration: Number(data.duration) || 0,
      thumbnail: isSafeHttpUrl(data.thumbnail) ? data.thumbnail : "",
      formats,
    },
  };
}

async function pollVidKrakenJob(jobId, apiKey, sourceUrl = "") {
  if (!/^[a-zA-Z0-9_-]{4,80}$/.test(jobId)) {
    return { ok: false, status: 400, error: "ID job VidKraken tidak valid." };
  }

  const res = await fetch(`${VIDKRAKEN_DOWNLOAD_URL}/${encodeURIComponent(jobId)}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      error: String(data.error || data.message || `VidKraken poll error (${res.status}).`),
    };
  }

  if (data.status === "COMPLETED" && isSafeHttpUrl(data.downloadUrl)) {
    return { ok: true, completed: true, data: buildVidKrakenResult(data, sourceUrl) };
  }

  if (data.status === "FAILED" || data.status === "ERROR") {
    return {
      ok: false,
      status: 502,
      error: String(data.error || data.message || "VidKraken gagal memproses video ini."),
    };
  }

  return {
    ok: true,
    completed: false,
    data: {
      provider: "vidkraken",
      status: data.status || "PENDING",
      jobId,
      sourceUrl,
    },
  };
}

async function tryVidKraken(targetUrl, apiKey, format = "720") {
  const safeFormat = ["1080", "720", "480", "360", "audio"].includes(format)
    ? format
    : "720";

  const startRes = await fetch(VIDKRAKEN_DOWNLOAD_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      url: targetUrl,
      format: safeFormat,
    }),
  });

  const startData = await startRes.json().catch(() => ({}));
  if (!startRes.ok) {
    const msg = startData.error || startData.message || `VidKraken error (${startRes.status}).`;
    return { ok: false, status: startRes.status, error: String(msg) };
  }

  if (startData.status === "COMPLETED" && isSafeHttpUrl(startData.downloadUrl)) {
    return { ok: true, completed: true, data: buildVidKrakenResult(startData, targetUrl) };
  }

  const jobId = startData.jobId;
  if (!jobId) {
    return { ok: false, status: 502, error: "VidKraken tidak mengembalikan jobId." };
  }

  // Quick short poll inside function (stay well under Netlify's 10s free timeout)
  for (let i = 0; i < 3; i++) {
    await sleep(1200);
    const poll = await pollVidKrakenJob(jobId, apiKey, targetUrl);
    if (!poll.ok) return poll;
    if (poll.completed) return poll;
  }

  return {
    ok: true,
    completed: false,
    data: {
      provider: "vidkraken",
      status: "PENDING",
      jobId,
      sourceUrl: targetUrl,
    },
  };
}

function getVidKrakenKeys() {
  const keys = [];
  const k1 = (process.env.VIDKRAKEN_API_KEY || "").trim();
  const k2 = (process.env.VIDKRAKEN_API_KEY_2 || "").trim();
  if (k1) keys.push({ slot: 1, key: k1 });
  if (k2) keys.push({ slot: 2, key: k2 });
  return keys;
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(204, {});
  }

  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { error: "Method not allowed." });
  }

  const params = event.queryStringParameters || {};
  const apipediaKey = (process.env.APIPEDIA_API_KEY || "").trim();
  const vkKeys = getVidKrakenKeys();

  if (params.health === "1") {
    const hasAny = Boolean(apipediaKey || vkKeys.length > 0);
    return jsonResponse(200, {
      ok: true,
      provider: apipediaKey ? "apipedia" : vkKeys.length > 0 ? "vidkraken" : "none",
      configured: hasAny,
      apipedia: Boolean(apipediaKey),
      vidkraken: vkKeys.length > 0,
    });
  }

  // Continue polling an existing VidKraken job from the browser
  if (params.pollJobId) {
    if (vkKeys.length === 0) {
      return jsonResponse(503, { error: "Layanan YouTube belum dikonfigurasi." });
    }
    const requestedSlot = Number(params.keySlot) || 1;
    const matched = vkKeys.find((entry) => entry.slot === requestedSlot) || vkKeys[0];

    try {
      const sourceUrl = (params.url || "").trim();
      const poll = await pollVidKrakenJob(params.pollJobId.trim(), matched.key, sourceUrl);
      if (!poll.ok) {
        return jsonResponse(poll.status || 502, { error: poll.error });
      }
      if (!poll.completed) {
        poll.data.keySlot = matched.slot;
      }
      return jsonResponse(poll.completed ? 200 : 202, poll.data);
    } catch (err) {
      console.error("VidKraken poll error:", err);
      return jsonResponse(502, { error: "Gagal mengecek status video YouTube." });
    }
  }

  const targetUrl = (params.url || "").trim();
  if (!isYouTubeUrl(targetUrl)) {
    return jsonResponse(400, {
      error: "Tautan YouTube tidak valid. Gunakan URL dari youtube.com atau youtu.be.",
    });
  }

  if (!apipediaKey && vkKeys.length === 0) {
    return jsonResponse(503, {
      error: "Layanan YouTube belum dikonfigurasi.",
    });
  }

  let hasError = false;

  // 1. Primary: APIPedia
  if (apipediaKey) {
    try {
      const result = await tryApipedia(targetUrl, apipediaKey);
      if (result.ok) {
        return jsonResponse(200, result.data);
      }
      hasError = true;
    } catch (err) {
      console.error("APIPedia error:", err);
      hasError = true;
    }
  }

  // 2. Fallback chain: VIDKRAKEN_API_KEY, then VIDKRAKEN_API_KEY_2
  for (const entry of vkKeys) {
    try {
      const vkResult = await tryVidKraken(targetUrl, entry.key, params.format || "720");
      if (vkResult.ok) {
        if (!vkResult.completed) {
          vkResult.data.keySlot = entry.slot;
        }
        return jsonResponse(vkResult.completed ? 200 : 202, vkResult.data);
      }
      hasError = true;
    } catch (err) {
      console.error(`VidKraken slot ${entry.slot} error:`, err);
      hasError = true;
    }
  }

  return jsonResponse(502, {
    error: hasError
      ? "Gagal mengambil video YouTube saat ini. Coba lagi beberapa saat."
      : "Layanan YouTube belum tersedia.",
  });
};
