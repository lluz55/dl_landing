/* Vitrine Material 3 Expressivo · app.js
   Carrega projects.yaml e a documentação do GitHub. */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const escapeHtml = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (char) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
    );

  const icon = (name, extraClass = "") =>
    `<svg class="icon${extraClass ? ` ${extraClass}` : ""}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;

  const THEME_KEY = "dl_landing.theme";
  const LEGACY_THEME_KEY = "dl_landing_m3.theme";
  const root = document.documentElement;
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const FEATURED = [
    {
      id: "dl_bestfin",
      title: "BestFin",
      type: "Aplicativos",
      icon: "wallet",
      accent: "fin",
      stack: ["Dart", "Nix"],
      summary:
        "Organize receitas e despesas e acompanhe seu saldo ao longo do mês.",
    },
    {
      id: "image_tagger",
      title: "Image Tagger",
      type: "Aplicativos",
      icon: "image",
      accent: "tagger",
      stack: ["JavaScript", "Nix"],
      summary: "Marque pontos de uma foto com etiquetas diretamente no navegador.",
    },
    {
      id: "dl_share_p2p",
      title: "DL Share P2P",
      type: "Ferramentas",
      icon: "share",
      accent: "p2p",
      stack: ["TypeScript", "Go"],
      summary: "Transfira arquivos entre dois navegadores usando uma conexão WebRTC.",
    },
    {
      id: "battery_up",
      title: "Battery Up",
      type: "Ferramentas",
      icon: "battery",
      accent: "battery",
      stack: ["Rust", "Nix"],
      summary: "Veja quanto tempo o notebook passou funcionando só com a bateria.",
    },
    {
      id: "dl_store",
      title: "DL Store",
      type: "Aplicativos",
      icon: "store",
      accent: "store",
      stack: ["Go", "Dart"],
      summary:
        "Distribua aplicativos Android em uma loja privada com atualizações automáticas.",
    },
    {
      id: "dl_conn",
      title: "DL Conn",
      type: "Ferramentas",
      icon: "link",
      accent: "conn",
      stack: ["Go", "Nix"],
      summary: "Acesse serviços locais por um túnel com controle de acesso via Nostr.",
    },
  ];

  const FILTERS = [
    { value: "Todos", icon: "sparkle" },
    { value: "Aplicativos", icon: "apps" },
    { value: "Ferramentas", icon: "tools" },
  ];

  const HERO_CARDS = [
    { id: "dl_store", position: "main" },
    { id: "dl_bestfin", position: "top" },
    { id: "dl_share_p2p", position: "bottom" },
  ];

  const TICKER_ITEMS = [
    "BestFin",
    "DL Store",
    "Image Tagger",
    "DL Share P2P",
    "DL Conn",
    "Battery Up",
    "NixOS",
    "Flutter",
    "Rust",
    "Go",
    "TypeScript",
    "Nix",
  ];

  const LANG_COLORS = {
    TypeScript: "#3178c6",
    JavaScript: "#e8c500",
    Go: "#00add8",
    Dart: "#0175c2",
    Python: "#3776ab",
    Rust: "#dea584",
    Nix: "#7ebae4",
    HTML: "#e34f26",
    CSS: "#8e5be8",
    Shell: "#89b84b",
    C: "#8a98ad",
    "C++": "#4b7cc9",
    Kotlin: "#a97bff",
    Swift: "#f05138",
    Vue: "#42b883",
    Lua: "#4c6ec9",
    Zig: "#e8b33c",
    Odin: "#60a5fa",
  };

  const MONTHS = [
    "jan",
    "fev",
    "mar",
    "abr",
    "mai",
    "jun",
    "jul",
    "ago",
    "set",
    "out",
    "nov",
    "dez",
  ];

  const state = {
    projects: [],
    filter: "Todos",
    limit: 8,
    pendingJump: null,
  };

  const docs = {
    project: null,
    files: [],
    controller: null,
    request: 0,
  };

  const singleType = (type) =>
    type === "Aplicativos" ? "Aplicativo" : type === "Ferramentas" ? "Ferramenta" : type;

  const formatUpdated = (iso) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  };

  const isFresh = (iso) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return false;
    const age = Date.now() - date.getTime();
    return age >= 0 && age < 60 * 24 * 60 * 60 * 1000;
  };

  const initials = (name) => {
    const core = String(name).replace(/^dl[_-]/i, "").replace(/[^a-zA-Z0-9]/g, "");
    return (core.slice(0, 2) || "DL").toUpperCase();
  };

  /* ---------- Tema ---------- */
  const themeToggle = $("#theme-toggle");
  const themeMeta = $('meta[name="theme-color"]');

  const readStoredTheme = () => {
    try {
      const current = localStorage.getItem(THEME_KEY);
      if (current === "light" || current === "dark") return current;
      const legacy = localStorage.getItem(LEGACY_THEME_KEY);
      return legacy === "light" || legacy === "dark" ? legacy : null;
    } catch {
      return null;
    }
  };

  const storeTheme = (theme) => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // A preferência continua valendo para esta aba mesmo sem armazenamento.
    }
  };

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    const dark = theme === "dark";
    if (themeToggle) {
      themeToggle.setAttribute("aria-checked", String(dark));
      themeToggle.title = dark ? "Ativar tema claro" : "Ativar tema escuro";
    }
    if (themeMeta) themeMeta.content = dark ? "#0f0d17" : "#f5f2eb";
  };

  const toggleTheme = () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    storeTheme(next);

    if (!document.startViewTransition || reduceMotion.matches || !themeToggle) {
      applyTheme(next);
      return;
    }

    const rect = themeToggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );

    try {
      const transition = document.startViewTransition(() => applyTheme(next));
      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 620,
              easing: "cubic-bezier(0.2, 0, 0, 1)",
              pseudoElement: "::view-transition-new(root)",
            },
          );
        })
        .catch(() => {});
    } catch {
      applyTheme(next);
    }
  };

  const initTheme = () => {
    applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
    themeToggle?.addEventListener("click", toggleTheme);
    systemTheme.addEventListener?.("change", (event) => {
      if (!readStoredTheme()) applyTheme(event.matches ? "dark" : "light");
    });
  };

  /* ---------- Hero: cartas de projetos ---------- */
  const heroStack = (meta) => {
    const project = state.projects.find((item) => item.name === meta.id);
    const languages = project?.languages?.length ? project.languages : meta.stack;
    return languages.slice(0, 2).join(" · ");
  };

  const heroCardHtml = (meta, position) => `
    <button
      class="stage-card stage-card--${position} accent--${meta.accent}"
      type="button"
      data-jump="${escapeHtml(meta.id)}"
      aria-label="Ver ${escapeHtml(meta.title)} na vitrine"
    >
      ${icon("sparkle", "stage-card__deco")}
      <span class="stage-card__top">
        <span class="stage-card__icon">${icon(meta.icon)}</span>
        <span class="stage-card__arrow">${icon("arrow-out")}</span>
      </span>
      <span class="stage-card__info">
        <span class="stage-card__kicker">${escapeHtml(singleType(meta.type))}</span>
        <strong class="stage-card__title">${escapeHtml(meta.title)}</strong>
        <span class="stage-card__stack">${escapeHtml(heroStack(meta))}</span>
      </span>
    </button>`;

  const renderHeroStage = () => {
    const stage = $("#hero-stage");
    if (!stage) return;
    $$(".stage-card, .stage-pill", stage).forEach((node) => node.remove());

    const cards = HERO_CARDS.map(({ id, position }) => {
      const meta = FEATURED.find((item) => item.id === id);
      return meta ? heroCardHtml(meta, position) : "";
    }).join("");

    const pills = `
      <span class="stage-pill stage-pill--top" aria-hidden="true">
        ${icon("sparkle")}<span>feito em código aberto</span>
      </span>
      <span class="stage-pill stage-pill--bottom" aria-hidden="true">
        ${icon("code")}<span>Nix · Flutter · Rust</span>
      </span>`;

    stage.insertAdjacentHTML("beforeend", cards + pills);
  };

  /* ---------- Faixa rolante ---------- */
  const renderTicker = () => {
    const track = $("#ticker-track");
    if (!track) return;
    const sequence = TICKER_ITEMS.map(
      (item) =>
        `<span class="ticker__item">${escapeHtml(item)}</span>${icon("sparkle", "ticker__sep")}`,
    ).join("");
    track.innerHTML = `<div class="ticker__group">${sequence}</div><div class="ticker__group" aria-hidden="true">${sequence}</div>`;
  };

  /* ---------- Filtros e destaques ---------- */
  const filterCount = (filter) =>
    filter === "Todos"
      ? FEATURED.length
      : FEATURED.filter((item) => item.type === filter).length;

  const renderFilters = () => {
    const host = $("#filters");
    if (!host) return;
    host.innerHTML = FILTERS.map(
      (filter) => `
        <button
          class="filter-chip"
          type="button"
          data-filter="${escapeHtml(filter.value)}"
          aria-pressed="${filter.value === state.filter}"
        >
          ${icon(filter.icon)}
          <span>${escapeHtml(filter.value)}</span>
          <span class="filter-chip__count">${filterCount(filter.value)}</span>
        </button>`,
    ).join("");
  };

  const projectCardHtml = (meta, index) => {
    const project = state.projects.find((item) => item.name === meta.id);
    const languages = project?.languages?.length ? project.languages : meta.stack;
    const tags =
      languages
        .slice(0, 3)
        .map((language) => `<span class="tech-chip">${escapeHtml(language)}</span>`)
        .join("") +
      (languages.length > 3
        ? `<span class="tech-chip tech-chip--more">+${languages.length - 3}</span>`
        : "");
    const name = project?.name || meta.id;
    const url = project?.url || `https://github.com/lluz55/${meta.id}`;
    const summary = meta.summary || project?.summary || project?.description || "";

    const app = project?.pageUrl
      ? `<a class="btn btn--filled btn--sm" href="${escapeHtml(project.pageUrl)}" target="_blank" rel="noopener">
           ${icon("arrow-out")}<span>Abrir app</span>
         </a>`
      : "";
    const docsButton = `<button class="btn btn--tonal btn--sm" type="button" data-docs="${escapeHtml(name)}" aria-label="Abrir documentação de ${escapeHtml(meta.title)}">
        ${icon("docs")}<span>Docs</span>
      </button>`;
    const githubButton = `<a class="icon-button icon-button--outlined" href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-label="Abrir ${escapeHtml(meta.title)} no GitHub" title="GitHub">
        ${icon("github")}
      </a>`;

    return `
      <article
        class="project-card accent--${meta.accent}"
        id="projeto-${escapeHtml(meta.id)}"
        style="--i: ${index}"
        aria-labelledby="titulo-${escapeHtml(meta.id)}"
      >
        <div class="project-card__visual" aria-hidden="true">
          <span class="visual-index">${String(index + 1).padStart(2, "0")}</span>
          <span class="visual-ring"></span>
          <span class="visual-type">${escapeHtml(singleType(meta.type))}</span>
          <span class="project-card__icon">${icon(meta.icon)}</span>
        </div>
        <div class="project-card__body">
          <h3 class="project-card__title" id="titulo-${escapeHtml(meta.id)}">${escapeHtml(meta.title)}</h3>
          <p class="project-card__desc">${escapeHtml(summary)}</p>
          <div class="tech-row" aria-label="Tecnologias">${tags}</div>
          <div class="project-card__actions">${app}${docsButton}${githubButton}</div>
        </div>
      </article>`;
  };

  const renderFeatured = () => {
    const grid = $("#featured-grid");
    if (!grid || !state.projects.length) return;
    const items = FEATURED.filter(
      (item) => state.filter === "Todos" || item.type === state.filter,
    );
    grid.innerHTML = items.map(projectCardHtml).join("");
  };

  const setFilter = (filter) => {
    if (!FILTERS.some((item) => item.value === filter)) return;
    state.filter = filter;
    $$(".filter-chip", $("#filters") || document).forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
    });
    const status = $("#filter-status");
    if (status) {
      status.textContent = `Mostrando ${filterCount(filter)} ${
        filterCount(filter) === 1 ? "projeto" : "projetos"
      } em ${filter === "Todos" ? "todos os destaques" : filter}.`;
    }
    renderFeatured();
  };

  const jumpToProject = (id) => {
    const meta = FEATURED.find((item) => item.id === id);
    if (!meta) return;

    if (!state.projects.length) {
      state.pendingJump = id;
      return;
    }

    if (state.filter !== "Todos" && state.filter !== meta.type) setFilter("Todos");

    requestAnimationFrame(() => {
      const card = document.getElementById(`projeto-${id}`);
      if (!card) return;
      card.scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
        block: "center",
      });
      card.classList.add("is-highlight");
      window.setTimeout(() => card.classList.remove("is-highlight"), 2200);
    });
  };

  /* ---------- Catálogo de repositórios ---------- */
  const repoRowHtml = (project) => {
    const badges = [
      project.isFork ? '<span class="badge badge--fork">fork</span>' : "",
      isFresh(project.updatedAt) ? '<span class="badge badge--fresh">novo</span>' : "",
    ].join("");

    const description =
      project.summary || project.description || "Projeto disponível no GitHub.";
    const languages = Array.isArray(project.languages) ? project.languages : [];
    const metaParts = languages.slice(0, 3).map(
      (language) =>
        `<span class="lang"><span class="lang__dot" style="--lang-color: ${
          LANG_COLORS[language] || "var(--primary)"
        }"></span>${escapeHtml(language)}</span>`,
    );
    if (languages.length > 3) {
      metaParts.push(`<span class="lang lang--more">+${languages.length - 3}</span>`);
    }
    const updated = formatUpdated(project.updatedAt);
    if (updated) {
      metaParts.push(`<span class="repo-row__updated">atualizado em ${escapeHtml(updated)}</span>`);
    }

    const example = project.example
      ? `<details class="repo-example">
           <summary>Exemplo de uso ${icon("chevron")}</summary>
           <p>${escapeHtml(project.example)}</p>
         </details>`
      : "";

    const app = project.pageUrl
      ? `<a class="repo-action repo-action--filled" href="${escapeHtml(project.pageUrl)}" target="_blank" rel="noopener" aria-label="Abrir aplicativo ${escapeHtml(project.name)}">
           ${icon("arrow-out")}<span>Abrir</span>
         </a>`
      : "";
    const docsButton = `<button class="repo-action" type="button" data-docs="${escapeHtml(project.name)}" aria-label="Abrir documentação de ${escapeHtml(project.name)}">
        ${icon("docs")}<span>Docs</span>
      </button>`;
    const githubButton = `<a class="repo-action repo-action--icon" href="${escapeHtml(project.url)}" target="_blank" rel="noopener" aria-label="Abrir ${escapeHtml(project.name)} no GitHub" title="GitHub">
        ${icon("github")}
      </a>`;

    return `
      <article class="repo-row">
        <span class="repo-row__mark" aria-hidden="true">${escapeHtml(initials(project.name))}</span>
        <div class="repo-row__main">
          <div class="repo-row__title-line">
            <h3 class="repo-row__name">${escapeHtml(project.name)}</h3>
            ${badges}
          </div>
          <p class="repo-row__desc">${escapeHtml(description)}</p>
          ${example}
          <div class="repo-row__meta">${metaParts.join("")}</div>
        </div>
        <div class="repo-row__actions">${app}${docsButton}${githubButton}</div>
      </article>`;
  };

  const renderRepos = () => {
    const input = $("#repo-search");
    const list = $("#repo-list");
    if (!input || !list || !state.projects.length) return;

    const term = input.value.trim().toLowerCase();
    const matches = term
      ? state.projects.filter((project) =>
          [
            project.name,
            project.category,
            project.summary,
            project.description,
            project.example,
            project.primaryLanguage,
            ...(project.languages || []),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(term),
        )
      : state.projects;

    const visible = matches.slice(0, state.limit);
    list.innerHTML = visible.map(repoRowHtml).join("");

    const empty = $("#repo-empty");
    const more = $("#load-more");
    const count = $("#result-count");
    const clear = $("#clear-search");
    if (empty) empty.hidden = matches.length !== 0;
    if (more) more.hidden = state.limit >= matches.length;
    if (clear) clear.hidden = !input.value;

    if (count) {
      if (!matches.length) {
        count.textContent = "Nenhum resultado";
      } else {
        const noun = term
          ? matches.length === 1
            ? "resultado"
            : "resultados"
          : matches.length === 1
            ? "projeto"
            : "projetos";
        count.innerHTML = `Mostrando <strong>${visible.length}</strong> de ${matches.length} ${noun}`;
      }
    }
  };

  const clearSearch = () => {
    const input = $("#repo-search");
    if (!input) return;
    input.value = "";
    state.limit = 8;
    renderRepos();
    input.focus();
  };

  /* ---------- Estatísticas e carga do catálogo ---------- */
  const animateCount = (element, value) => {
    if (!element) return;
    const finalText = String(value).padStart(2, "0");
    if (reduceMotion.matches) {
      element.textContent = finalText;
      return;
    }
    cancelAnimationFrame(element._countFrame || 0);
    const start = performance.now();
    const duration = 900;
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = String(Math.round(value * eased)).padStart(2, "0");
      if (progress < 1) {
        element._countFrame = requestAnimationFrame(step);
      } else {
        element.textContent = finalText;
      }
    };
    element._countFrame = requestAnimationFrame(step);
  };

  const updateStats = () => {
    const languages = new Set(state.projects.flatMap((project) => project.languages || []));
    animateCount($("#stat-featured"), FEATURED.length);
    animateCount($("#stat-repos"), state.projects.length);
    animateCount($("#stat-langs"), languages.size);
  };

  const loadingMarkup = `
    <div class="skeleton-card" aria-hidden="true"></div>
    <div class="skeleton-card" aria-hidden="true"></div>
    <div class="skeleton-card" aria-hidden="true"></div>`;

  const loadProjects = async () => {
    const grid = $("#featured-grid");
    if (grid) grid.innerHTML = loadingMarkup;

    try {
      const response = await fetch("projects.yaml", { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data.projects)) throw new Error("Catálogo em formato inesperado.");

      state.projects = data.projects
        .slice()
        .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));

      renderHeroStage();
      renderFeatured();
      renderRepos();
      updateStats();

      if (state.pendingJump) {
        const pending = state.pendingJump;
        state.pendingJump = null;
        jumpToProject(pending);
      }
    } catch (error) {
      console.error("Não foi possível carregar projects.yaml:", error);
      if (grid) {
        grid.innerHTML = `
          <div class="grid-message" role="alert">
            <span class="grid-message__icon">${icon("folder")}</span>
            <h3>Não foi possível carregar os projetos</h3>
            <p>Verifique sua conexão e tente novamente em instantes.</p>
            <button class="btn btn--filled" type="button" data-retry>
              ${icon("sparkle")}<span>Tentar novamente</span>
            </button>
          </div>`;
      }
      const count = $("#result-count");
      if (count) count.textContent = "Catálogo indisponível";
      const more = $("#load-more");
      if (more) more.hidden = true;
    }
  };

  /* ---------- Leitor de documentação ---------- */
  const docsDialog = $("#docs-dialog");
  let markdownRenderer = null;

  const getMarkdown = () => {
    if (markdownRenderer) return markdownRenderer;
    if (typeof window.markdownit !== "function") return null;
    markdownRenderer = window.markdownit({ html: false, linkify: true });
    return markdownRenderer;
  };

  const renderDocument = (paper, file, content, project) => {
    paper.classList.remove("plaintext");

    if (/\.(txt|rst)$/i.test(file) || /^licen[cs]e$/i.test(file)) {
      paper.classList.add("plaintext");
      paper.textContent = content;
      return;
    }

    const markdown = getMarkdown();
    if (!markdown) {
      paper.classList.add("plaintext");
      paper.textContent = content;
      return;
    }

    // Raw HTML is disabled in markdown-it. Resolve relative paths against the
    // source repository before loading links and images.
    const template = document.createElement("template");
    template.innerHTML = markdown.render(content);
    const body = template.content;
    const rawBase = `${project.url.replace("github.com/", "raw.githubusercontent.com")}/HEAD/`;
    const blobBase = `${project.url}/blob/HEAD/${encodeURIComponent(file)}`;

    const headings = new Map();
    for (const heading of body.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
      const slug = heading.textContent
        .trim()
        .toLowerCase()
        .replace(/[^\p{L}\p{N}_ -]/gu, "")
        .replaceAll(" ", "-");
      let key = slug;
      for (let n = 1; headings.has(key); n++) key = `${slug}-${n}`;
      headings.set(key, heading);
    }

    for (const anchor of body.querySelectorAll("a")) {
      const href = anchor.getAttribute("href") || "";
      if (href.startsWith("#")) {
        const target = [...headings].find(
          ([slug]) => `#${encodeURIComponent(slug)}` === href,
        )?.[1];
        if (target) {
          anchor.onclick = (event) => {
            event.preventDefault();
            target.scrollIntoView({
              block: "start",
              behavior: reduceMotion.matches ? "auto" : "smooth",
            });
          };
          continue;
        }
      }
      try {
        const resolved = new URL(href.replace(/^\/(?!\/)/, ""), blobBase);
        anchor.href = resolved.href;
      } catch {
        anchor.removeAttribute("href");
        continue;
      }
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }

    for (const image of body.querySelectorAll("img")) {
      const src = image.getAttribute("src") || "";
      try {
        image.src = new URL(src.replace(/^\/(?!\/)/, ""), rawBase).href;
      } catch {
        image.remove();
        continue;
      }
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      if (!image.hasAttribute("alt")) image.alt = "";
    }

    paper.replaceChildren(body);
  };

  const docsLink = (url, label, iconName) => `
    <a class="btn btn--sm" href="${escapeHtml(url)}" target="_blank" rel="noopener">
      ${icon(iconName)}<span>${escapeHtml(label)}</span>
    </a>`;

  const closeDocs = () => {
    docs.request++;
    docs.controller?.abort();
    docs.controller = null;
    if (docsDialog?.open) docsDialog.close();
  };

  const readDoc = async (index) => {
    const project = docs.project;
    const file = docs.files[index];
    if (!project || !file) return;

    const local = project.name === "dl_landing";
    const encodedFile = encodeURIComponent(file);
    const src = local
      ? encodedFile
      : `https://raw.githubusercontent.com/lluz55/${encodeURIComponent(project.name)}/HEAD/${encodedFile}`;
    const original = local ? encodedFile : `${project.url}/blob/HEAD/${encodedFile}`;

    docs.request++;
    const request = docs.request;
    docs.controller?.abort();
    const controller = new AbortController();
    docs.controller = controller;

    $$(".docs-tab", docsDialog).forEach((button, buttonIndex) => {
      button.setAttribute("aria-pressed", String(buttonIndex === index));
    });

    const toolbar = $("#docs-toolbar");
    const content = $("#docs-content");
    toolbar.innerHTML = `<a class="doc-original" href="${escapeHtml(original)}" target="_blank" rel="noopener">
      ${icon("arrow-out")}<span>Abrir original</span>
    </a>`;
    content.className = "paper";
    content.innerHTML = `<div class="doc-loading" role="status" aria-label="Carregando documento"><i></i><i></i><i></i><i></i><i></i><i></i></div>`;

    try {
      const response = await fetch(src, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (request !== docs.request) return;
      renderDocument(content, file, text, project);
    } catch (error) {
      if (error?.name === "AbortError" || request !== docs.request) return;
      content.className = "paper";
      content.innerHTML = `
        <div class="doc-message" role="alert">
          <strong>Não foi possível carregar o documento.</strong>
          <p>Use o link “Abrir original” acima para acessar o arquivo diretamente no repositório.</p>
        </div>`;
    }
  };

  const openDocs = (name) => {
    if (!docsDialog) return;
    const project = state.projects.find((item) => item.name === name);
    if (!project) return;

    docs.project = project;
    docs.files = Array.isArray(project.documents) ? project.documents.slice() : [];
    docs.request++;
    docs.controller?.abort();
    docs.controller = null;

    $("#docs-kicker").textContent = "Documentação";
    $("#docs-title").textContent = project.name;
    $("#docs-tabs").innerHTML = docs.files
      .map(
        (file, index) =>
          `<button class="docs-tab" type="button" data-file="${index}" aria-pressed="false">${escapeHtml(file)}</button>`,
      )
      .join("");
    $("#docs-toolbar").innerHTML = "";
    $("#docs-content").className = "paper";
    $("#docs-content").innerHTML = "";
    $("#docs-footer").innerHTML = [
      docsLink(`${project.url}/commits/HEAD/`, "Histórico de commits", "commits"),
      project.release ? docsLink(project.release, "Última versão", "tag") : "",
      docsLink(project.url, "GitHub", "github"),
    ].join("");

    if (!docsDialog.open) docsDialog.showModal();

    if (docs.files.length) {
      readDoc(0);
    } else {
      $("#docs-content").innerHTML = `
        <div class="doc-message">
          <strong>Nenhum documento localizado na raiz.</strong>
          <p>Consulte os arquivos e as alterações diretamente no GitHub.</p>
        </div>`;
    }
  };

  /* ---------- Movimento, navegação e interações ---------- */
  const initReveal = () => {
    const items = $$("[data-reveal]");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || reduceMotion.matches) {
      items.forEach((item) => item.classList.add("reveal", "is-inview"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-inview");
          instance.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((item) => {
      item.classList.add("reveal");
      observer.observe(item);
    });
  };

  const initNavigation = () => {
    const header = $("#site-header");
    const links = $$("[data-section]");
    const sections = ["inicio", "projetos", "repositorios"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!links.length || !sections.length) return;

    const setActive = (id) => {
      links.forEach((link) => {
        if (link.dataset.section === id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };

    const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const hash = location.hash.replace("#", "");
    setActive(["projetos", "repositorios"].includes(hash) ? hash : "inicio");

    if (!("IntersectionObserver" in window)) return;
    const visibility = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visibility.set(entry.target.id, entry.isIntersecting));
        const active = sections.find((section) => visibility.get(section.id));
        if (active) setActive(active.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
  };

  const initParallax = () => {
    const stage = $("#hero-stage");
    if (!stage || !matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    const apply = () => {
      frame = 0;
      stage.style.setProperty("--mx", targetX.toFixed(3));
      stage.style.setProperty("--my", targetY.toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    stage.addEventListener("pointermove", (event) => {
      if (reduceMotion.matches) return;
      const rect = stage.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      schedule();
    });
    stage.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      schedule();
    });
  };

  const initRipple = () => {
    document.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || reduceMotion.matches) return;
      const target = event.target instanceof Element ? event.target : null;
      const host = target?.closest("button, .btn, .icon-button");
      if (!host || host.disabled || host.classList.contains("theme-switch")) return;
      if (host.getAttribute("aria-disabled") === "true") return;

      const rect = host.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.1;
      const ink = document.createElement("span");
      ink.className = "ripple-ink";
      ink.setAttribute("aria-hidden", "true");
      ink.style.width = `${size}px`;
      ink.style.height = `${size}px`;
      ink.style.left = `${event.clientX - rect.left - size / 2}px`;
      ink.style.top = `${event.clientY - rect.top - size / 2}px`;
      host.appendChild(ink);
      ink.addEventListener("animationend", () => ink.remove(), { once: true });
      window.setTimeout(() => ink.remove(), 900);
    });
  };

  const handleSearch = () => {
    const input = $("#repo-search");
    if (!input) return;
    state.limit = 8;
    const clear = $("#clear-search");
    if (clear) clear.hidden = !input.value;
    if (state.projects.length) renderRepos();
  };

  const handleDocumentClick = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const docsButton = target.closest("[data-docs]");
    if (docsButton) {
      openDocs(docsButton.dataset.docs);
      return;
    }
    const jump = target.closest("[data-jump]");
    if (jump) {
      jumpToProject(jump.dataset.jump);
      return;
    }
    const filter = target.closest("[data-filter]");
    if (filter) {
      setFilter(filter.dataset.filter);
      return;
    }
    if (target.closest("[data-retry]")) {
      loadProjects();
      return;
    }
    if (target.closest("[data-clear-search]")) {
      clearSearch();
      return;
    }
    if (target.closest("#docs-close")) {
      closeDocs();
      return;
    }
    const tab = target.closest("[data-file]");
    if (tab && docsDialog?.contains(tab)) {
      readDoc(Number(tab.dataset.file));
    }
  };

  const init = () => {
    initTheme();
    renderTicker();
    renderFilters();
    renderHeroStage();
    initReveal();
    initNavigation();
    initParallax();
    initRipple();
    animateCount($("#stat-featured"), FEATURED.length);

    const searchInput = $("#repo-search");
    searchInput?.addEventListener("input", handleSearch);
    searchInput?.addEventListener("search", handleSearch);

    $("#load-more")?.addEventListener("click", () => {
      state.limit += 12;
      renderRepos();
    });

    document.addEventListener("click", handleDocumentClick);

    docsDialog?.addEventListener("click", (event) => {
      if (event.target === docsDialog) closeDocs();
    });
    docsDialog?.addEventListener("close", () => {
      docs.request++;
      docs.controller?.abort();
      docs.controller = null;
    });

    loadProjects();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

