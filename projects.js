// === KONFIGURASI DATABASE SQL (SUPABASE) ===
const SUPABASE_URL = "https://vwbbhxuyleesjtpezxet.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_DKiD1lsB5PIsUfZmZhfrWg_hTxexCL0";
// ============================================

const PROJECT_STORAGE_KEY = "zam_projects_v1";

function isSupabaseConfigured() {
  return Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL.startsWith("https://")
  );
}

function getSupabaseHeaders() {
  const headers = {
    "Content-Type": "application/json",
    apikey: SUPABASE_ANON_KEY,
  };
  if (SUPABASE_ANON_KEY.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

function loadProjectsFromStorage() {
  try {
    const raw = localStorage.getItem(PROJECT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function fetchProjects() {
  if (isSupabaseConfigured()) {
    const base = SUPABASE_URL.replace(/\/+$/, "");
    const res = await fetch(`${base}/rest/v1/projects?select=*&order=created_at.desc`, {
      headers: getSupabaseHeaders(),
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Gagal membaca database Supabase");
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  }
  return loadProjectsFromStorage();
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeUrl(url) {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "#";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return "#";
  return "https://" + trimmed;
}

function isSafeImageSrc(src) {
  const s = String(src || "").trim();
  if (!s) return false;
  return (
    /^https?:\/\/[^\s]+$/i.test(s) ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s)
  );
}

function renderProjectsGrid(containerEl, list) {
  if (!containerEl) return;
  if (!Array.isArray(list) || list.length === 0) {
    containerEl.innerHTML = `
      <div class="soon-pill">
        <span class="soon-text">PROJECTS COMING SOON.</span>
        <span class="lime-asterisk" aria-hidden="true">✳</span>
      </div>
    `;
    return;
  }

  containerEl.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "projects-grid";

  list.forEach((proj) => {
    const a = document.createElement("a");
    a.className = "project-box-card";
    const safeUrl = normalizeUrl(proj.url);
    a.href = safeUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";

    if (isSafeImageSrc(proj.image)) {
      const img = document.createElement("img");
      img.className = "project-box-img";
      img.src = String(proj.image).trim();
      img.alt = String(proj.name || "Project");
      img.loading = "lazy";
      a.appendChild(img);
    }

    const overlay = document.createElement("span");
    overlay.className = "project-box-overlay";
    a.appendChild(overlay);

    const nameSpan = document.createElement("span");
    nameSpan.className = "project-box-name";
    nameSpan.textContent = String(proj.name || "Untitled Project").slice(0, 80);
    a.appendChild(nameSpan);

    const arrow = document.createElement("span");
    arrow.className = "project-box-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    a.appendChild(arrow);

    grid.appendChild(a);
  });

  containerEl.appendChild(grid);
}
