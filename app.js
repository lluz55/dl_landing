const OLD_CUTOFF = new Date("2024-06-21T00:00:00Z");
const state = {
  projects: [],
  filtered: [],
  selected: null,
  favorites: new Set(JSON.parse(localStorage.getItem("favorites") || "[]")),
  collapsedGroups: new Set(JSON.parse(localStorage.getItem("collapsedGroups") || "[]")),
  filters: {
    search: "",
    category: [],
    language: [],
    type: [],
    stars: [],
    sort: "updated",
  },
};

const els = {
  search: document.querySelector("#searchInput"),
  category: document.querySelector("#categoryFilter"),
  language: document.querySelector("#languageFilter"),
  type: document.querySelector("#typeFilter"),
  stars: document.querySelector("#starsFilter"),
  sort: document.querySelector("#sortFilter"),
  categoryChips: document.querySelector("#categoryChips"),
  languageChips: document.querySelector("#languageChips"),
  typeChips: document.querySelector("#typeChips"),
  starsChips: document.querySelector("#starsChips"),
  clear: document.querySelector("#clearFilters"),
  sections: document.querySelector("#projectSections"),
  resultCount: document.querySelector("#resultCount"),
  detailEmpty: document.querySelector("#detailEmpty"),
  detailContent: document.querySelector("#detailContent"),
  themeToggle: document.querySelector("#themeToggle"),
  themeIcon: document.querySelector("#themeIcon"),
  totalProjects: document.querySelector("#totalProjects"),
  totalLanguages: document.querySelector("#totalLanguages"),
  totalForks: document.querySelector("#totalForks"),
  totalPages: document.querySelector("#totalPages"),
  totalOld: document.querySelector("#totalOld"),
};

init();

async function init() {
  initTheme();
  bindEvents();

  try {
    const response = await fetch("projects.yaml");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const text = await response.text();
    const data = JSON.parse(text);
    state.projects = data.projects.map(normalizeProject);
    state.selected = state.projects[0] ?? null;
    populateFilters();
    updateMetrics();
    applyFilters();
    renderDetail();
  } catch (error) {
    els.resultCount.textContent = "Não foi possível carregar os projetos";
    els.sections.innerHTML = `<div class="empty-state"><p>Erro ao ler projects.yaml: ${escapeHtml(error.message)}</p></div>`;
  }
}

function bindEvents() {
  els.search.addEventListener("input", (event) => {
    state.filters.search = event.target.value.trim().toLowerCase();
    applyFilters();
  });

  [els.category, els.language, els.type, els.stars].forEach((element) => {
    element.addEventListener("change", (event) => {
      addFilterValue(elementToKey(element), event.target.value);
      event.target.value = "";
    });
  });

  els.sort.addEventListener("change", (event) => {
    state.filters.sort = event.target.value;
    applyFilters();
  });

  els.clear.addEventListener("click", () => {
    state.filters = {
      search: "",
      category: [],
      language: [],
      type: [],
      stars: [],
      sort: "updated",
    };
    els.search.value = "";
    els.category.value = "";
    els.language.value = "";
    els.type.value = "";
    els.stars.value = "";
    els.sort.value = "updated";
    applyFilters();
  });

  els.themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
  });
}

function elementToKey(element) {
  return {
    categoryFilter: "category",
    languageFilter: "language",
    typeFilter: "type",
    starsFilter: "stars",
    sortFilter: "sort",
  }[element.id];
}

function normalizeProject(project) {
  const updated = new Date(project.updatedAt);
  const hasPage = Boolean(project.pageUrl);
  const isOld = !project.isFork && !hasPage && updated < OLD_CUTOFF;
  return {
    ...project,
    languages: project.languages ?? [],
    description: project.description || project.summary || "Projeto público no GitHub.",
    hasPage,
    isFavorite: state.favorites.has(project.name),
    displayGroup: hasPage ? "Destaques" : project.isFork ? "Forks" : isOld ? "Antigos" : project.category,
    isOld,
  };
}

function populateFilters() {
  const categories = unique(state.projects.map((project) => project.displayGroup));
  const languages = unique(state.projects.flatMap((project) => project.languages));

  categories.forEach((category) => {
    els.category.append(new Option(category, category));
  });

  languages.forEach((language) => {
    els.language.append(new Option(language, language));
  });
}

function updateMetrics() {
  els.totalProjects.textContent = state.projects.length;
  els.totalLanguages.textContent = unique(state.projects.flatMap((project) => project.languages)).length;
  els.totalForks.textContent = state.projects.filter((project) => project.isFork).length;
  els.totalPages.textContent = state.projects.filter((project) => project.hasPage).length;
  els.totalOld.textContent = state.projects.filter((project) => project.isOld).length;
}

function applyFilters() {
  const filtered = state.projects
    .filter(matchesSearch)
    .filter(matchesCategory)
    .filter(matchesLanguage)
    .filter(matchesType)
    .filter(matchesStars)
    .sort(sortProjects);

  state.filtered = filtered;
  els.resultCount.textContent = `${filtered.length} projeto${filtered.length === 1 ? "" : "s"}`;

  if (!filtered.includes(state.selected)) {
    state.selected = filtered[0] ?? null;
  }

  renderSections();
  renderDetail();
}

function matchesSearch(project) {
  if (!state.filters.search) return true;
  const haystack = [
    project.name,
    project.description,
    project.summary,
    project.category,
    project.displayGroup,
    project.primaryLanguage,
    ...project.languages,
  ].join(" ").toLowerCase();
  return haystack.includes(state.filters.search);
}

function matchesCategory(project) {
  return !state.filters.category.length || state.filters.category.includes(project.displayGroup);
}

function matchesLanguage(project) {
  return !state.filters.language.length || state.filters.language.some((language) => project.languages.includes(language));
}

function matchesType(project) {
  if (!state.filters.type.length) return true;
  return state.filters.type.some((type) => {
    if (type === "fork") return project.isFork;
    if (type === "source") return !project.isFork;
    if (type === "favorite") return state.favorites.has(project.name);
    if (type === "page") return project.hasPage;
    if (type === "old") return project.isOld;
    if (type === "recent") return !project.isFork && !project.isOld && !project.hasPage;
    return true;
  });
}

function matchesStars(project) {
  if (!state.filters.stars.length) return true;
  return state.filters.stars.some((stars) => {
    if (stars === "0") return project.stars === 0;
    return project.stars >= Number(stars);
  });
}

function sortProjects(a, b) {
  if (state.filters.sort === "name") return a.name.localeCompare(b.name);
  if (state.filters.sort === "stars") return b.stars - a.stars || b.watchers - a.watchers;
  if (state.filters.sort === "created") return new Date(b.createdAt) - new Date(a.createdAt);
  return new Date(b.updatedAt) - new Date(a.updatedAt);
}

function renderSections() {
  renderFilterChips();

  if (!state.filtered.length) {
    els.sections.innerHTML = '<div class="empty-state"><p>Nenhum projeto encontrado.</p></div>';
    return;
  }

  const favoriteProjects = state.filtered.filter((project) => state.favorites.has(project.name));
  const groupedProjects = favoriteProjects.length
    ? state.filtered.filter((project) => !state.favorites.has(project.name))
    : state.filtered;
  const groups = groupBy(groupedProjects, (project) => project.displayGroup);
  if (favoriteProjects.length) {
    groups.Favoritos = favoriteProjects;
  }
  const orderedGroups = orderGroups(Object.keys(groups));

  els.sections.innerHTML = orderedGroups.map((group) => {
    const projects = groups[group];
    const collapsed = state.collapsedGroups.has(group);
    return `
      <section class="project-section" data-group="${escapeHtml(group)}">
        <button class="section-title" type="button" aria-expanded="${!collapsed}" data-group="${escapeHtml(group)}">
          <span class="section-title__main">
            <span class="section-title__chevron" aria-hidden="true">${collapsed ? "+" : "-"}</span>
            <span class="section-title__name">${escapeHtml(group)} (${projects.length})</span>
          </span>
        </button>
        ${collapsed ? "" : `
          <div class="cards">
            ${projects.map(renderCard).join("")}
          </div>
        `}
      </section>
    `;
  }).join("");

  els.sections.querySelectorAll(".section-title").forEach((button) => {
    button.addEventListener("click", () => {
      toggleGroup(button.dataset.group);
    });
  });

  els.sections.querySelectorAll(".card").forEach((card) => {
    const select = () => {
      state.selected = state.projects.find((project) => project.name === card.dataset.name);
      renderSections();
      renderDetail();
    };
    card.addEventListener("click", select);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select();
      }
    });
  });

  els.sections.querySelectorAll(".favorite-card").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleFavorite(button.dataset.name);
    });
    button.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(button.dataset.name);
      }
    });
  });

  els.sections.querySelectorAll(".language-filter").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
        addFilterValue("language", button.dataset.language);
      });
    button.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        addFilterValue("language", button.dataset.language);
      }
    });
  });
}

function renderCard(project) {
  const pressed = state.selected?.name === project.name;
  const isFavorite = state.favorites.has(project.name);
  return `
    <article class="card" data-name="${escapeHtml(project.name)}" data-selected="${pressed}" tabindex="0">
      <div>
        <div class="badges">
          ${project.hasPage ? '<span class="badge badge--accent">Site</span>' : ""}
          ${project.isFork ? '<span class="badge badge--accent">Fork</span>' : ""}
          ${project.isOld ? '<span class="badge badge--danger">Antigo</span>' : ""}
          ${isFavorite ? '<span class="badge badge--favorite">Favorito</span>' : ""}
          ${renderLanguageTag(project.primaryLanguage || "Sem linguagem")}
        </div>
      </div>
      <div>
        <h4>${escapeHtml(project.name)}</h4>
        <p>${escapeHtml(project.summary || project.description)}</p>
      </div>
      <div class="meta-row">
        <span>${project.stars} estrelas</span>
        <span>${project.forks} forks</span>
        <span>${formatDate(project.updatedAt)}</span>
      </div>
      <span class="card-actions">
        ${project.hasPage ? `<a class="action-icon site-link" href="${escapeHtml(project.pageUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir site de ${escapeHtml(project.name)}" title="Abrir site" onclick="event.stopPropagation()">${icon("external")}</a>` : ""}
        <button class="action-icon favorite-card" type="button" data-name="${escapeHtml(project.name)}" aria-label="${isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}" title="${isFavorite ? "Remover favorito" : "Favoritar"}">${icon("star", isFavorite)}</button>
      </span>
    </article>
  `;
}

function renderDetail() {
  if (!state.selected) {
    els.detailEmpty.hidden = false;
    els.detailContent.hidden = true;
    els.detailContent.innerHTML = "";
    return;
  }

  const project = state.selected;
  const isFavorite = state.favorites.has(project.name);
  els.detailEmpty.hidden = true;
  els.detailContent.hidden = false;
  els.detailContent.innerHTML = `
    <div>
      <div class="badges">
        <span class="badge badge--accent">${escapeHtml(project.displayGroup)}</span>
        ${project.hasPage ? '<span class="badge badge--accent">GitHub Pages</span>' : ""}
        ${isFavorite ? '<span class="badge badge--favorite">Favorito</span>' : ""}
        ${renderLanguageTag(project.primaryLanguage || "Sem linguagem")}
      </div>
      <h2>${escapeHtml(project.name)}</h2>
      <p>${escapeHtml(project.description)}</p>
    </div>

    <div class="detail-grid">
      <div><strong>${project.stars}</strong><span>Estrelas</span></div>
      <div><strong>${project.forks}</strong><span>Forks</span></div>
      <div><strong>${project.watchers}</strong><span>Watchers</span></div>
      <div><strong>${project.isArchived ? "Sim" : "Não"}</strong><span>Arquivado</span></div>
    </div>

    <div>
      <p class="eyebrow">Linguagens</p>
      <div class="language-list">
        ${(project.languages.length ? project.languages : ["Sem dados"]).map(renderLanguageTag).join("")}
      </div>
    </div>

    <div>
      <p class="eyebrow">Datas</p>
      <div class="meta-row">
        <span>Criado em ${formatDate(project.createdAt)}</span>
        <span>Atualizado em ${formatDate(project.updatedAt)}</span>
      </div>
    </div>

    <div class="detail-actions">
      <a class="repo-link" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">Abrir no GitHub</a>
      ${project.hasPage ? `<a class="action-icon action-icon--large repo-link--site" href="${escapeHtml(project.pageUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir site de ${escapeHtml(project.name)}" title="Abrir site">${icon("external")}</a>` : ""}
      <button class="action-icon action-icon--large favorite-detail" type="button" aria-label="${isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}" title="${isFavorite ? "Remover favorito" : "Favoritar"}">${icon("star", isFavorite)}</button>
    </div>
  `;

  els.detailContent.querySelector(".favorite-detail").addEventListener("click", () => {
    toggleFavorite(project.name);
  });

  els.detailContent.querySelectorAll(".language-filter").forEach((button) => {
    button.addEventListener("click", () => {
      addFilterValue("language", button.dataset.language);
    });
  });
}

function renderLanguageTag(language) {
  const disabled = language === "Sem dados" || language === "Sem linguagem";
  if (disabled) {
    return `<span class="badge">${escapeHtml(language)}</span>`;
  }
  return `<button class="badge language-filter" type="button" data-language="${escapeHtml(language)}" title="Filtrar por ${escapeHtml(language)}">${escapeHtml(language)}</button>`;
}

function addFilterValue(key, value) {
  if (!value || value === "Sem dados" || value === "Sem linguagem") return;
  if (!Array.isArray(state.filters[key])) return;
  if (!state.filters[key].includes(value)) {
    state.filters[key].push(value);
  }
  applyFilters();
}

function removeFilterValue(key, value) {
  state.filters[key] = state.filters[key].filter((item) => item !== value);
  applyFilters();
}

function renderFilterChips() {
  renderChipGroup(els.categoryChips, "category", state.filters.category, (value) => value);
  renderChipGroup(els.languageChips, "language", state.filters.language, (value) => value);
  renderChipGroup(els.typeChips, "type", state.filters.type, typeLabel);
  renderChipGroup(els.starsChips, "stars", state.filters.stars, starsLabel);
}

function renderChipGroup(container, key, values, labelFn) {
  container.innerHTML = values.map((value) => `
    <button class="filter-chip" type="button" data-key="${escapeHtml(key)}" data-value="${escapeHtml(value)}" aria-label="Remover filtro ${escapeHtml(labelFn(value))}">
      <span>${escapeHtml(labelFn(value))}</span>
      <span aria-hidden="true">x</span>
    </button>
  `).join("");

  container.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      removeFilterValue(chip.dataset.key, chip.dataset.value);
    });
  });
}

function typeLabel(type) {
  return {
    source: "Próprios",
    favorite: "Favoritos",
    page: "Com site",
    fork: "Forks",
    old: "Antigos",
    recent: "Recentes",
  }[type] || type;
}

function starsLabel(stars) {
  return stars === "0" ? "Sem estrelas" : `${stars} ou mais`;
}

function toggleGroup(group) {
  if (state.collapsedGroups.has(group)) {
    state.collapsedGroups.delete(group);
  } else {
    state.collapsedGroups.add(group);
  }
  localStorage.setItem("collapsedGroups", JSON.stringify([...state.collapsedGroups]));
  renderSections();
}

function icon(name, filled = false) {
  if (name === "external") {
    return `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 5h5v5"></path>
        <path d="M10 14 19 5"></path>
        <path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"></path>
      </svg>
    `;
  }

  if (name === "star") {
    return `
      <svg viewBox="0 0 24 24" aria-hidden="true" ${filled ? 'data-filled="true"' : ""}>
        <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"></path>
      </svg>
    `;
  }

  return "";
}

function toggleFavorite(name) {
  if (state.favorites.has(name)) {
    state.favorites.delete(name);
  } else {
    state.favorites.add(name);
  }
  localStorage.setItem("favorites", JSON.stringify([...state.favorites]));
  state.projects = state.projects.map((project) => ({
    ...project,
    isFavorite: state.favorites.has(project.name),
  }));
  applyFilters();
}

function initTheme() {
  const stored = localStorage.getItem("theme");
  const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  setTheme(stored || preferred);
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  els.themeIcon.textContent = theme === "dark" ? "☾" : "☼";
}

function groupBy(items, fn) {
  return items.reduce((acc, item) => {
    const key = fn(item);
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});
}

function orderGroups(groups) {
  const priority = ["Favoritos", "Destaques", "Compartilhamento", "Nix/Linux", "Apps", "Ferramentas", "Experimentos", "Antigos", "Forks"];
  return groups.sort((a, b) => {
    const ai = priority.indexOf(a);
    const bi = priority.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

function unique(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[char]));
}
