// 1. Floating Ambient Particle Canvas (asli tidak diubah)
(function initParticles() {
  const canvas = document.getElementById("ambient-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let particles = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = Math.min(48, Math.max(20, Math.floor(width / 32)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.5,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      a: Math.random() * 0.35 + 0.08,
      ice: Math.random() > 0.25,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.ice
        ? `rgba(169, 214, 255, ${p.a})`
        : `rgba(220, 75, 75, ${p.a * 0.8})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  draw();
})();

// 2. Theme Toggle
const htmlEl = document.documentElement;
const themeToggleBtn = document.getElementById("themeToggleBtn");
const drawerThemeSwitch = document.getElementById("drawerThemeSwitch");
const drawerThemeText = document.getElementById("drawerThemeText");
const themeIcon = document.getElementById("themeIcon");

function applyTheme(theme) {
  htmlEl.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  if (drawerThemeText) drawerThemeText.textContent = isDark ? "Tema gelap" : "Tema terang";
  if (themeIcon) {
    themeIcon.innerHTML = isDark
      ? '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>'
      : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
  }
  try {
    localStorage.setItem("zam_theme_v2", theme);
  } catch {}
}

function toggleTheme() {
  applyTheme(htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark");
}

themeToggleBtn.addEventListener("click", toggleTheme);
drawerThemeSwitch.addEventListener("click", toggleTheme);
try {
  const saved = localStorage.getItem("zam_theme_v2");
  if (saved === "light" || saved === "dark") applyTheme(saved);
} catch {}

// 3. Sidebar Drawer
const drawer = document.getElementById("drawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const menuOpenBtn = document.getElementById("menuOpenBtn");
const menuCloseBtn = document.getElementById("menuCloseBtn");

function closeDrawer() {
  drawer.classList.remove("open");
  drawerBackdrop.classList.remove("open");
}

menuOpenBtn.addEventListener("click", () => {
  drawer.classList.add("open");
  drawerBackdrop.classList.add("open");
});
menuCloseBtn.addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);
document.querySelectorAll(".drawer-link").forEach((link) => {
  link.addEventListener("click", closeDrawer);
});

// 4. Typing Subtitle Animation
const phrases = [
  "Vibe coder & AI jailbreaker",
  "Creating beyond the usual.",
  "I build what I imagine."
];
const typingTextEl = document.getElementById("typingText");
let pIdx = 0;
let cIdx = phrases[0].length;
let deleting = true;

function tickTyping() {
  const phrase = phrases[pIdx];
  if (!deleting) {
    cIdx += 1;
    typingTextEl.textContent = phrase.slice(0, cIdx);
    if (cIdx >= phrase.length) {
      deleting = true;
      setTimeout(tickTyping, 1700);
      return;
    }
    setTimeout(tickTyping, 55);
  } else {
    cIdx -= 1;
    typingTextEl.textContent = phrase.slice(0, cIdx);
    if (cIdx <= 0) {
      deleting = false;
      pIdx = (pIdx + 1) % phrases.length;
      setTimeout(tickTyping, 320);
      return;
    }
    setTimeout(tickTyping, 32);
  }
}
setTimeout(tickTyping, 1600);

// 5. Load Projects (Supabase PostgreSQL REST -> projects.json -> localStorage)
const projectsGrid = document.getElementById("projectsGrid");
const projectCountBadge = document.getElementById("projectCountBadge");
const sheetBackdrop = document.getElementById("sheetBackdrop");
const sheetThumb = document.getElementById("sheetThumb");
const sheetTitle = document.getElementById("sheetTitle");
const sheetDomain = document.getElementById("sheetDomain");
const sheetDesc = document.getElementById("sheetDesc");
const sheetOpenLink = document.getElementById("sheetOpenLink");
const sheetCopyBtn = document.getElementById("sheetCopyBtn");
const sheetCloseBtn = document.getElementById("sheetCloseBtn");

let currentSheetUrl = "";

function sanitizeUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return "#";
  try {
    const parsed = new URL(raw);
    return (parsed.protocol === "https:" || parsed.protocol === "http:") ? parsed.href : "#";
  } catch {
    return "#";
  }
}

function sanitizeImageUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(raw)) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    return (parsed.protocol === "https:" || parsed.protocol === "http:") ? parsed.href : "";
  } catch {
    return "";
  }
}

if (window.top !== window.self) {
  try { window.top.location = window.self.location; } catch {}
}

function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[m]));
}

function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url || "";
  }
}

function openProjectSheet(p) {
  sheetTitle.textContent = p.name || "Proyek";
  sheetDomain.textContent = p.url ? `• ${getDomain(p.url)}` : "";
  sheetDesc.textContent = p.description || "Klik tombol di bawah untuk membuka tautan proyek.";
  const safeImg = sanitizeImageUrl(p.image);
  sheetThumb.innerHTML = safeImg
    ? `<img src="${escapeHtml(safeImg)}" alt="${escapeHtml(p.name)}" />`
    : "<span>✦</span>";
  currentSheetUrl = sanitizeUrl(p.url);
  sheetOpenLink.href = currentSheetUrl;
  sheetBackdrop.classList.add("open");
}

function closeSheet() {
  sheetBackdrop.classList.remove("open");
}

sheetCloseBtn.addEventListener("click", closeSheet);
sheetBackdrop.addEventListener("click", (e) => {
  if (e.target === sheetBackdrop) closeSheet();
});

sheetCopyBtn.addEventListener("click", () => {
  if (!currentSheetUrl || currentSheetUrl === "#") return;
  const fallback = () => {
    const ta = document.createElement("textarea");
    ta.value = currentSheetUrl;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    document.body.removeChild(ta);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(currentSheetUrl).catch(fallback);
  } else {
    fallback();
  }
  sheetCopyBtn.textContent = "Tersalin!";
  setTimeout(() => { sheetCopyBtn.textContent = "Salin link"; }, 1800);
});

function renderProjects(list) {
  projectCountBadge.textContent = list.length > 0 ? `• ${list.length} proyek` : "• Coming soon";
  if (!list || list.length === 0) {
    projectsGrid.innerHTML = '<div class="empty-projects">Belum ada proyek.</div>';
    return;
  }
  projectsGrid.innerHTML = "";
  list.forEach((p) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "project-card";
    const thumbHtml = p.image
      ? `<img src="${escapeHtml(sanitizeImageUrl(p.image))}" alt="${escapeHtml(p.name)}" />`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`;
    card.innerHTML = `
      <span class="project-thumb">${thumbHtml}</span>
      <div>
        <div class="project-title">${escapeHtml(p.name)}</div>
        ${p.description ? `<div class="project-sub">${escapeHtml(p.description)}</div>` : `<div class="project-sub">${escapeHtml(getDomain(p.url))}</div>`}
      </div>
    `;
    card.addEventListener("click", () => openProjectSheet(p));
    projectsGrid.appendChild(card);
  });
}

async function loadProjects() {
  const cfg = window.ZAM_CONFIG || {};
  const sbUrl = (cfg.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const sbKey = (cfg.SUPABASE_ANON_KEY || "").trim();
  const table = cfg.TABLE_NAME || "projects";

  if (sbUrl && sbKey) {
    try {
      const headers = { apikey: sbKey };
      if (sbKey.startsWith("eyJ")) {
        headers.Authorization = `Bearer ${sbKey}`;
      }
      const res = await fetch(`${sbUrl}/rest/v1/${table}?select=*&order=created_at.desc`, {
        headers,
        cache: "no-store"
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          renderProjects(data);
          return;
        }
      }
    } catch {}
  }

  try {
    const localRaw = localStorage.getItem("zam_projects_v1");
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        renderProjects(parsed);
        return;
      }
    }
  } catch {}

  try {
    const res = await fetch("projects.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        renderProjects(data);
        return;
      }
    }
  } catch {}

  renderProjects([]);
}

window.addEventListener("storage", (e) => {
  if (e.key === "zam_projects_v1") loadProjects();
});

loadProjects();

// 6. Cassette Tape Deck + Video Sound Control (Default ON)
const trendingPools = [
  [
    { query: "Astrid Jadikan Aku Yang Kedua", title: "Jadikan Aku Yang Kedua", artist: "Astrid" },
    { query: "Idgitaf Sedia Aku Sebelum Hujan", title: "Sedia Aku Sebelum Hujan", artist: "Idgitaf" },
    { query: "Raim Laode Dunia Yang Nanti", title: "Dunia Yang Nanti", artist: "Raim Laode" }
  ],
  [
    { query: "Beautiful Things Benson Boone", title: "Beautiful Things", artist: "Benson Boone" },
    { query: "Ada titik titik di ujung doa Sal Priadi", title: "Ada titik-titik di ujung doa", artist: "Sal Priadi" },
    { query: "Lose Control Teddy Swims", title: "Lose Control", artist: "Teddy Swims" },
    { query: "Too Sweet Hozier", title: "Too Sweet", artist: "Hozier" }
  ]
];

let currentPoolIndex = 0;
let tracks = [];
let activeTrackIndex = 0;
let isPlaying = false;
let usingFallbackSynth = false;
let soundEnabled = true;
let volumeLevel = 0.8;
let currentTime = 0;
let timerId = null;
let stepTimerId = null;
let stepIndex = 0;
let audioCtx = null;
let masterGain = null;

const bgVideo = document.getElementById("bgVideo");
const realAudio = document.getElementById("realAudio");
const playlistEl = document.getElementById("playlist");
const activeTrackTitleEl = document.getElementById("activeTrackTitle");
const cassetteTrackLabelEl = document.getElementById("cassetteTrackLabel");
const deckStatusEl = document.getElementById("deckStatus");
const statusDotEl = document.getElementById("statusDot");
const trackHintEl = document.getElementById("trackHint");
const playPauseBtn = document.getElementById("playPauseBtn");
const seekSlider = document.getElementById("seekSlider");
const currentTimeLabel = document.getElementById("currentTimeLabel");
const totalTimeLabel = document.getElementById("totalTimeLabel");
const reelLeft = document.getElementById("reelLeft");
const reelRight = document.getElementById("reelRight");
const eqBars = document.getElementById("eqBars");
const soundToggle = document.getElementById("soundToggle");
const soundText = document.getElementById("soundText");
const volSlider = document.getElementById("volSlider");
const volLabel = document.getElementById("volLabel");
const shuffleTrendBtn = document.getElementById("shuffleTrendBtn");
const apiStatus = document.getElementById("apiStatus");

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${s % 60 < 10 ? "0" : ""}${s % 60}`;
}

async function fetchTrendingFromApi(poolIdx) {
  apiStatus.textContent = "MEMUAT API...";
  const seeds = trendingPools[poolIdx % trendingPools.length];
  tracks = await Promise.all(
    seeds.map(async (item, idx) => {
      const fallback = {
        id: idx, num: String(idx + 1).padStart(2, "0"),
        title: item.title, artist: item.artist, artwork: "", previewUrl: "", duration: 30
      };
      try {
        const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(item.query)}&media=music&entity=song&limit=1`);
        if (!res.ok) return fallback;
        const data = await res.json();
        const hit = data && data.results && data.results[0];
        if (!hit || !hit.previewUrl) return fallback;
        return {
          id: idx, num: String(idx + 1).padStart(2, "0"),
          title: hit.trackName || item.title,
          artist: hit.artistName || item.artist,
          artwork: hit.artworkUrl100 || "",
          previewUrl: hit.previewUrl,
          duration: 30
        };
      } catch {
        return fallback;
      }
    })
  );
  const liveCount = tracks.filter((t) => Boolean(t.previewUrl)).length;
  apiStatus.textContent = liveCount > 0 ? `API LIVE · ${liveCount}/${tracks.length}` : "MODE SYNTH";
  activeTrackIndex = 0;
  renderPlaylist();
  updatePlayerUI();
  if (tracks[0] && tracks[0].previewUrl) realAudio.src = tracks[0].previewUrl;
}

function stopSynth() { if (stepTimerId) { clearInterval(stepTimerId); stepTimerId = null; } }
function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = volumeLevel * 0.45;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return true;
}

function startSynthFallback() {
  stopSynth();
  if (!ensureAudioContext()) return;
  usingFallbackSynth = true;
  const chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [130.81, 164.81, 196], [196, 246.94, 293.66]];
  const playBeat = () => {
    if (!isPlaying || !audioCtx || !masterGain) return;
    const t = audioCtx.currentTime + 0.02;
    const chord = chords[Math.floor(stepIndex / 4) % chords.length];
    if (stepIndex % 2 === 0) {
      const kick = audioCtx.createOscillator();
      const kg = audioCtx.createGain();
      kick.type = "sine";
      kick.frequency.setValueAtTime(140, t);
      kick.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      kg.gain.setValueAtTime(0.6, t);
      kg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      kick.connect(kg); kg.connect(masterGain);
      kick.start(t); kick.stop(t + 0.24);
    }
    if (stepIndex % 4 === 0) {
      chord.forEach((f) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "triangle"; osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
        osc.connect(g); g.connect(masterGain);
        osc.start(t); osc.stop(t + 1.25);
      });
    }
    stepIndex += 1;
  };
  playBeat();
  stepTimerId = setInterval(playBeat, 350);
}

function updateVideoSoundUI() {
  soundToggle.classList.toggle("active", soundEnabled);
  soundText.textContent = soundEnabled ? "SUARA ON" : "SUARA OFF";
  bgVideo.muted = !soundEnabled;
  bgVideo.volume = 1;
}

function updateDeckVolumeUI() {
  realAudio.volume = volumeLevel;
  realAudio.muted = volumeLevel === 0;
  if (masterGain && audioCtx) masterGain.gain.setTargetAtTime(volumeLevel * 0.45, audioCtx.currentTime, 0.03);
}

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    if (isPlaying) pauseActiveTrack();
    bgVideo.play().catch(() => {});
  }
  updateVideoSoundUI();
});

volSlider.addEventListener("input", (e) => {
  const val = Number(e.target.value);
  volumeLevel = Math.max(0, Math.min(1, val / 100));
  volLabel.textContent = `${val}%`;
  updateDeckVolumeUI();
});

realAudio.addEventListener("timeupdate", () => {
  if (usingFallbackSynth) return;
  currentTime = realAudio.currentTime || 0;
  const dur = Number.isFinite(realAudio.duration) && realAudio.duration > 0 ? realAudio.duration : 30;
  seekSlider.max = Math.floor(dur);
  seekSlider.value = Math.floor(currentTime);
  currentTimeLabel.textContent = formatTime(currentTime);
  totalTimeLabel.textContent = formatTime(dur);
});

realAudio.addEventListener("ended", () => {
  if (!usingFallbackSynth) selectTrack((activeTrackIndex + 1) % tracks.length, true);
});

function renderPlaylist() {
  playlistEl.innerHTML = "";
  tracks.forEach((track, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "track-item" + (idx === activeTrackIndex ? " active" : "");
    btn.innerHTML = `
      <span class="track-left">
        ${track.artwork ? `<img src="${escapeHtml(sanitizeImageUrl(track.artwork))}" alt="${escapeHtml(track.title)}" class="track-cover" />` : `<span class="track-num">${track.num}</span>`}
        <span style="min-width:0;">
          <span style="display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(track.title)}</span>
          <span class="track-artist">${escapeHtml(track.artist)}</span>
        </span>
      </span>
      <span class="track-dur">${track.previewUrl ? "LIVE" : "SYNTH"}</span>
    `;
    btn.addEventListener("click", () => selectTrack(idx, true));
    playlistEl.appendChild(btn);
  });
}

function updatePlayerUI() {
  const track = tracks[activeTrackIndex];
  if (!track) return;
  activeTrackTitleEl.textContent = track.title;
  cassetteTrackLabelEl.textContent = `${track.title} — ${track.artist}`.slice(0, 34);
  playPauseBtn.textContent = isPlaying ? "❚❚" : "▶";
  deckStatusEl.textContent = isPlaying ? (usingFallbackSynth ? "PLAYING SYNTH" : "NOW PLAYING") : "STANDBY";
  trackHintEl.textContent = isPlaying ? "PLAYING" : "PRESS PLAY";
  statusDotEl.classList.toggle("playing", isPlaying);
  reelLeft.classList.toggle("spinning", isPlaying);
  reelRight.classList.toggle("spinning", isPlaying);
  eqBars.classList.toggle("playing", isPlaying);
}

async function playActiveTrack() {
  const track = tracks[activeTrackIndex];
  if (!track) return;
  stopSynth(); stopTimer();
  isPlaying = true;
  soundEnabled = false;
  updateVideoSoundUI();
  updateDeckVolumeUI();
  if (track.previewUrl) {
    usingFallbackSynth = false;
    if (realAudio.src !== track.previewUrl) realAudio.src = track.previewUrl;
    try { await realAudio.play(); updatePlayerUI(); return; } catch {}
  }
  startSynthFallback();
  timerId = setInterval(() => {
    currentTime += 1;
    if (currentTime >= track.duration) { selectTrack((activeTrackIndex + 1) % tracks.length, true); return; }
    seekSlider.value = currentTime;
    currentTimeLabel.textContent = formatTime(currentTime);
  }, 1000);
  updatePlayerUI();
}

function pauseActiveTrack() {
  isPlaying = false;
  realAudio.pause();
  stopSynth(); stopTimer();
  updatePlayerUI();
}

function selectTrack(idx, autoPlay) {
  activeTrackIndex = idx;
  currentTime = 0; stepIndex = 0;
  renderPlaylist();
  if (autoPlay) playActiveTrack(); else pauseActiveTrack();
}

playPauseBtn.addEventListener("click", () => (isPlaying ? pauseActiveTrack() : playActiveTrack()));
seekSlider.addEventListener("input", (e) => {
  const val = Number(e.target.value) || 0;
  currentTime = val;
  if (!usingFallbackSynth && realAudio.src) realAudio.currentTime = val;
  currentTimeLabel.textContent = formatTime(val);
});
shuffleTrendBtn.addEventListener("click", async () => {
  pauseActiveTrack();
  currentPoolIndex = (currentPoolIndex + 1) % trendingPools.length;
  await fetchTrendingFromApi(currentPoolIndex);
});

(function tryPlayBgVideoDefaultOn() {
  soundEnabled = true;
  updateVideoSoundUI();
  const p = bgVideo.play();
  if (p && typeof p.then === "function") {
    p.catch(() => {
      bgVideo.muted = true;
      bgVideo.play().catch(() => {});
      const unlock = () => {
        if (soundEnabled && !isPlaying) {
          bgVideo.muted = false;
          bgVideo.play().catch(() => {});
          updateVideoSoundUI();
        }
      };
      document.addEventListener("pointerdown", unlock, { once: true });
      document.addEventListener("keydown", unlock, { once: true });
    });
  }
})();

// 7. WhatsApp Contact Form (tanpa email)
const waForm = document.getElementById("waForm");
const waMessage = document.getElementById("waMessage");
const formToast = document.getElementById("formToast");
const waNumber = (window.ZAM_CONFIG && window.ZAM_CONFIG.WHATSAPP_NUMBER) || "628816948387";

waForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = waMessage.value.trim();
  if (!msg) return;
  const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  formToast.textContent = "Membuka WhatsApp...";
  setTimeout(() => { formToast.textContent = ""; }, 2600);
});

// 8. Back to Top
const toTopBtn = document.getElementById("toTopBtn");
window.addEventListener("scroll", () => {
  toTopBtn.classList.toggle("show", window.scrollY > 260);
});
toTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

updateDeckVolumeUI();
fetchTrendingFromApi(currentPoolIndex);


// 9. Smooth Parallax Scroll Effect
(function initParallax() {
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bgGlow = document.querySelector(".bg-glow");
  const ambientCanvas = document.getElementById("ambient-canvas");
  const cards = Array.from(document.querySelectorAll("main .card"));
  const heroSection = document.getElementById("hero");

  if (!prefersReduced) {
    cards.forEach((card, i) => {
      if (i > 0) card.classList.add("parallax-reveal");
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
      cards.forEach((card) => {
        if (card.classList.contains("parallax-reveal")) io.observe(card);
      });
    } else {
      cards.forEach((card) => card.classList.add("in-view"));
    }

    let ticking = false;
    function updateParallax() {
      const y = window.scrollY || 0;
      const vh = window.innerHeight || 800;

      if (bgVideo) {
        bgVideo.style.transform = `translate3d(0, ${(y * 0.08).toFixed(1)}px, 0) scale(1.06)`;
      }
      if (bgGlow) {
        bgGlow.style.transform = `translate3d(0, ${(y * -0.14).toFixed(1)}px, 0)`;
      }
      if (ambientCanvas) {
        ambientCanvas.style.transform = `translate3d(0, ${(y * -0.06).toFixed(1)}px, 0)`;
      }
      if (heroSection) {
        heroSection.style.transform = `translate3d(0, ${(y * 0.05).toFixed(1)}px, 0)`;
      }

      cards.forEach((card) => {
        if (card === heroSection) return;
        const rect = card.getBoundingClientRect();
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const shift = Math.max(-18, Math.min(18, centerOffset * 20));
        if (card.classList.contains("in-view") || !card.classList.contains("parallax-reveal")) {
          card.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
        }
      });

      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
    updateParallax();
  }
})();
