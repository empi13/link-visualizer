(() => {
  const STORAGE_KEY = "empi_draft_links_v1";
  const config = window.EMPI_CONFIG || { name: "EMPI", avatarUrl: "", links: [] };
  const params = new URLSearchParams(window.location.search);
  const isEditMode = params.get("edit") === "1" || params.get("admin") === "1";

  const avatarSlot = document.getElementById("avatar-slot");
  const brandNameEl = document.getElementById("brand-name");
  const linksGrid = document.getElementById("links-grid");

  const manageBtn = document.getElementById("manage-toggle");
  const modal = document.getElementById("editor-modal");
  const modalClose = document.getElementById("modal-close");
  const addForm = document.getElementById("add-link-form");
  const resetBtn = document.getElementById("reset-links");
  const editorList = document.getElementById("editor-links-list");
  const copyConfigBtn = document.getElementById("copy-config");
  const downloadConfigBtn = document.getElementById("download-config");

  const ICONS = {
    soundcloud: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14v3M6 11v6M9 9v8M12 11v6M15.5 17H19a3 3 0 0 0 .4-5.97A4.5 4.5 0 0 0 11 9.5"/></svg>`,
    spotify: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 10.2c2.7-.8 5.8-.6 8.3.6M8.7 13.2c2.2-.6 4.6-.4 6.6.6M9.5 16c1.6-.4 3.3-.2 4.8.5"/></svg>`,
    applemusic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17V6l10-2v11"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="17" cy="15.5" r="2.5"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><polygon points="10,9.5 15.5,12 10,14.5" fill="currentColor" stroke="none"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/></svg>`,
    tiktok: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4v10.5a4 4 0 1 1-3-3.87"/><path d="M14 4a5 5 0 0 0 5 5"/></svg>`,
    bandcamp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><polygon points="4,17 9,7 20,7 15,17"/></svg>`,
    music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
    link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`
  };

  const ARROW_ICON = `<svg class="link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>`;

  function isSafeUrl(rawUrl) {
    try {
      const parsed = new URL(String(rawUrl), window.location.href);
      return parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:";
    } catch (_) {
      return false;
    }
  }

  function cloneDefaultLinks() {
    return (Array.isArray(config.links) ? config.links : []).map((item) => ({ ...item }));
  }

  function loadLinks() {
    if (!isEditMode) {
      return cloneDefaultLinks();
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // Fallback silenzioso ai link di config.js
    }
    return cloneDefaultLinks();
  }

  function saveDraftLinks(links) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
    } catch (_) {
      // Ignora errori storage in contesti privati
    }
  }

  let currentLinks = loadLinks();

  if (isEditMode) {
    manageBtn.hidden = false;
  }

  function renderProfile() {
    const brandName = config.name || "EMPI";
    brandNameEl.textContent = brandName;

    if (config.avatarUrl) {
      const placeholderMarkup = avatarSlot.innerHTML;
      avatarSlot.classList.add("has-image");
      avatarSlot.innerHTML = "";
      const img = document.createElement("img");
      img.src = config.avatarUrl;
      img.alt = `${brandName} immagine profilo`;
      img.loading = "eager";
      img.decoding = "async";
      img.onerror = () => {
        avatarSlot.classList.remove("has-image");
        avatarSlot.innerHTML = placeholderMarkup;
      };
      avatarSlot.appendChild(img);
    }
  }

  function renderLinks() {
    linksGrid.innerHTML = "";

    currentLinks.forEach((item) => {
      if (!item || !item.title || !isSafeUrl(item.url)) return;

      const li = document.createElement("li");
      li.className = `link-item${item.featured ? " is-featured" : ""}`;

      const anchor = document.createElement("a");
      anchor.className = "link-card";
      anchor.href = item.url;
      if (!String(item.url).startsWith("mailto:")) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      }

      const left = document.createElement("div");
      left.className = "link-left";

      const iconBox = document.createElement("span");
      iconBox.className = "link-icon-box";
      iconBox.innerHTML = ICONS[item.icon] || ICONS.link;

      const textWrap = document.createElement("span");
      textWrap.className = "link-text";

      const titleEl = document.createElement("span");
      titleEl.className = "link-title";
      titleEl.textContent = item.title;
      textWrap.appendChild(titleEl);

      if (item.subtitle) {
        const subtitleEl = document.createElement("span");
        subtitleEl.className = "link-subtitle";
        subtitleEl.textContent = item.subtitle;
        textWrap.appendChild(subtitleEl);
      }

      left.appendChild(iconBox);
      left.appendChild(textWrap);

      anchor.appendChild(left);
      anchor.insertAdjacentHTML("beforeend", ARROW_ICON);

      li.appendChild(anchor);
      linksGrid.appendChild(li);
    });
  }

  function buildConfigSource() {
    const payload = {
      name: config.name || "EMPI",
      description: config.description || "EMPI — Music Producer. Tutti i link ufficiali e le ultime uscite.",
      avatarUrl: config.avatarUrl || "",
      links: currentLinks
    };
    return `/**\n * EMPI — Configurazione Sito Ufficiale\n * Aggiorna questo file (o usa ?edit=1 e scarica config.js) prima di fare push su GitHub.\n */\nwindow.EMPI_CONFIG = ${JSON.stringify(payload, null, 2)};\n`;
  }

  function renderEditorList() {
    editorList.innerHTML = "";

    currentLinks.forEach((item, index) => {
      const li = document.createElement("li");
      li.className = "editor-item";

      const info = document.createElement("div");
      info.className = "editor-item-info";

      const title = document.createElement("div");
      title.className = "editor-item-title";
      title.textContent = item.title;

      const url = document.createElement("div");
      url.className = "editor-item-url";
      url.textContent = item.url;

      info.appendChild(title);
      info.appendChild(url);

      const controls = document.createElement("div");
      controls.className = "editor-controls";

      const upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "mini-btn";
      upBtn.textContent = "↑";
      upBtn.title = "Sposta su";
      upBtn.disabled = index === 0;
      upBtn.addEventListener("click", () => {
        if (index === 0) return;
        const [moved] = currentLinks.splice(index, 1);
        currentLinks.splice(index - 1, 0, moved);
        saveDraftLinks(currentLinks);
        renderLinks();
        renderEditorList();
      });

      const downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.className = "mini-btn";
      downBtn.textContent = "↓";
      downBtn.title = "Sposta giù";
      downBtn.disabled = index === currentLinks.length - 1;
      downBtn.addEventListener("click", () => {
        if (index >= currentLinks.length - 1) return;
        const [moved] = currentLinks.splice(index, 1);
        currentLinks.splice(index + 1, 0, moved);
        saveDraftLinks(currentLinks);
        renderLinks();
        renderEditorList();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-btn";
      delBtn.textContent = "Rimuovi";
      delBtn.addEventListener("click", () => {
        currentLinks.splice(index, 1);
        saveDraftLinks(currentLinks);
        renderLinks();
        renderEditorList();
      });

      controls.appendChild(upBtn);
      controls.appendChild(downBtn);
      controls.appendChild(delBtn);

      li.appendChild(info);
      li.appendChild(controls);
      editorList.appendChild(li);
    });
  }

  function openModal() {
    manageBtn.hidden = false;
    renderEditorList();
    modal.hidden = false;
    document.getElementById("input-title").focus();
  }

  function closeModal() {
    modal.hidden = true;
  }

  manageBtn.addEventListener("click", openModal);
  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    const tag = event.target && event.target.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    } else if (!isTyping && event.shiftKey && event.key.toLowerCase() === "e") {
      if (modal.hidden) openModal();
      else closeModal();
    }
  });

  addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = document.getElementById("input-title").value.trim();
    const subtitle = document.getElementById("input-subtitle").value.trim();
    const url = document.getElementById("input-url").value.trim();
    const icon = document.getElementById("input-icon").value;
    const featured = document.getElementById("input-featured").checked;

    if (!title || !isSafeUrl(url)) return;

    currentLinks.push({
      id: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      title,
      subtitle,
      url,
      icon,
      featured
    });

    saveDraftLinks(currentLinks);
    renderLinks();
    renderEditorList();
    addForm.reset();
  });

  resetBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    currentLinks = cloneDefaultLinks();
    renderLinks();
    renderEditorList();
  });

  copyConfigBtn.addEventListener("click", async () => {
    const source = buildConfigSource();
    const original = copyConfigBtn.textContent;
    try {
      await navigator.clipboard.writeText(source);
      copyConfigBtn.textContent = "Copiato!";
    } catch (_) {
      copyConfigBtn.textContent = "Usa Scarica";
    }
    setTimeout(() => {
      copyConfigBtn.textContent = original;
    }, 1800);
  });

  downloadConfigBtn.addEventListener("click", () => {
    const blob = new Blob([buildConfigSource()], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "config.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  renderProfile();
  renderLinks();
})();
