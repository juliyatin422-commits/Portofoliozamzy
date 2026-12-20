const PROJECT_STORAGE_KEY = "zam_projects_v1";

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

function saveProjectsToStorage(list) {
  try {
    localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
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
  return "https://" + trimmed;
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

  const cardsHtml = list
    .map((proj) => {
      const safeName = escapeHtml(proj.name || "Untitled Project");
      const safeUrl = escapeHtml(normalizeUrl(proj.url));
      const hasImg = Boolean(proj.image && String(proj.image).trim());
      const imgStyle = hasImg
        ? `style="background-image: url('${escapeHtml(proj.image)}');"`
        : "";
      return `
        <a
          href="${safeUrl}"
          target="_blank"
          rel="noopener noreferrer"
          class="project-box-card ${hasImg ? "has-image" : ""}"
          ${imgStyle}
        >
          <span class="project-box-overlay"></span>
          <span class="project-box-name">${safeName}</span>
          <span class="project-box-arrow" aria-hidden="true">↗</span>
        </a>
      `;
    })
    .join("");

  containerEl.innerHTML = `<div class="projects-grid">${cardsHtml}</div>`;
}
