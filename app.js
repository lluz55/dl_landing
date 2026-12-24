const OLD_CUTOFF = new Date("2024-06-21T00:00:00Z");
const LANGUAGE_COLORS = {
  "TypeScript": "#3178c6", "JavaScript": "#f1e05a", "Go": "#00add8", "Rust": "#dea584",
  "Nix": "#7e78d2", "Python": "#3572A5", "Dart": "#00B4AB", "HTML": "#e34c26",
  "CSS": "#563d7c", "Shell": "#89e051", "C++": "#f34b7d", "C": "#555555",
  "Kotlin": "#A97BFF", "Vue": "#41B883", "Lua": "#000080", "Odin": "#60A5FA",
  "V": "#4f87c4", "Swift": "#ffac45", "Objective-C": "#438eff", "CMake": "#DA3434"
};

const state = {
  projects: [], filtered: [], selected: null, view: localStorage.getItem("view") || "grid",
  favorites: new Set(JSON.parse(localStorage.getItem("favorites") || "[]")),
  filters: { search: "", category: [], language: [], sort: "updated" }
};

const els = {
  search: document.querySelector("#searchInput"),
  category: document.querySelector("#categoryFilter"),
  language: document.querySelector("#languageFilter"),
  sort: document.querySelector("#sortFilter"),
  categoryChips: document.querySelector("#categoryChips"),
  languageChips: document.querySelector("#languageChips"),
  clear: document.querySelector("#clearFilters"),
  grid: document.querySelector("#projectGrid"),
  resultCount: document.querySelector("#resultCount"),
  detailPanel: document.querySelector("#detailPanel"),
  themeToggle: document.querySelector("#themeToggle"),
  themeIconSun: document.querySelector("#themeIconSun"),
  themeIconMoon: document.querySelector("#themeIconMoon"),
  viewToggle: document.querySelector("#viewToggle"),
  statProjects: document.querySelector("#statProjects"),
  statLangs: document.querySelector("#statLangs"),
  statPages: document.querySelector("#statPages"),
  filterToggle: document.querySelector("#filterToggle"),
  filtersClose: document.querySelector("#filtersClose"),
  filtersPanel: document.querySelector("#filtersPanel")
};

init();

async function init() {
  initTheme();
  initDropdown(els.category, {
    onChange(val) {
      if (val) {
        state.filters.category.push(val);
        els.category.dataset.value = "";
        setDropdownText(els.category, els.category.dataset.placeholder);
        applyFilters();
      }
    }
  });
  initDropdown(els.language, {
    onChange(val) {
      if (val) {
        state.filters.language.push(val);
        els.language.dataset.value = "";
        setDropdownText(els.language, els.language.dataset.placeholder);
        applyFilters();
      }
    }
  });
  initDropdown(els.sort, {
    onChange(val) {
      state.filters.sort = val;
      applyFilters();
    }
  });
  bindEvents();
  
  try {
    const res = await fetch("projects.yaml");
    const data = JSON.parse(await res.text());
    state.projects = data.projects.map(normalizeProject);
    state.selected = null;
    try {
      const { default: Fuse } = await import('https://cdn.jsdelivr.net/npm/fuse.js@7.4.2/dist/fuse.min.mjs');
      state.fuse = new Fuse(state.projects, {
        keys: ['name', 'description', 'summary', 'category', 'primaryLanguage'],
        threshold: 0.4,
      });
    } catch (_) {}
    populateFilters();
    applyFilters();
    render();
  } catch (err) {
    els.resultCount.textContent = "Erro ao carregar";
    els.grid.innerHTML = `<div class="empty"><p>${escapeHtml(err.message)}</p></div>`;
  }
}

function bindEvents() {
  els.search.addEventListener("input", e => {
    state.filters.search = e.target.value.trim().toLowerCase();
    applyFilters();
  });

  els.clear.addEventListener("click", () => {
    state.filters = { search: "", category: [], language: [], sort: "updated" };
    els.search.value = "";
    setDropdownText(els.category, els.category.dataset.placeholder);
    els.category.dataset.value = "";
    setDropdownText(els.language, els.language.dataset.placeholder);
    els.language.dataset.value = "";
    setDropdownText(els.sort, "Atualizados");
    els.sort.dataset.value = "updated";
    applyFilters();
  });

  els.themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
  });

  els.viewToggle.addEventListener("click", () => {
    state.view = state.view === "grid" ? "list" : "grid";
    localStorage.setItem("view", state.view);
    render();
  });

  els.filterToggle?.addEventListener("click", toggleMobileFilters);
  els.filtersClose?.addEventListener("click", toggleMobileFilters);
}

function initTheme() {
  const stored = localStorage.getItem("theme");
  const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  setTheme(stored || preferred);
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  els.themeIconSun.style.display = theme === "dark" ? "none" : "block";
  els.themeIconMoon.style.display = theme === "dark" ? "block" : "none";
}

function normalizeProject(p) {
  const updated = new Date(p.updatedAt);
  const hasPage = Boolean(p.pageUrl);
  const isOld = !p.isFork && !hasPage && updated < OLD_CUTOFF;
  return {
    ...p, languages: p.languages || [],
    description: p.description || p.summary || "Projeto público",
    hasPage, isOld,
    displayGroup: hasPage ? "Destaques" : p.isFork ? "Forks" : isOld ? "Antigos" : p.category
  };
}

function populateFilters() {
  const categories = [...new Set(state.projects.map(p => p.displayGroup))].sort();
  const languages = [...new Set(state.projects.flatMap(p => p.languages).filter(Boolean))].sort();

  categories.forEach(c => {
    const li = document.createElement("li");
    li.textContent = c;
    li.dataset.value = c;
    els.category.querySelector(".filter__dropdown-menu").append(li);
  });
  languages.forEach(l => {
    const li = document.createElement("li");
    li.textContent = l;
    li.dataset.value = l;
    els.language.querySelector(".filter__dropdown-menu").append(li);
  });

  els.statProjects.textContent = state.projects.length;
  els.statLangs.textContent = languages.length;
  els.statPages.textContent = state.projects.filter(p => p.hasPage).length;
}

function applyFilters() {
  let filtered = state.projects;
  if (state.filters.search) {
    if (state.fuse) {
      filtered = state.fuse.search(state.filters.search).map(r => r.item);
    } else {
      filtered = filtered.filter(p =>
        [p.name, p.description, p.summary, p.category, p.displayGroup, p.primaryLanguage, ...p.languages]
          .join(" ").toLowerCase().includes(state.filters.search));
    }
  }
  filtered = filtered
    .filter(p => !state.filters.category.length || state.filters.category.includes(p.displayGroup))
    .filter(p => !state.filters.language.length || p.languages.some(l => state.filters.language.includes(l)))
    .sort((a, b) => {
      if (state.filters.sort === "name") return a.name.localeCompare(b.name);
      if (state.filters.sort === "created") return new Date(b.createdAt) - new Date(a.createdAt);
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

  state.filtered = filtered;
  els.resultCount.textContent = `${filtered.length} projeto${filtered.length !== 1 ? "s" : ""}`;

  if (!filtered.includes(state.selected)) {
    const firstFav = filtered.find(p => state.favorites.has(p.name));
    state.selected = firstFav || filtered[0] || null;
  }
  render();
}

function render() {
  renderChips(els.categoryChips, "category", state.filters.category);
  renderChips(els.languageChips, "language", state.filters.language);

  if (!state.filtered.length) {
    els.grid.innerHTML = '<div class="empty"><p>Nenhum projeto encontrado</p></div>';
    return;
  }

  const favs = state.filtered.filter(p => state.favorites.has(p.name));
  const others = state.filtered.filter(p => !state.favorites.has(p.name));
  const groups = groupBy(others, p => p.displayGroup);
  if (favs.length) groups.Favoritos = favs;
  const ordered = orderGroups(Object.keys(groups));

  els.grid.className = `grid grid--${state.view}`;
  els.grid.innerHTML = ordered.map(g => `
    <section class="group" data-group="${escapeHtml(g)}">
      <h3 class="group__title">${escapeHtml(g)} <span class="group__count">${groups[g].length}</span></h3>
      ${state.view === "grid" 
        ? `<div class="cards">${groups[g].map(renderCard).join("")}</div>`
        : `<div class="list">${groups[g].map(renderListItem).join("")}</div>`}
    </section>
  `).join("");

  els.grid.querySelectorAll("[data-name]").forEach(card => {
    card.addEventListener("click", e => {
      const actionEl = e.target.closest("[data-action]");
      if (actionEl?.dataset.action === "fav") {
        toggleFavorite(actionEl.dataset.name);
      } else {
        selectProject(card.dataset.name);
      }
    });
  });

  renderDetail();
}

function selectProject(name) {
  state.selected = state.projects.find(p => p.name === name);
  render();
}

function renderCard(p) {
  const active = state.selected?.name === p.name;
  const isFav = state.favorites.has(p.name);
  const date = formatDate(p.updatedAt);
  const starIcon = isFav ? '<i class="ph-fill ph-star"></i>' : '<i class="ph-light ph-star"></i>';
  return `
     <article class="card ${active ? "card--active" : ""}" data-name="${escapeHtml(p.name)}" tabindex="0">
       <div class="card__body">
         <div class="card__header">
           <h4 class="card__title">${escapeHtml(p.name)}</h4>
           <button class="star-btn ${isFav ? "star-btn--active" : ""}" data-action="fav" data-name="${escapeHtml(p.name)}" aria-label="${isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"}">${starIcon}</button>
         </div>
         <p class="card__desc">${escapeHtml(p.summary || p.description)}</p>
         <div class="card__langs">
           ${p.languages.map(l => `<span class="lang-tag" style="--color: ${getLanguageColor(l) || "#666"}">${escapeHtml(l)}</span>`).join("")}
         </div>
         <div class="card__meta">
           <i class="ph-light ph-star"></i> ${p.stars} <i class="ph-light ph-git-fork"></i> ${p.forks} ${date}
           ${p.hasPage ? '<span class="tag">Site</span>' : ""}
         </div>
       </div>
     </article>
   `;
}

function renderListItem(p) {
  const active = state.selected?.name === p.name;
  const isFav = state.favorites.has(p.name);
  const date = formatDate(p.updatedAt);
  const starIcon = isFav ? '<i class="ph-fill ph-star"></i>' : '<i class="ph-light ph-star"></i>';
  return `
    <div class="list-item ${active ? "list-item--active" : ""}" data-name="${escapeHtml(p.name)}" tabindex="0">
      <div class="list-item__main">
        <span class="list-item__name">${escapeHtml(p.name)}</span>
        <span class="list-item__desc">${escapeHtml(p.summary || p.description)}</span>
      </div>
      <div class="list-item__meta">
        <i class="ph-light ph-star"></i> ${p.stars} <i class="ph-light ph-git-fork"></i> ${p.forks} ${date}
        ${p.hasPage ? '<span class="tag">Site</span>' : ""}
        <button class="star-btn ${isFav ? "star-btn--active" : ""}" data-action="fav" data-name="${escapeHtml(p.name)}" aria-label="${isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"}">${starIcon}</button>
      </div>
    </div>
  `;
}

function renderDetail() {
  if (!state.selected) {
    els.detailPanel.innerHTML = '<div class="detail__empty"><p>Selecione um projeto para ver detalhes</p></div>';
    return;
  }

  const p = state.selected;
  const isFav = state.favorites.has(p.name);
  const starIcon = isFav ? '<i class="ph-fill ph-star star-btn--lg-icon"></i>' : '<i class="ph-light ph-star star-btn--lg-icon"></i>';
  els.detailPanel.innerHTML = `
    <h2 class="detail__title">
      <span>${escapeHtml(p.name)}</span>
      <button class="star-btn ${isFav ? "star-btn--active" : ""}" data-action="fav" data-name="${escapeHtml(p.name)}" aria-label="${isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"}">${starIcon}</button>
    </h2>
    <p class="detail__desc">${escapeHtml(p.description)}</p>
    <div class="detail__meta">
      <span class="tag">${escapeHtml(p.displayGroup)}</span>
      <i class="ph-light ph-star"></i> ${p.stars} <i class="ph-light ph-git-fork"></i> ${p.forks}
    </div>
    <div class="detail__links">
      <a class="btn" href="${safeHref(p.url)}" target="_blank">GitHub</a>
      ${p.hasPage ? `<a class="btn" href="${safeHref(p.pageUrl)}" target="_blank">Site</a>` : ""}
      <button id="readmeToggle" class="btn" type="button" data-has-readme="${p.readme ? "true" : "false"}">Ocultar README</button>
    </div>
    <div id="readmeContent" class="detail__readme"></div>
    <div class="detail__langs">
      ${p.languages.map(l => `<span class="lang-tag" style="--color: ${getLanguageColor(l) || "#666"}">${escapeHtml(l)}</span>`).join("")}
    </div>
  `;

  const readmeBtn = document.getElementById("readmeToggle");
  readmeBtn.addEventListener("click", () => toggleReadme(p));
  // README deve ser mostrado por padr\u00e3o
  toggleReadme(p, { initial: true });
  els.detailPanel.querySelector(`[data-action="fav"]`).addEventListener("click", e => {
    e.stopPropagation();
    const actionEl = e.target.closest("[data-action]");
    toggleFavorite(actionEl.dataset.name);
  });
}

function renderChips(container, key, values) {
  container.innerHTML = values.map(v => `
    <button class="chip" data-key="${key}" data-value="${escapeHtml(v)}" type="button">${escapeHtml(v)}</button>
  `).join("");
  container.querySelectorAll(".chip").forEach(c => {
    c.addEventListener("click", () => {
      state.filters[c.dataset.key] = state.filters[c.dataset.key].filter(v => v !== c.dataset.value);
      applyFilters();
    });
  });
}

function groupBy(arr, fn) {
  return arr.reduce((acc, item) => {
    (acc[fn(item)] = acc[fn(item)] || []).push(item);
    return acc;
  }, {});
}

function orderGroups(groups) {
  const order = ["Favoritos", "Destaques", "Compartilhamento", "Nix/Linux", "Apps", "Ferramentas", "Experimentos", "Antigos", "Forks"];
  return [...groups].sort((a, b) => {
    const ai = order.indexOf(a), bi = order.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    return ai === -1 ? 1 : bi === -1 ? -1 : ai - bi;
  });
}

function getLanguageColor(lang) {
  return LANGUAGE_COLORS[lang] || null;
}

function toggleMobileFilters() {
  document.body.classList.toggle("filters-open");
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;" }[c]));
}

// Allow only https: and relative URLs in href (blocks javascript:, data:, http:).
function safeHref(value) {
  const raw = String(value ?? "").trim();
  try {
    if (/^(?![a-z][a-z0-9+.-]*:)(?!\/\/)/i.test(raw) && !/[\u0000-\u001f]/.test(raw)) {
      return escapeHtml(raw);
    }
    const parsed = new URL(raw);
    if (parsed.protocol === "https:") return escapeHtml(parsed.href);
  } catch (_) { /* fall through */ }
  return "#";
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", { month: "short", year: "numeric" });
}

function toggleFavorite(name) {
  if (state.favorites.has(name)) state.favorites.delete(name);
  else state.favorites.add(name);
  localStorage.setItem("favorites", JSON.stringify([...state.favorites]));
  render();
}

function toggleReadme(p, opts = {}) {
  const content = document.getElementById("readmeContent");
  const btn = document.getElementById("readmeToggle");
  const hasReadme = btn.dataset.hasReadme === "true";

  // Se for chamada inicial, apenas garante que o README esteja vis\u00edvel
  if (opts.initial) {
    if (p.readme) {
      content.innerHTML = renderMarkdown(p.readme);
      content.classList.add("visible");
      btn.textContent = "Ocultar README";
      btn.dataset.hasReadme = "true";
      return;
    }

    content.innerHTML = '<p class="detail__loading">Carregando README...</p>';
    content.classList.add("visible");
    btn.textContent = "Ocultar README";

    fetch(`https://raw.githubusercontent.com/lluz55/${p.name}/main/README.md`)
      .then(r => {
        if (!r.ok) throw new Error("Not found");
        return r.text();
      })
      .then(md => {
        p.readme = md;
        content.innerHTML = renderMarkdown(md);
        btn.dataset.hasReadme = "true";
      })
      .catch(() => {
        return fetch(`https://raw.githubusercontent.com/lluz55/${p.name}/master/README.md`);
      })
      .then(r => r ? r.text() : null)
      .then(md => {
        if (md) {
          p.readme = md;
          content.innerHTML = renderMarkdown(md);
          btn.dataset.hasReadme = "true";
        } else {
          content.innerHTML = '<p class="detail__error">README n\u00e3o encontrado</p>';
        }
      })
      .catch(() => {
        content.innerHTML = '<p class="detail__error">Erro ao carregar README</p>';
      });
    return;
  }

  if (content.classList.contains("visible")) {
    content.classList.remove("visible");
    content.innerHTML = "";
    btn.textContent = hasReadme ? "Ver README" : "Carregar README";
    return;
  }

  if (p.readme) {
    content.innerHTML = renderMarkdown(p.readme);
    content.classList.add("visible");
    btn.textContent = "Ocultar README";
    return;
  }

  // Fetch README from GitHub if not in data
  content.innerHTML = '<p class="detail__loading">Carregando README...</p>';
  content.classList.add("visible");
  btn.textContent = "Ocultar README";

  fetch(`https://raw.githubusercontent.com/lluz55/${p.name}/main/README.md`)
    .then(r => {
      if (!r.ok) throw new Error("Not found");
      return r.text();
    })
    .then(md => {
      p.readme = md;
      content.innerHTML = renderMarkdown(md);
      btn.dataset.hasReadme = "true";
    })
    .catch(() => {
      // Try master branch
      return fetch(`https://raw.githubusercontent.com/lluz55/${p.name}/master/README.md`);
    })
    .then(r => r ? r.text() : null)
    .then(md => {
      if (md) {
        p.readme = md;
        content.innerHTML = renderMarkdown(md);
        btn.dataset.hasReadme = "true";
      } else {
        content.innerHTML = '<p class="detail__error">README não encontrado</p>';
      }
    })
    .catch(() => {
      content.innerHTML = '<p class="detail__error">Erro ao carregar README</p>';
    });
}

function initDropdown(el, { onChange }) {
  const btn = el.querySelector(".filter__dropdown-btn");
  const menu = el.querySelector(".filter__dropdown-menu");

  function close() {
    el.classList.remove("is-open");
    document.removeEventListener("click", handleOutside);
  }

  function handleOutside(e) {
    if (!el.contains(e.target)) close();
  }

  btn.addEventListener("click", e => {
    e.stopPropagation();
    const isOpen = el.classList.contains("is-open");
    document.querySelectorAll(".filter__dropdown.is-open").forEach(d => d !== el && d.classList.remove("is-open"));
    el.classList.toggle("is-open");
    if (!isOpen) setTimeout(() => document.addEventListener("click", handleOutside), 0);
  });

  menu.addEventListener("click", e => {
    const li = e.target.closest("li");
    if (!li) return;
    const val = li.dataset.value;
    const text = li.textContent;
    setDropdownText(el, text);
    el.dataset.value = val;
    menu.querySelectorAll("li").forEach(l => l.classList.remove("is-selected"));
    li.classList.add("is-selected");
    close();
    onChange(val);
  });
}

function setDropdownText(el, text) {
  el.querySelector(".filter__dropdown-text").textContent = text;
}

function renderMarkdown(md) {
  return `<div class="markdown">${DOMPurify.sanitize(marked.parse(md))}</div>`;
}
