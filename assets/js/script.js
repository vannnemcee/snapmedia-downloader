const pageMode = document.body.dataset.page || "home";

const THEME_KEY = "snapmedia_theme";
const themeToggle = document.getElementById("themeToggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  const isDark = theme === "dark";
  if (isDark) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  if (themeMeta) {
    themeMeta.setAttribute("content", isDark ? "#141210" : "#f6f1e8");
  }
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"
    );
    themeToggle.setAttribute(
      "title",
      isDark ? "Mode terang" : "Mode gelap"
    );
  }
}

(function initTheme() {
  let saved = "";
  try {
    saved = localStorage.getItem(THEME_KEY) || "";
  } catch {
    saved = "";
  }
  if (saved === "dark" || saved === "light") {
    applyTheme(saved);
  } else if (
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    applyTheme("dark");
  } else {
    applyTheme("light");
  }
})();

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // abaikan jika storage diblokir
    }
  });
}

/* Subtle synthesized tactile click sound (Web Audio API, no audio files) */
let audioCtx = null;

function playClickSound(variant = "normal") {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    if (variant === "primary") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (variant === "theme") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } else {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.032);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  } catch {
    // abaikan jika audio tidak didukung
  }
}

document.addEventListener("pointerdown", (event) => {
  const target = event.target.closest("button, a[href], input[type='checkbox']");
  if (!target || target.disabled) return;
  if (target.id === "themeToggle") {
    playClickSound("theme");
  } else if (
    target.classList.contains("primary-btn") ||
    target.classList.contains("download-btn")
  ) {
    playClickSound("primary");
  } else {
    playClickSound("normal");
  }
});

const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
const mobileMenuLinks = document.querySelectorAll(".mobile-menu-link");

function setMobileMenuOpen(isOpen) {
  if (!mobileMenu || !menuToggle) return;
  mobileMenu.hidden = !isOpen;
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
}

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mobileMenu ? mobileMenu.hidden : false;
    setMobileMenuOpen(isOpen);
  });
}

mobileMenuLinks.forEach((link) => {
  link.addEventListener("click", () => setMobileMenuOpen(false));
});

function pulseClass(element, className) {
  if (!element) return;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  element.addEventListener(
    "animationend",
    () => element.classList.remove(className),
    { once: true }
  );
}

function initScrollReveals() {
  const targets = document.querySelectorAll(
    ".platform-card, .highlight-item, .info-band"
  );
  if (targets.length === 0) return;

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  targets.forEach((el, idx) => {
    el.classList.add("scroll-reveal");
    el.style.transitionDelay = `${Math.min(idx * 70, 210)}ms`;
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function initPaperTilt() {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (prefersReduced || !finePointer) return;

  document.querySelectorAll(".platform-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translate(${(x * 4).toFixed(1)}px, ${(y * 4).toFixed(1)}px) rotate(${(x * 1.6).toFixed(2)}deg)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

initScrollReveals();
initPaperTilt();

const SUPPORTED_PAGES = ["tiktok", "youtube", "instagram", "facebook", "x"];
const SOCIAL_PAGES = ["instagram", "facebook", "x"];
const PLATFORM_LABELS = {
  tiktok: "TikTok",
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X (Twitter)",
};

/* Shared downloader logic for all downloader pages */
if (SUPPORTED_PAGES.includes(pageMode)) {
  initDownloaderPage(pageMode);
} else {
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu && !mobileMenu.hidden) {
      setMobileMenuOpen(false);
      if (menuToggle) menuToggle.focus();
    }
  });
}

function initDownloaderPage(platform) {
  const form = document.getElementById("downloadForm");
  const urlInput = document.getElementById("urlInput");
  const inputWrap = document.getElementById("inputWrap");
  const urlHint = document.getElementById("urlHint");
  const pasteBtn = document.getElementById("pasteBtn");
  const clearBtn = document.getElementById("clearBtn");
  const submitBtn = document.getElementById("submitBtn");
  const btnLabel = submitBtn.querySelector(".btn-label");
  const spinner = submitBtn.querySelector(".spinner");
  const resultBox = document.getElementById("result");
  const serverStatus = document.getElementById("serverStatus");

  const historySection = document.getElementById("historySection");
  const navHistory = document.getElementById("navHistory");
  const mobileNavHistory = document.getElementById("mobileNavHistory");
  const historyList = document.getElementById("historyList");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");

  const lightbox = document.getElementById("lightbox");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxDownload = document.getElementById("lightboxDownload");

  const HISTORY_KEY = `media_downloader_history_${platform}_v1`;
  const MAX_HISTORY = 5;
  const YT_QUOTA_KEY = "media_downloader_yt_quota_v1";
  const YT_DAILY_LIMIT = 3;

  function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getYouTubeUsageToday() {
    try {
      const raw = localStorage.getItem(YT_QUOTA_KEY);
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.date === getTodayKey() && Number.isFinite(parsed.count)) {
        return Math.max(0, Math.floor(parsed.count));
      }
    } catch {
      // abaikan error storage
    }
    return 0;
  }

  function incrementYouTubeUsage() {
    const nextCount = getYouTubeUsageToday() + 1;
    try {
      localStorage.setItem(
        YT_QUOTA_KEY,
        JSON.stringify({ date: getTodayKey(), count: nextCount })
      );
    } catch {
      // abaikan error storage
    }
    updateQuotaBadge();
    return nextCount;
  }

  function getYouTubeRemaining() {
    return Math.max(0, YT_DAILY_LIMIT - getYouTubeUsageToday());
  }

  function updateQuotaBadge() {
    if (!serverStatus || platform !== "youtube") return;
    if (serverStatus.dataset.ready !== "1") return;
    const remaining = getYouTubeRemaining();
    serverStatus.hidden = false;
    if (remaining > 0) {
      serverStatus.dataset.state = "ready";
      serverStatus.textContent = `Layanan YouTube aktif · Sisa hari ini: ${remaining}/${YT_DAILY_LIMIT}`;
    } else {
      serverStatus.dataset.state = "warn";
      serverStatus.textContent = `Batas harian tercapai (0/${YT_DAILY_LIMIT}). Coba lagi besok.`;
    }
  }

  let lightboxState = {
    images: [],
    index: 0,
    baseId: "tiktok",
    lastFocus: null,
  };

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    urlInput.disabled = isLoading;
    pasteBtn.disabled = isLoading;
    clearBtn.disabled = isLoading;
    btnLabel.textContent = isLoading ? "Memproses..." : "Download";
    spinner.hidden = !isLoading;
  }

  function isSafeHttpUrl(value) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function getUrlPlatform(value) {
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
      const host = parsed.hostname.toLowerCase();
      if (host === "vm.tiktok.com" || host === "vt.tiktok.com") {
        return { platform: "tiktok", kind: "short" };
      }
      if (host === "tiktok.com" || host.endsWith(".tiktok.com")) {
        return { platform: "tiktok", kind: "standard" };
      }
      if (host === "youtu.be") {
        return { platform: "youtube", kind: "short" };
      }
      if (host === "youtube.com" || host.endsWith(".youtube.com")) {
        return { platform: "youtube", kind: "standard" };
      }
      if (host === "instagram.com" || host.endsWith(".instagram.com")) {
        return { platform: "instagram", kind: "standard" };
      }
      if (
        host === "facebook.com" ||
        host.endsWith(".facebook.com") ||
        host === "fb.watch" ||
        host.endsWith(".fb.watch")
      ) {
        return { platform: "facebook", kind: "standard" };
      }
      if (
        host === "x.com" ||
        host.endsWith(".x.com") ||
        host === "twitter.com" ||
        host.endsWith(".twitter.com")
      ) {
        return { platform: "x", kind: "standard" };
      }
      return null;
    } catch {
      return null;
    }
  }

  // Kosongkan ("") agar otomatis memilih:
  // - Netlify Function (/.netlify/functions/youtube) saat di-deploy online
  // - Server lokal (node server.js) saat dibuka di localhost:3000 / 127.0.0.1:3000
  const YOUTUBE_API_BASE = "";

  function isLocalServer() {
    return (
      (window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "localhost") &&
      window.location.port === "3000"
    );
  }

  function getApiBase() {
    if (YOUTUBE_API_BASE) {
      return YOUTUBE_API_BASE.replace(/\/+$/, "");
    }
    return isLocalServer() ? "" : "http://127.0.0.1:3000";
  }

  function useNetlifyFunction() {
    return (
      !YOUTUBE_API_BASE &&
      window.location.protocol === "https:" &&
      !isLocalServer()
    );
  }

  function makeCode(text) {
    const el = document.createElement("code");
    el.textContent = text;
    return el;
  }

  function updateInputFeedback() {
    const value = urlInput.value.trim();
    clearBtn.hidden = value.length === 0;

    if (!value) {
      inputWrap.dataset.state = "idle";
      urlHint.dataset.state = "idle";
      if (platform === "tiktok") {
        urlHint.replaceChildren(
          document.createTextNode("Mendukung "),
          makeCode("tiktok.com"),
          document.createTextNode(", "),
          makeCode("vt.tiktok.com"),
          document.createTextNode(" dan "),
          makeCode("vm.tiktok.com"),
          document.createTextNode(".")
        );
      } else if (platform === "instagram") {
        urlHint.replaceChildren(
          document.createTextNode("Mendukung tautan publik "),
          makeCode("instagram.com"),
          document.createTextNode(" (Reels dan postingan).")
        );
      } else if (platform === "facebook") {
        urlHint.replaceChildren(
          document.createTextNode("Mendukung tautan publik "),
          makeCode("facebook.com"),
          document.createTextNode(" dan "),
          makeCode("fb.watch"),
          document.createTextNode(".")
        );
      } else if (platform === "x") {
        urlHint.replaceChildren(
          document.createTextNode("Mendukung tautan publik "),
          makeCode("x.com"),
          document.createTextNode(" dan "),
          makeCode("twitter.com"),
          document.createTextNode(".")
        );
      } else {
        urlHint.replaceChildren(
          document.createTextNode("Mendukung "),
          makeCode("youtube.com"),
          document.createTextNode(" dan "),
          makeCode("youtu.be"),
          document.createTextNode(".")
        );
      }
      return;
    }

    const detected = getUrlPlatform(value);
    const currentLabel = PLATFORM_LABELS[platform] || platform;
    if (detected && detected.platform === platform) {
      inputWrap.dataset.state = "valid";
      urlHint.dataset.state = "valid";
      urlHint.textContent =
        platform === "tiktok" && detected.kind === "short"
          ? "Tautan pendek TikTok terdeteksi. Siap diunduh."
          : `Tautan ${currentLabel} terdeteksi. Siap diproses.`;
    } else if (detected && detected.platform !== platform) {
      const otherLabel = PLATFORM_LABELS[detected.platform] || detected.platform;
      inputWrap.dataset.state = "invalid";
      urlHint.dataset.state = "invalid";
      urlHint.textContent = `Ini tautan ${otherLabel}. Buka halaman ${otherLabel} untuk mengunduhnya.`;
    } else {
      inputWrap.dataset.state = "invalid";
      urlHint.dataset.state = "invalid";
      urlHint.textContent = `Bukan tautan ${currentLabel}. Salin URL lengkap dari tombol Bagikan.`;
    }
  }

  function createIcon(type) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "17");
    svg.setAttribute("height", "17");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    if (type === "error") {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "12");
      circle.setAttribute("r", "9");
      const line1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line1.setAttribute("d", "M12 8v5");
      const line2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line2.setAttribute("d", "M12 16h.01");
      svg.append(circle, line1, line2);
    } else if (type === "download") {
      const p1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p1.setAttribute("d", "M12 3v12");
      const p2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p2.setAttribute("d", "m7 10 5 5 5-5");
      const p3 = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p3.setAttribute("d", "M5 19h14");
      svg.append(p1, p2, p3);
    } else {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "12");
      circle.setAttribute("r", "9");
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", "M12 8v4l2.5 2.5");
      svg.append(circle, p);
    }

    return svg;
  }

  function showStatus(message, variant = "info") {
    resultBox.replaceChildren();
    const box = document.createElement("div");
    box.className = `status status-${variant} reveal`;
    box.setAttribute("role", variant === "error" ? "alert" : "status");
    box.append(createIcon(variant));

    const text = document.createElement("span");
    text.textContent = message;
    box.append(text);

    resultBox.append(box);
  }

  function formatDuration(seconds) {
    const total = Number(seconds);
    if (!Number.isFinite(total) || total <= 0) return "";
    const mins = Math.floor(total / 60);
    const secs = Math.floor(total % 60);
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function getImageExtension(url) {
    try {
      const path = new URL(url).pathname.toLowerCase();
      if (path.endsWith(".png")) return "png";
      if (path.endsWith(".webp")) return "webp";
      if (path.endsWith(".jpeg")) return "jpeg";
    } catch {
      // fallback ke jpg
    }
    return "jpg";
  }

  async function triggerFileDownload(fileUrl, filename, buttonEl) {
    const originalText = buttonEl.textContent;
    buttonEl.disabled = true;
    buttonEl.textContent = "Menyimpan...";

    try {
      const res = await fetch(fileUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
    } catch {
      window.open(fileUrl, "_blank", "noopener,noreferrer");
    } finally {
      buttonEl.disabled = false;
      buttonEl.textContent = originalText;
    }
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistory(entry) {
    const items = loadHistory().filter((item) => item.url !== entry.url);
    items.unshift(entry);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)));
    } catch {
      // abaikan jika storage penuh/diblokir
    }
    renderHistory();
  }

  function renderHistory() {
    const items = loadHistory();
    historyList.replaceChildren();
    historySection.hidden = items.length === 0;
    if (navHistory) navHistory.hidden = items.length === 0;
    if (mobileNavHistory) mobileNavHistory.hidden = items.length === 0;

    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "history-item";

      const meta = document.createElement("div");
      meta.className = "history-meta";

      const title = document.createElement("span");
      title.className = "history-title";
      title.textContent = item.title || item.url;

      const sub = document.createElement("span");
      sub.className = "history-sub";
      sub.textContent =
        item.kind === "photo"
          ? `Slide foto (${item.count})`
          : item.kind === "youtube"
            ? "YouTube"
            : item.kind === "social"
              ? item.label || "IG / FB / X"
              : "Video MP4";

      meta.append(title, sub);

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "history-open";
      openBtn.textContent = "Muat ulang";
      openBtn.addEventListener("click", () => {
        urlInput.value = item.url;
        updateInputFeedback();
        download();
        urlInput.scrollIntoView({ behavior: "smooth", block: "center" });
      });

      li.append(meta, openBtn);
      historyList.append(li);
    });
  }

  function resetToIdle() {
    urlInput.value = "";
    updateInputFeedback();
    resultBox.replaceChildren();
    urlInput.focus();
  }

  /* Lightbox (TikTok only) */
  function updateLightboxView() {
    if (!lightbox) return;
    const total = lightboxState.images.length;
    const current = lightboxState.index;
    lightboxCounter.textContent = `Foto ${current + 1} dari ${total}`;
    lightboxImg.src = lightboxState.images[current];
    lightboxImg.alt = `Pratinjau foto ${current + 1} dari ${total}`;
    lightboxPrev.disabled = current <= 0;
    lightboxNext.disabled = current >= total - 1;
    lightboxCaption.textContent = "Gunakan tombol panah kiri/kanan atau Esc untuk menutup.";
    lightboxDownload.disabled = false;
    lightboxDownload.textContent = "Unduh foto ini";
  }

  function openLightbox(images, index, baseId = "tiktok") {
    if (!lightbox) return;
    lightboxState = {
      images,
      index,
      baseId,
      lastFocus: document.activeElement,
    };
    updateLightboxView();
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lightboxState.lastFocus && typeof lightboxState.lastFocus.focus === "function") {
      lightboxState.lastFocus.focus();
    }
  }

  function stepLightbox(delta) {
    const next = lightboxState.index + delta;
    if (next < 0 || next >= lightboxState.images.length) return;
    lightboxState.index = next;
    updateLightboxView();
  }

  function buildPhotoGallery(container, { authorName, caption, images, baseId, audioUrl }) {
    container.replaceChildren();

    const wrap = document.createElement("div");
    wrap.className = "reveal";

    const header = document.createElement("div");
    header.className = "gallery-header";

    const titleRow = document.createElement("div");
    titleRow.className = "gallery-title-row";

    if (authorName) {
      const author = document.createElement("p");
      author.className = "preview-author";
      author.textContent = authorName;
      titleRow.append(author);
    }

    const count = document.createElement("p");
    count.className = "preview-meta";
    count.textContent = `${images.length} foto · Klik gambar untuk memperbesar`;
    titleRow.append(count);
    header.append(titleRow);

    const title = document.createElement("p");
    title.className = "preview-title";
    title.textContent = caption;
    header.append(title);

    const selected = new Set();
    const selBar = document.createElement("div");
    selBar.className = "selection-bar";

    const selInfo = document.createElement("span");
    selInfo.className = "selection-info";

    const selControls = document.createElement("div");
    selControls.className = "selection-controls";

    const toggleAllBtn = document.createElement("button");
    toggleAllBtn.type = "button";
    toggleAllBtn.className = "text-btn";

    const dlSelectedBtn = document.createElement("button");
    dlSelectedBtn.type = "button";
    dlSelectedBtn.className = "selection-dl-btn";

    const checkboxes = [];
    const cards = [];

    function syncSelectionUi() {
      const n = selected.size;
      selInfo.textContent = n > 0 ? `${n} foto dipilih` : "Belum ada foto dipilih";
      toggleAllBtn.textContent = n === images.length ? "Batal pilih semua" : "Pilih semua";
      dlSelectedBtn.disabled = n === 0;
      dlSelectedBtn.textContent = n > 0 ? `Unduh ${n} terpilih` : "Unduh terpilih";
    }

    toggleAllBtn.addEventListener("click", () => {
      const selectAll = selected.size !== images.length;
      selected.clear();
      checkboxes.forEach((cb, i) => {
        cb.checked = selectAll;
        cards[i].classList.toggle("is-selected", selectAll);
        if (selectAll) selected.add(i);
      });
      syncSelectionUi();
    });

    dlSelectedBtn.addEventListener("click", async () => {
      if (selected.size === 0) return;
      const indices = Array.from(selected).sort((a, b) => a - b);
      dlSelectedBtn.disabled = true;
      for (let i = 0; i < indices.length; i++) {
        const idx = indices[i];
        const imgUrl = images[idx];
        const ext = getImageExtension(imgUrl);
        dlSelectedBtn.textContent = `Menyimpan ${i + 1}/${indices.length}...`;
        await triggerFileDownload(imgUrl, `${baseId}-${idx + 1}.${ext}`, {
          disabled: false,
          textContent: "",
        });
      }
      syncSelectionUi();
    });

    selControls.append(toggleAllBtn, dlSelectedBtn);
    selBar.append(selInfo, selControls);

    const grid = document.createElement("div");
    grid.className = "photo-grid";

    images.forEach((imgUrl, index) => {
      const number = index + 1;
      const item = document.createElement("article");
      item.className = "photo-item";

      const frameBtn = document.createElement("button");
      frameBtn.type = "button";
      frameBtn.className = "photo-frame";
      frameBtn.setAttribute("aria-label", `Perbesar foto ${number}`);
      frameBtn.addEventListener("click", () => openLightbox(images, index, baseId));

      const img = document.createElement("img");
      img.src = imgUrl;
      img.alt = `Foto ${number} dari ${images.length}`;
      img.loading = "lazy";
      img.decoding = "async";
      frameBtn.append(img);

      const footer = document.createElement("div");
      footer.className = "photo-footer";

      const checkLabel = document.createElement("label");
      checkLabel.className = "photo-check";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.setAttribute("aria-label", `Pilih foto ${number}`);
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) selected.add(index);
        else selected.delete(index);
        item.classList.toggle("is-selected", checkbox.checked);
        pulseClass(item, "is-pop");
        syncSelectionUi();
      });
      const labelText = document.createElement("span");
      labelText.textContent = `Foto ${number}`;
      checkLabel.append(checkbox, labelText);

      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "photo-dl-btn";
      dlBtn.textContent = "Unduh";
      dlBtn.addEventListener("click", () => {
        const ext = getImageExtension(imgUrl);
        triggerFileDownload(imgUrl, `${baseId}-${number}.${ext}`, dlBtn);
      });

      footer.append(checkLabel, dlBtn);
      item.append(frameBtn, footer);
      grid.append(item);

      checkboxes.push(checkbox);
      cards.push(item);
    });

    syncSelectionUi();

    const actions = document.createElement("div");
    actions.className = "gallery-actions";

    if (audioUrl) {
      const audioLink = document.createElement("a");
      audioLink.className = "ghost-btn";
      audioLink.href = audioUrl;
      audioLink.target = "_blank";
      audioLink.rel = "noopener noreferrer";
      audioLink.download = `${baseId}-audio.mp3`;
      audioLink.textContent = "Unduh audio";
      actions.append(audioLink);
    }

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ghost-btn";
    resetBtn.textContent = "Tautan lain";
    resetBtn.addEventListener("click", resetToIdle);
    actions.append(resetBtn);

    const note = document.createElement("p");
    note.className = "gallery-note";
    note.textContent =
      "Jika browser membuka foto di tab baru, klik kanan (atau tekan lama di HP) lalu simpan gambar.";

    wrap.append(header, selBar, grid, actions, note);
    container.append(wrap);
  }

  function showTikTokVideo(data) {
    resultBox.replaceChildren();

    const card = document.createElement("div");
    card.className = "preview-card reveal";

    const mediaWrap = document.createElement("div");
    mediaWrap.className = "preview-media";

    const video = document.createElement("video");
    video.src = data.play;
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    if (data.cover && isSafeHttpUrl(data.cover)) {
      video.poster = data.cover;
    }
    mediaWrap.append(video);

    const details = document.createElement("div");
    details.className = "preview-details";

    const authorName =
      data.author && (data.author.unique_id || data.author.nickname)
        ? data.author.unique_id
          ? `@${data.author.unique_id}`
          : data.author.nickname
        : "";

    if (authorName) {
      const author = document.createElement("p");
      author.className = "preview-author";
      author.textContent = authorName;
      details.append(author);
    }

    const title = document.createElement("p");
    title.className = "preview-title";
    title.textContent = data.title ? data.title.trim() : "Video TikTok siap diunduh.";
    details.append(title);

    const durationText = formatDuration(data.duration);
    const meta = document.createElement("p");
    meta.className = "preview-meta";
    meta.textContent = durationText ? `Durasi ${durationText} · Format MP4` : "Format MP4";
    details.append(meta);

    const actions = document.createElement("div");
    actions.className = "preview-actions";

    if (isSafeHttpUrl(data.hdplay)) {
      const hdLink = document.createElement("a");
      hdLink.className = "download-btn";
      hdLink.href = data.hdplay;
      hdLink.target = "_blank";
      hdLink.rel = "noopener noreferrer";
      hdLink.download = data.id ? `tiktok-${data.id}-hd.mp4` : "tiktok-hd.mp4";
      hdLink.append(createIcon("download"), document.createTextNode("Unduh MP4 HD"));
      actions.append(hdLink);
    }

    const downloadLink = document.createElement("a");
    downloadLink.className = isSafeHttpUrl(data.hdplay) ? "secondary-btn" : "download-btn";
    downloadLink.href = data.play;
    downloadLink.target = "_blank";
    downloadLink.rel = "noopener noreferrer";
    downloadLink.download = data.id ? `tiktok-${data.id}.mp4` : "tiktok.mp4";
    downloadLink.append(
      createIcon("download"),
      document.createTextNode(isSafeHttpUrl(data.hdplay) ? "Unduh MP4 Standar" : "Unduh MP4")
    );

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ghost-btn";
    resetBtn.textContent = "Tautan lain";
    resetBtn.addEventListener("click", resetToIdle);

    actions.append(downloadLink, resetBtn);
    details.append(actions);

    card.append(mediaWrap, details);
    resultBox.append(card);
  }

  function showYouTubePreview(info, sourceUrl, apiBase) {
    resultBox.replaceChildren();

    const card = document.createElement("div");
    card.className = "yt-card reveal";

    const thumbWrap = document.createElement("div");
    thumbWrap.className = "yt-thumb";

    if (info.thumbnail && isSafeHttpUrl(info.thumbnail)) {
      const img = document.createElement("img");
      img.src = info.thumbnail;
      img.alt = info.title ? `Thumbnail ${info.title}` : "Thumbnail video YouTube";
      thumbWrap.append(img);
    }

    const details = document.createElement("div");
    details.className = "preview-details";

    if (info.channel) {
      const channel = document.createElement("p");
      channel.className = "preview-author";
      channel.textContent = info.channel;
      details.append(channel);
    }

    const title = document.createElement("p");
    title.className = "preview-title";
    title.textContent = info.title || "Video YouTube siap diunduh.";
    details.append(title);

    const durationText = formatDuration(info.duration);
    const meta = document.createElement("p");
    meta.className = "preview-meta";
    meta.textContent = durationText ? `YouTube · Durasi ${durationText}` : "YouTube";
    details.append(meta);

    const formats =
      Array.isArray(info.formats) && info.formats.length > 0
        ? info.formats
        : [{ id: "best", kind: "video", ext: "mp4", label: "Video terbaik" }];

    const formatRow = document.createElement("div");
    formatRow.className = "yt-format-row";

    const formatLabel = document.createElement("label");
    formatLabel.className = "yt-format-label";
    formatLabel.htmlFor = "ytFormatSelect";
    formatLabel.textContent = "Pilih kualitas / format";

    const select = document.createElement("select");
    select.id = "ytFormatSelect";
    select.className = "yt-select";

    formats.forEach((fmt, idx) => {
      const option = document.createElement("option");
      option.value = String(idx);
      option.textContent = fmt.note ? `${fmt.label} · ${fmt.note}` : fmt.label;
      select.append(option);
    });

    formatRow.append(formatLabel, select);
    details.append(formatRow);

    const actions = document.createElement("div");
    actions.className = "preview-actions";

    const downloadLink = document.createElement("a");
    downloadLink.className = "download-btn";
    downloadLink.append(createIcon("download"), document.createTextNode("Download"));

    function updateDownloadHref() {
      const chosen = formats[Number(select.value)] || formats[0];
      if (chosen.url && isSafeHttpUrl(chosen.url)) {
        downloadLink.href = chosen.url;
        downloadLink.target = "_blank";
        downloadLink.rel = "noopener noreferrer";
      } else {
        const params = new URLSearchParams({
          url: sourceUrl,
          formatId: chosen.id,
          ext: chosen.ext || "mp4",
          title: info.title || "youtube-video",
        });
        downloadLink.href = `${apiBase}/api/youtube/download?${params.toString()}`;
        downloadLink.removeAttribute("target");
      }
    }

    select.addEventListener("change", updateDownloadHref);
    updateDownloadHref();

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ghost-btn";
    resetBtn.textContent = "Tautan lain";
    resetBtn.addEventListener("click", resetToIdle);

    actions.append(downloadLink, resetBtn);
    details.append(actions);

    card.append(thumbWrap, details);
    resultBox.append(card);
  }

  async function fetchTikTok(url) {
    showStatus("Mengambil data postingan TikTok...", "info");
    const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;
    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const payload = await res.json();
    const data = payload && payload.data;

    if (data && Array.isArray(data.images)) {
      const safeImages = data.images.filter((item) => typeof item === "string" && isSafeHttpUrl(item));
      if (safeImages.length > 0) {
        const authorName =
          data.author && (data.author.unique_id || data.author.nickname)
            ? data.author.unique_id
              ? `@${data.author.unique_id}`
              : data.author.nickname
            : "";
        const audioUrl = isSafeHttpUrl(data.music)
          ? data.music
          : isSafeHttpUrl(data.play)
            ? data.play
            : "";

        buildPhotoGallery(resultBox, {
          authorName,
          caption: data.title ? data.title.trim() : "Slide foto TikTok siap diunduh.",
          images: safeImages,
          baseId: data.id ? `tiktok-${data.id}` : "tiktok",
          audioUrl,
        });

        saveHistory({
          url,
          title: data.title ? data.title.trim() : url,
          kind: "photo",
          count: safeImages.length,
        });
        return;
      }
    }

    if (data && isSafeHttpUrl(data.play)) {
      showTikTokVideo(data);
      saveHistory({
        url,
        title: data.title ? data.title.trim() : url,
        kind: "video",
        count: 1,
      });
    } else {
      showStatus(
        "Konten tidak ditemukan atau tautan tidak didukung. Pastikan postingan bersifat publik lalu coba lagi.",
        "error"
      );
    }
  }

  async function pollVidKrakenFromBrowser(jobId, sourceUrl, keySlot) {
    showStatus("Sedang memproses video YouTube...", "info");
    for (let attempt = 0; attempt < 25; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const slotParam = keySlot ? `&keySlot=${encodeURIComponent(keySlot)}` : "";
      const res = await fetch(
        `/.netlify/functions/youtube?pollJobId=${encodeURIComponent(jobId)}&url=${encodeURIComponent(sourceUrl)}${slotParam}`
      );
      const data = await res.json().catch(() => ({}));
      if (res.status === 200 && Array.isArray(data.formats)) {
        return data;
      }
      if (res.status !== 202) {
        throw new Error(data.error || "Gagal memproses video YouTube.");
      }
    }
    throw new Error("Waktu tunggu habis. Silakan coba lagi.");
  }

  async function fetchYouTube(url) {
    if (getYouTubeRemaining() <= 0) {
      showStatus(
        `Batas unduhan YouTube hari ini (${YT_DAILY_LIMIT}/${YT_DAILY_LIMIT}) sudah tercapai. Silakan coba lagi besok.`,
        "error"
      );
      return;
    }

    const netlifyMode = useNetlifyFunction();
    const apiBase = getApiBase();
    const endpoint = netlifyMode
      ? `/.netlify/functions/youtube?url=${encodeURIComponent(url)}`
      : `${apiBase}/api/youtube/info?url=${encodeURIComponent(url)}`;

    showStatus(
      netlifyMode
        ? "Mengambil info video YouTube..."
        : "Mengambil info video YouTube dari server lokal...",
      "info"
    );

    try {
      const res = await fetch(endpoint);
      let payload = await res.json().catch(() => ({}));

      if (res.status === 202 && payload.jobId) {
        payload = await pollVidKrakenFromBrowser(payload.jobId, url, payload.keySlot);
      } else if (!res.ok) {
        showStatus(payload.error || "Gagal mengambil info video YouTube.", "error");
        return;
      }

      showYouTubePreview(payload, url, apiBase);
      incrementYouTubeUsage();
      saveHistory({
        url,
        title: payload.title || url,
        kind: "youtube",
        count: 1,
      });
    } catch (err) {
      console.error(err);
      showStatus(
        netlifyMode
          ? (err && err.message) || "Gagal terhubung ke layanan YouTube. Coba muat ulang halaman."
          : "Server lokal belum berjalan. Jalankan `node server.js` di folder proyek lalu buka http://127.0.0.1:3000/youtube-downloader.html.",
        "error"
      );
    }
  }

  async function fetchSocial(url) {
    showStatus("Mengambil media...", "info");
    try {
      const res = await fetch(`/.netlify/functions/social?url=${encodeURIComponent(url)}`);
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        showStatus(payload.error || "Gagal mengambil media. Pastikan postingan bersifat publik.", "error");
        return;
      }
      showYouTubePreview(payload, url, "");
      saveHistory({
        url,
        title: payload.title || url,
        kind: "social",
        label: payload.platformLabel || "IG / FB / X",
        count: 1,
      });
    } catch (err) {
      console.error(err);
      showStatus("Gagal terhubung ke layanan unduhan. Coba lagi beberapa saat.", "error");
    }
  }

  async function checkSocialServer() {
    if (!serverStatus || !SOCIAL_PAGES.includes(platform)) return;
    const label = PLATFORM_LABELS[platform];
    try {
      const res = await fetch("/.netlify/functions/social?health=1");
      if (!res.ok) throw new Error("not ok");
      const data = await res.json();
      serverStatus.hidden = false;
      if (data.configured) {
        serverStatus.dataset.state = "ready";
        serverStatus.textContent = `Layanan ${label} aktif.`;
      } else {
        serverStatus.dataset.state = "warn";
        serverStatus.textContent = `Layanan ${label} belum dikonfigurasi.`;
      }
    } catch {
      serverStatus.hidden = false;
      serverStatus.dataset.state = "warn";
      serverStatus.textContent = `Layanan ${label} tersedia saat online di Netlify.`;
    }
  }

  async function checkYouTubeServer() {
    if (!serverStatus || platform !== "youtube") return;
    const netlifyMode = useNetlifyFunction();
    const apiBase = getApiBase();
    const healthUrl = netlifyMode
      ? "/.netlify/functions/youtube?health=1"
      : `${apiBase}/api/health`;

    try {
      const res = await fetch(healthUrl);
      if (!res.ok) throw new Error("not ok");
      const data = await res.json();
      serverStatus.hidden = false;
      if (data.provider === "apipedia" || data.provider === "vidkraken") {
        if (data.apipedia || data.vidkraken) {
          serverStatus.dataset.ready = "1";
          updateQuotaBadge();
        } else {
          serverStatus.dataset.ready = "0";
          serverStatus.dataset.state = "warn";
          serverStatus.textContent = "Layanan YouTube belum dikonfigurasi.";
        }
      } else if (data.ytdlp) {
        serverStatus.dataset.ready = "1";
        updateQuotaBadge();
      } else {
        serverStatus.dataset.state = "warn";
        serverStatus.textContent = "Server aktif, tetapi yt-dlp belum terpasang. Jalankan: pip install -U yt-dlp";
      }
    } catch {
      serverStatus.hidden = false;
      serverStatus.dataset.state = "warn";
      serverStatus.textContent = netlifyMode
        ? "Fungsi YouTube belum aktif. Pastikan sudah push netlify/functions/youtube.js."
        : "Server lokal belum aktif. Jalankan node server.js untuk mengunduh dari YouTube.";
    }
  }

  async function download() {
    const url = urlInput.value.trim();

    const label = PLATFORM_LABELS[platform] || platform;
    if (!url) {
      showStatus(`Masukkan tautan ${label} terlebih dahulu.`, "error");
      pulseClass(inputWrap, "is-shake");
      urlInput.focus();
      return;
    }

    const detected = getUrlPlatform(url);
    if (!detected) {
      showStatus(`Tautan tidak valid. Salin URL lengkap dari ${label}.`, "error");
      pulseClass(inputWrap, "is-shake");
      urlInput.focus();
      return;
    }

    if (detected.platform !== platform) {
      const otherLabel = PLATFORM_LABELS[detected.platform] || detected.platform;
      showStatus(`Ini tautan ${otherLabel}. Silakan buka halaman ${otherLabel}.`, "error");
      pulseClass(inputWrap, "is-shake");
      return;
    }

    setLoading(true);
    try {
      if (platform === "youtube") {
        await fetchYouTube(url);
      } else if (SOCIAL_PAGES.includes(platform)) {
        await fetchSocial(url);
      } else {
        await fetchTikTok(url);
      }
    } catch (err) {
      console.error(err);
      showStatus(
        "Gagal terhubung ke layanan pengunduh. Periksa koneksi internet lalu coba lagi.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    download();
  });

  urlInput.addEventListener("input", updateInputFeedback);

  clearBtn.addEventListener("click", () => {
    urlInput.value = "";
    updateInputFeedback();
    urlInput.focus();
  });

  pasteBtn.addEventListener("click", async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        urlInput.value = text.trim();
        updateInputFeedback();
        pulseClass(inputWrap, "is-pop");
        urlInput.focus();
      } else {
        showStatus("Clipboard masih kosong. Salin tautan terlebih dahulu.", "info");
      }
    } catch {
      showStatus(
        "Browser memblokir akses clipboard. Tempel tautan secara manual dengan Ctrl+V.",
        "error"
      );
      urlInput.focus();
    }
  });

  clearHistoryBtn.addEventListener("click", () => {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // abaikan
    }
    renderHistory();
  });

  if (lightbox) {
    lightboxBackdrop.addEventListener("click", closeLightbox);
    lightboxClose.addEventListener("click", closeLightbox);
    lightboxPrev.addEventListener("click", () => stepLightbox(-1));
    lightboxNext.addEventListener("click", () => stepLightbox(1));
    lightboxDownload.addEventListener("click", () => {
      const imgUrl = lightboxState.images[lightboxState.index];
      if (!imgUrl) return;
      const ext = getImageExtension(imgUrl);
      triggerFileDownload(
        imgUrl,
        `${lightboxState.baseId}-${lightboxState.index + 1}.${ext}`,
        lightboxDownload
      );
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu && !mobileMenu.hidden) {
      setMobileMenuOpen(false);
      if (menuToggle) menuToggle.focus();
      return;
    }
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });

  updateInputFeedback();
  renderHistory();
  checkYouTubeServer();
  checkSocialServer();
}
