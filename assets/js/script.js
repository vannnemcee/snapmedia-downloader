/* ============================================================================
   SnapMedia Downloader - Single Page App (SPA)
   Routes: /, /tiktok-downloader, /youtube-downloader, /instagram-downloader, /facebook-downloader, /x-downloader, /tentang
   ============================================================================ */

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
    themeToggle.setAttribute("title", isDark ? "Mode terang" : "Mode gelap");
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

/* Mobile drawer menu (slides in from right to left) */
const menuToggle = document.getElementById("menuToggle");
const menuClose = document.getElementById("menuClose");
const mobileMenu = document.getElementById("mobileMenu");
const mobileDrawerBackdrop = document.getElementById("mobileDrawerBackdrop");
let mobileMenuCloseTimer = null;

function setMobileMenuOpen(isOpen) {
  if (!mobileMenu || !menuToggle) return;
  if (mobileMenuCloseTimer) {
    clearTimeout(mobileMenuCloseTimer);
    mobileMenuCloseTimer = null;
  }

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
  document.body.classList.toggle("is-drawer-open", isOpen);

  if (isOpen) {
    mobileMenu.hidden = false;
    requestAnimationFrame(() => {
      mobileMenu.classList.add("is-open");
    });
    if (menuClose) menuClose.focus({ preventScroll: true });
    return;
  }

  mobileMenu.classList.remove("is-open");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || mobileMenu.hidden) {
    mobileMenu.hidden = true;
    return;
  }
  mobileMenuCloseTimer = setTimeout(() => {
    mobileMenu.hidden = true;
    mobileMenuCloseTimer = null;
  }, 260);
}

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const isCurrentlyOpen = mobileMenu ? !mobileMenu.hidden && mobileMenu.classList.contains("is-open") : false;
    setMobileMenuOpen(!isCurrentlyOpen);
  });
}

if (menuClose) {
  menuClose.addEventListener("click", () => {
    setMobileMenuOpen(false);
    if (menuToggle) menuToggle.focus();
  });
}

if (mobileDrawerBackdrop) {
  mobileDrawerBackdrop.addEventListener("click", () => {
    setMobileMenuOpen(false);
  });
}

/* Interactive mouse spotlight on hero grid */
const canHoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeHeroBand = null;

function clearHeroSpotlight() {
  if (!activeHeroBand) return;
  activeHeroBand.classList.remove("is-pointer-active");
  activeHeroBand = null;
}

if (canHoverPointer.matches && !prefersReducedMotion.matches) {
  let heroRaf = null;
  let lastHeroEvent = null;

  document.addEventListener("pointermove", (event) => {
    const hero = event.target.closest(".hero-band");
    if (!hero) {
      clearHeroSpotlight();
      return;
    }
    if (activeHeroBand && activeHeroBand !== hero) {
      activeHeroBand.classList.remove("is-pointer-active");
    }
    activeHeroBand = hero;
    lastHeroEvent = event;
    if (heroRaf) return;
    heroRaf = requestAnimationFrame(() => {
      heroRaf = null;
      if (!activeHeroBand || !lastHeroEvent) return;
      const rect = activeHeroBand.getBoundingClientRect();
      const x = lastHeroEvent.clientX - rect.left;
      const y = lastHeroEvent.clientY - rect.top;
      activeHeroBand.style.setProperty("--mx", `${x.toFixed(1)}px`);
      activeHeroBand.style.setProperty("--my", `${y.toFixed(1)}px`);
      activeHeroBand.classList.add("is-pointer-active");
    });
  }, { passive: true });

  document.addEventListener("pointerleave", clearHeroSpotlight);
}

/* Lightbox (shared across route changes) */
const lightbox = document.getElementById("lightbox");
const lightboxBackdrop = document.getElementById("lightboxBackdrop");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxCounter = document.getElementById("lightboxCounter");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const lightboxDownload = document.getElementById("lightboxDownload");

let lightboxState = {
  images: [],
  index: 0,
  baseId: "tiktok",
  lastFocus: null,
};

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

/* Animation helpers */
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
    ".downloader-bar, .platform-card, .highlight-item, .info-band"
  );
  if (targets.length === 0) return;

  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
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
  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (reducedMotion || !finePointer) return;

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

/* Route metadata & view templates */
const PLATFORM_LABELS = {
  tiktok: "TikTok",
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X (Twitter)",
};

const SOCIAL_PAGES = ["instagram", "facebook", "x"];

const ROUTE_TITLES = {
  home: "SnapMedia Downloader",
  tiktok: "TikTok Downloader · SnapMedia Downloader",
  youtube: "YouTube Downloader · SnapMedia Downloader",
  instagram: "Instagram Downloader · SnapMedia Downloader",
  facebook: "Facebook Downloader · SnapMedia Downloader",
  x: "X (Twitter) Downloader · SnapMedia Downloader",
  about: "Tentang · SnapMedia Downloader",
};

const DOWNLOADER_META = {
  tiktok: {
    heading: "Download Video & Foto TikTok",
    label: "Tautan postingan TikTok",
    placeholder: "Tempel tautan video atau slide foto TikTok",
    highlights: [
      { title: "Video MP4", desc: "Pratinjau langsung di halaman dan tersedia opsi kualitas HD." },
      { title: "Slide Foto", desc: "Pilih satu per satu foto dari postingan slide atau centang beberapa sekaligus." },
      { title: "Audio MP3", desc: "Tersedia tautan unduh audio saat postingan slide menyertakan musik." },
    ],
    steps: [
      "Salin tautan video atau slide foto dari tombol Bagikan di TikTok.",
      "Tempel di kolom tautan di atas, lalu tekan Download.",
      "Simpan video MP4 (HD/Standar), centang slide foto, atau unduh audionya.",
    ],
    note: "Pengambilan konten memakai layanan pihak ketiga <code>tikwm.com</code>. Postingan yang diprivat atau dihapus tidak dapat diunduh.",
  },
  youtube: {
    heading: "Download Video YouTube",
    label: "Tautan video YouTube",
    placeholder: "Tempel tautan video YouTube di sini",
    highlights: [
      { title: "Pilih Kualitas", desc: "Pilih resolusi MP4 yang tersedia langsung dari metadata video." },
      { title: "Format Audio", desc: "Opsi unduh audio saja tersedia bila format suara disediakan oleh YouTube." },
      { title: "Online & Lokal", desc: "Siap dipakai langsung secara online atau lewat <code>node server.js</code> di lokal." },
    ],
    steps: [
      "Salin tautan video dari tombol Bagikan di YouTube.",
      "Tempel di kolom tautan di atas, lalu tekan Download.",
      "Pilih kualitas atau format audio yang tersedia, lalu unduh.",
    ],
    note: "Layanan diproses otomatis di server. Tautan unduhan bersifat sementara. Video privat tidak dapat diunduh.",
  },
  instagram: {
    heading: "Download Video Instagram",
    label: "Tautan postingan Instagram",
    placeholder: "Tempel tautan Reels atau postingan Instagram",
    highlights: [
      { title: "Reels & Video", desc: "Ambil video publik dari Reels maupun postingan feed Instagram." },
      { title: "Pilih Kualitas", desc: "Pilih format atau resolusi yang tersedia sebelum menyimpan file." },
      { title: "Tanpa Aplikasi", desc: "Bisa langsung digunakan dari browser di desktop maupun HP." },
    ],
    steps: [
      "Salin tautan Reels atau postingan publik dari Instagram.",
      "Tempel di kolom tautan di atas, lalu tekan Download.",
      "Pilih kualitas atau format yang tersedia, lalu simpan file.",
    ],
    note: "Hanya konten publik yang dapat diambil. Tautan unduhan bersifat sementara, jadi segera simpan setelah hasil muncul.",
  },
  facebook: {
    heading: "Download Video Facebook",
    label: "Tautan video Facebook",
    placeholder: "Tempel tautan facebook.com atau fb.watch",
    highlights: [
      { title: "Tautan Pendek", desc: "Mendukung URL penuh <code>facebook.com</code> maupun tautan pendek <code>fb.watch</code>." },
      { title: "Pilih Kualitas", desc: "Pilih resolusi MP4 yang tersedia langsung dari hasil pencarian." },
      { title: "Tanpa Aplikasi", desc: "Bisa langsung digunakan dari browser di desktop maupun HP." },
    ],
    steps: [
      "Salin tautan video publik dari Facebook.",
      "Tempel di kolom tautan di atas, lalu tekan Download.",
      "Pilih kualitas atau format yang tersedia, lalu simpan file.",
    ],
    note: "Hanya video publik yang dapat diambil. Tautan unduhan bersifat sementara, jadi segera simpan setelah hasil muncul.",
  },
  x: {
    heading: "Download Video X (Twitter)",
    label: "Tautan postingan X atau Twitter",
    placeholder: "Tempel tautan x.com atau twitter.com",
    highlights: [
      { title: "X & Twitter", desc: "Otomatis mengenali tautan dari <code>x.com</code> maupun <code>twitter.com</code>." },
      { title: "Pilih Kualitas", desc: "Pilih resolusi video yang tersedia langsung dari postingan publik." },
      { title: "Tanpa Aplikasi", desc: "Bisa langsung digunakan dari browser di desktop maupun HP." },
    ],
    steps: [
      "Salin tautan postingan video publik dari X (Twitter).",
      "Tempel di kolom tautan di atas, lalu tekan Download.",
      "Pilih kualitas atau format yang tersedia, lalu simpan file.",
    ],
    note: "Hanya postingan publik yang dapat diambil. Tautan unduhan bersifat sementara, jadi segera simpan setelah hasil muncul.",
  },
};

function renderHomeView() {
  return `
    <section class="hero-band hero-landing" aria-labelledby="page-title">
      <div class="hero-inner">
        <div class="hero-brand">
          <img
            src="/assets/img/logo.svg"
            alt="Logo SnapMedia"
            width="56"
            height="56"
            class="hero-logo"
          />
          <span class="hero-kicker">SnapMedia</span>
        </div>
        <h1 id="page-title">
          Pilih platform.<br />
          Download
          <span class="hl-underline">
            video.
            <svg viewBox="0 0 220 18" fill="none" aria-hidden="true" class="hl-stroke">
              <path d="M4 9.5C58 4.2 146 3.5 216 7.5" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" />
              <path d="M12 14.5C72 10.2 152 9.8 206 12.8" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
            </svg>
          </span>
        </h1>
        <p class="hero-lead">
          SnapMedia adalah alat unduh <strong>gratis</strong> langsung di browser. Video HD, slide foto TikTok, YouTube, Instagram, Facebook, dan X tanpa aplikasi tambahan.
        </p>
        <div class="hero-cta-row">
          <a href="/tiktok-downloader" class="primary-btn" data-route="tiktok">Buka TikTok Downloader</a>
          <a href="/youtube-downloader" class="ghost-btn hero-ghost-btn" data-route="youtube">Buka YouTube Downloader</a>
        </div>
      </div>
    </section>

    <div class="page">
      <div class="platforms-header">
        <h2 id="platforms-title">Pilih downloader</h2>
        <p>Lima platform siap dipakai langsung dari browser.</p>
      </div>

      <section class="platform-grid" aria-labelledby="platforms-title">
        <article class="platform-card">
          <div class="platform-card-top">
            <h2>TikTok</h2>
            <span class="platform-tag platform-tag-ready">HD &amp; Foto</span>
          </div>
          <p class="platform-desc">
            Unduh video MP4 (tersedia opsi HD), pilih foto slide satu per satu, atau simpan audionya.
          </p>
          <a href="/tiktok-downloader" class="primary-btn platform-btn" data-route="tiktok">Buka TikTok Downloader</a>
        </article>

        <article class="platform-card">
          <div class="platform-card-top">
            <h2>YouTube</h2>
            <span class="platform-tag">5 / hari</span>
          </div>
          <p class="platform-desc">
            Pilih resolusi video MP4 atau format audio dari tautan <code>youtube.com</code> dan <code>youtu.be</code>.
          </p>
          <a href="/youtube-downloader" class="secondary-btn platform-btn" data-route="youtube">Buka YouTube Downloader</a>
        </article>

        <article class="platform-card">
          <div class="platform-card-top">
            <h2>Instagram</h2>
            <span class="platform-tag platform-tag-ready">Online</span>
          </div>
          <p class="platform-desc">
            Simpan video Reels dan postingan publik dari tautan <code>instagram.com</code>.
          </p>
          <a href="/instagram-downloader" class="secondary-btn platform-btn" data-route="instagram">Buka Instagram Downloader</a>
        </article>

        <article class="platform-card">
          <div class="platform-card-top">
            <h2>Facebook</h2>
            <span class="platform-tag platform-tag-ready">Online</span>
          </div>
          <p class="platform-desc">
            Unduh video publik dari <code>facebook.com</code> maupun tautan pendek <code>fb.watch</code>.
          </p>
          <a href="/facebook-downloader" class="secondary-btn platform-btn" data-route="facebook">Buka Facebook Downloader</a>
        </article>

        <article class="platform-card">
          <div class="platform-card-top">
            <h2>X (Twitter)</h2>
            <span class="platform-tag platform-tag-ready">Online</span>
          </div>
          <p class="platform-desc">
            Ambil video publik dari tautan <code>x.com</code> atau <code>twitter.com</code>.
          </p>
          <a href="/x-downloader" class="secondary-btn platform-btn" data-route="x">Buka X Downloader</a>
        </article>
      </section>

      <section class="info-band" aria-label="Catatan penggunaan">
        <div class="info-primary">
          <h2>Cara mulai</h2>
          <ol class="steps">
            <li>Pilih platform yang ingin kamu unduh pada kartu di atas.</li>
            <li>Salin tautan postingan publik lalu tempel di kolom yang tersedia.</li>
            <li>Pilih kualitas atau file yang diinginkan lalu simpan.</li>
          </ol>
        </div>
        <div class="info-side">
          <h2>Catatan layanan</h2>
          <p>
            Hanya konten publik yang dapat diambil. Tautan unduhan bersifat sementara,
            jadi segera simpan file setelah hasil muncul.
          </p>
          <span class="meta-label">Tanpa akun</span>
        </div>
      </section>
    </div>
  `;
}

function renderAboutView() {
  return `
    <section class="hero-band" aria-labelledby="page-title">
      <a href="/" class="back-home-link" data-route="home">
        <span aria-hidden="true">&larr;</span>
        <span>Kembali ke Beranda</span>
      </a>
      <div class="hero-inner">
        <h1 id="page-title">Tentang SnapMedia</h1>
        <p class="hero-lead">
          Aplikasi web sederhana untuk mengunduh konten publik dari TikTok, YouTube, Instagram, Facebook, dan X langsung dari browser tanpa login.
        </p>
      </div>
    </section>

    <div class="page">
      <section class="about-grid" aria-label="Informasi pembuat dan proyek">
        <article class="platform-card">
          <div class="author-row">
            <img
              class="author-avatar"
              src="https://github.com/vannnemcee.png?size=160"
              alt="Foto profil GitHub VetzDev"
              width="72"
              height="72"
              loading="eager"
              decoding="async"
            />
            <div class="author-head">
              <h2>Dibuat oleh VetzDev</h2>
              <span class="author-handle">@vannnemcee</span>
            </div>
            <span class="platform-tag platform-tag-ready">Open Source</span>
          </div>
          <p class="platform-desc">
            SnapMedia Downloader dikembangkan oleh <strong>VetzDev</strong> sebagai proyek web terbuka berlisensi MIT.
            Kode sumber dapat dilihat, dipelajari, dan dijalankan sendiri baik secara online maupun lokal.
          </p>
          <div class="about-actions">
            <a href="https://github.com/vannnemcee" target="_blank" rel="noopener noreferrer" class="primary-btn">Profil GitHub</a>
            <a href="https://github.com/vannnemcee/snapmedia-downloader" target="_blank" rel="noopener noreferrer" class="secondary-btn">Lihat Repository</a>
          </div>
        </article>

        <article class="platform-card">
          <div class="platform-card-top">
            <h2>Platform yang didukung</h2>
            <span class="platform-tag">v1.0</span>
          </div>
          <ul class="platform-list">
            <li><strong>TikTok:</strong> video MP4 (tersedia opsi HD), slide foto satu per satu, dan audio.</li>
            <li><strong>YouTube:</strong> pilih kualitas MP4 atau audio dengan batas 5 unduhan per hari.</li>
            <li><strong>Instagram, Facebook &amp; X:</strong> unduh video publik langsung dari tautan postingan.</li>
          </ul>
          <a href="/" class="secondary-btn platform-btn" data-route="home">Kembali ke Beranda</a>
        </article>
      </section>

      <section class="info-band" aria-label="Catatan privasi dan lisensi">
        <div class="info-primary">
          <h2>Privasi &amp; penyimpanan</h2>
          <p>
            SnapMedia Downloader tidak meminta akun dan tidak menyimpan file media maupun tautan yang kamu tempel di server sendiri.
            Riwayat tautan terakhir hanya tersimpan secara lokal di browser kamu (<code>localStorage</code>) dan dapat dihapus kapan saja.
          </p>
        </div>
        <div class="info-side">
          <h2>Lisensi &amp; kode</h2>
          <p>
            Seluruh kode proyek dirilis di bawah lisensi MIT. Gunakan hanya untuk konten publik,
            milik pribadi, atau yang memiliki izin dari pemiliknya.
          </p>
          <span class="meta-label">MIT License · 2026</span>
        </div>
      </section>
    </div>
  `;
}

function renderDownloaderView(platform) {
  const meta = DOWNLOADER_META[platform];
  const label = PLATFORM_LABELS[platform];

  return `
    <section class="hero-band" aria-labelledby="page-title">
      <a href="/" class="back-home-link" data-route="home">
        <span aria-hidden="true">&larr;</span>
        <span>Kembali ke Beranda</span>
      </a>
      <div class="hero-inner">
        <h1 id="page-title">${meta.heading}</h1>

        <form id="downloadForm" class="downloader-bar" novalidate>
          <label class="sr-only" for="urlInput">${meta.label}</label>
          <div class="input-wrap" id="inputWrap">
            <input
              type="url"
              id="urlInput"
              name="urlInput"
              placeholder="${meta.placeholder}"
              autocomplete="off"
              spellcheck="false"
              inputmode="url"
              aria-describedby="urlHint"
            />
            <button type="button" id="clearBtn" class="icon-btn" title="Hapus tautan" aria-label="Hapus tautan" hidden>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
            <button type="button" id="pasteBtn" class="paste-btn" aria-label="Tempel tautan dari clipboard">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span>Tempel</span>
            </button>
            <button type="submit" id="submitBtn" class="primary-btn">
              <span class="btn-label">Download</span>
              <span class="spinner" aria-hidden="true" hidden></span>
            </button>
          </div>
        </form>

        <p class="hint" id="urlHint" data-state="idle"></p>
        ${platform !== "tiktok" ? '<p class="server-status" id="serverStatus" hidden></p>' : ""}
      </div>
    </section>

    <div class="page">
      <div class="result" id="result" aria-live="polite"></div>

      <section class="highlights" aria-label="Fitur ${label} Downloader">
        ${meta.highlights
          .map(
            (item) => `
          <div class="highlight-item">
            <h2>${item.title}</h2>
            <p>${item.desc}</p>
          </div>`
          )
          .join("")}
      </section>

      <section class="history-section" id="historySection" aria-label="Riwayat ${label}" hidden>
        <div class="history-header">
          <div>
            <h2>Riwayat lokal</h2>
            <p class="history-note">Tersimpan di browser ini saja.</p>
          </div>
          <button type="button" class="text-btn" id="clearHistoryBtn">Hapus riwayat</button>
        </div>
        <ul class="history-list" id="historyList"></ul>
      </section>

      <section class="info-band" aria-label="Panduan ${label} Downloader">
        <div class="info-primary">
          <h2>Cara pakai</h2>
          <ol class="steps">
            ${meta.steps.map((step) => `<li>${step}</li>`).join("")}
          </ol>
        </div>
        <div class="info-side">
          <h2>Catatan layanan</h2>
          <p>${meta.note}</p>
          <span class="meta-label">Tanpa akun</span>
        </div>
      </section>
    </div>
  `;
}

/* Downloader behavior */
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
  const historyList = document.getElementById("historyList");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");

  const HISTORY_KEY = `media_downloader_history_${platform}_v1`;
  const MAX_HISTORY = 5;
  const YT_QUOTA_KEY = "media_downloader_yt_quota_v1";
  const YT_DAILY_LIMIT = 5;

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
      // abaikan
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
      // abaikan
    }
    updateQuotaBadge();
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

  // Kosongkan ("") agar otomatis memakai Netlify Function saat online dan server.js di lokal port 3000.
  const YOUTUBE_API_BASE = "";

  function isLocalServer() {
    return (
      (window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "localhost") &&
      window.location.port === "3000"
    );
  }

  function getApiBase() {
    if (YOUTUBE_API_BASE) return YOUTUBE_API_BASE.replace(/\/+$/, "");
    return isLocalServer() ? "" : "http://127.0.0.1:3000";
  }

  function useNetlifyFunction() {
    return !YOUTUBE_API_BASE && window.location.protocol === "https:" && !isLocalServer();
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
      // abaikan
    }
    renderHistory();
  }

  function renderHistory() {
    const items = loadHistory();
    historyList.replaceChildren();
    historySection.hidden = items.length === 0;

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
              ? item.label || PLATFORM_LABELS[platform]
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

    wrap.append(header, selBar, grid, actions, note, createResultSupportNote());
    container.append(wrap);
  }

  function createResultSupportNote() {
    const bar = document.createElement("div");
    bar.className = "result-support-note";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "15");
    svg.setAttribute("height", "15");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML =
      '<path d="M17 8h1a4 4 0 1 1 0 8h-1" /><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" /><line x1="6" x2="6" y1="2" y2="4" /><line x1="10" x2="10" y1="2" y2="4" /><line x1="14" x2="14" y1="2" y2="4" />';

    const text = document.createElement("span");
    text.textContent = "Merasa terbantu? Monggo support-nya, Kak.";

    const link = document.createElement("a");
    link.href = "https://trakteer.id/VetzMC";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "result-support-link";
    link.textContent = "Dukung di Trakteer \u2192";

    bar.append(svg, text, link);
    return bar;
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
    details.append(actions, createResultSupportNote());

    card.append(mediaWrap, details);
    resultBox.append(card);
  }

  function showMediaPreview(info, sourceUrl, apiBase) {
    resultBox.replaceChildren();

    const card = document.createElement("div");
    card.className = "yt-card reveal";

    const thumbWrap = document.createElement("div");
    thumbWrap.className = "yt-thumb";

    if (info.thumbnail && isSafeHttpUrl(info.thumbnail)) {
      const img = document.createElement("img");
      img.src = info.thumbnail;
      img.alt = info.title ? `Thumbnail ${info.title}` : "Thumbnail media";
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
    title.textContent = info.title || "Media siap diunduh.";
    details.append(title);

    const durationText = formatDuration(info.duration);
    const meta = document.createElement("p");
    meta.className = "preview-meta";
    const platformName = info.platformLabel || PLATFORM_LABELS[platform];
    meta.textContent = durationText ? `${platformName} · Durasi ${durationText}` : platformName;
    details.append(meta);

    const formats =
      Array.isArray(info.formats) && info.formats.length > 0
        ? info.formats
        : [{ id: "best", kind: "video", ext: "mp4", label: "Video terbaik" }];

    const formatRow = document.createElement("div");
    formatRow.className = "yt-format-row";

    const formatLabel = document.createElement("label");
    formatLabel.className = "yt-format-label";
    formatLabel.htmlFor = "mediaFormatSelect";
    formatLabel.textContent = "Pilih kualitas / format";

    const select = document.createElement("select");
    select.id = "mediaFormatSelect";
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
          title: info.title || "video",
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
    details.append(actions, createResultSupportNote());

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

  async function pollYouTubeJob(jobId, sourceUrl, keySlot) {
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
        payload = await pollYouTubeJob(payload.jobId, url, payload.keySlot);
      } else if (!res.ok) {
        showStatus(payload.error || "Gagal mengambil info video YouTube.", "error");
        return;
      }

      showMediaPreview(payload, url, apiBase);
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
          : "Server lokal belum berjalan. Jalankan `node server.js` di folder proyek lalu buka http://127.0.0.1:3000/youtube-downloader.",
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
      showMediaPreview(payload, url, "");
      saveHistory({
        url,
        title: payload.title || url,
        kind: "social",
        label: payload.platformLabel || PLATFORM_LABELS[platform],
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
        ? "Fungsi YouTube belum aktif."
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

  updateInputFeedback();
  renderHistory();
  checkYouTubeServer();
  checkSocialServer();
}

/* SPA Router (History API clean URLs) */
const appRoot = document.getElementById("app");
const navLinks = document.querySelectorAll("[data-route]");

const ROUTE_PATHS = {
  home: "/",
  tiktok: "/tiktok-downloader",
  youtube: "/youtube-downloader",
  instagram: "/instagram-downloader",
  facebook: "/facebook-downloader",
  x: "/x-downloader",
  about: "/tentang",
};

function routeFromSegment(segment) {
  const clean = String(segment || "").trim().toLowerCase().replace(/^\/+|\/+$/g, "");
  if (!clean || clean === "home" || clean === "index.html") return "home";
  if (clean === "tiktok" || clean === "tiktok-downloader" || clean === "tiktok-downloader.html") return "tiktok";
  if (clean === "youtube" || clean === "youtube-downloader" || clean === "youtube-downloader.html") return "youtube";
  if (clean === "instagram" || clean === "instagram-downloader" || clean === "instagram-downloader.html") return "instagram";
  if (clean === "facebook" || clean === "facebook-downloader" || clean === "facebook-downloader.html") return "facebook";
  if (clean === "x" || clean === "twitter" || clean === "x-downloader" || clean === "x-downloader.html") return "x";
  if (clean === "about" || clean === "tentang" || clean === "about.html") return "about";
  return "home";
}

function parseRoute() {
  if (window.location.hash && window.location.hash.startsWith("#/")) {
    const hashRoute = routeFromSegment(window.location.hash.slice(2).split("?")[0]);
    const targetPath = ROUTE_PATHS[hashRoute] || "/";
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", targetPath);
    }
    return hashRoute;
  }
  return routeFromSegment(window.location.pathname);
}

function navigateTo(route, replace = false) {
  const targetPath = ROUTE_PATHS[route] || "/";
  const currentPath = window.location.pathname;
  if (window.history && window.history.pushState) {
    if (replace) {
      window.history.replaceState(null, "", targetPath);
    } else if (currentPath !== targetPath || window.location.hash) {
      window.history.pushState(null, "", targetPath);
    }
  }
  renderRoute();
}

function renderRoute() {
  const route = parseRoute();
  document.body.dataset.page = route;
  document.title = ROUTE_TITLES[route] || "SnapMedia Downloader";

  // Update active nav link states
  navLinks.forEach((link) => {
    if (link.classList.contains("nav-link") || link.classList.contains("mobile-menu-link")) {
      const isActive = link.dataset.route === route;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  });

  setMobileMenuOpen(false);
  closeLightbox();

  if (route === "home") {
    appRoot.innerHTML = renderHomeView();
  } else if (route === "about") {
    appRoot.innerHTML = renderAboutView();
  } else {
    appRoot.innerHTML = renderDownloaderView(route);
    initDownloaderPage(route);
  }

  initScrollReveals();
  initPaperTilt();
  window.scrollTo({ top: 0, behavior: "auto" });
}

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest("a[data-route]");
  if (!link) return;
  const route = link.dataset.route;
  if (!route || !ROUTE_PATHS[route]) return;
  event.preventDefault();
  navigateTo(route);
});

window.addEventListener("popstate", renderRoute);
renderRoute();
