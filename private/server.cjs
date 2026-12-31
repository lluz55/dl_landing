// Private companion to the static site. Install outside the published directory.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { homedir } = require("node:os");
const markdownItPath = [
  path.join(__dirname, "markdown-it.min.js"),
  path.join(__dirname, "..", "vendor", "markdown-it.min.js"),
].find((candidate) => fs.existsSync(candidate));
const md = require(markdownItPath)({ html: false });
const base = "/dl-landing/";
const publicHome = "https://lluz55.github.io/dl_landing/";
const gate = "http://127.0.0.1:4180/oauth2/";
const owner = "lluz55";
const escape = (value) => md.utils.escapeHtml(value);
const catalog = JSON.parse(
  fs.readFileSync(
    path.join(homedir(), ".config/dl-landing/catalog.json"),
    "utf8",
  ),
);

const files = ["README.md", "CHANGELOG.md"];
const docs = new Map();

const sprite = `
  <svg class="svg-sprite" aria-hidden="true" focusable="false">
    <symbol id="i-code" viewBox="0 0 24 24"><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-2.5-11-3 14" /></symbol>
    <symbol id="i-arrow-out" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></symbol>
    <symbol id="i-arrow-left" viewBox="0 0 24 24"><path d="M19 12H5m0 0 6-6m-6 6 6 6" /></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5a8.7 8.7 0 1 0 10.7 10.7Z" /></symbol>
    <symbol id="i-logout" viewBox="0 0 24 24"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4m4-4H9" /></symbol>
    <symbol id="i-github" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></symbol>
    <symbol id="i-docs" viewBox="0 0 24 24"><path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M8 13h8m-8 4h6" /></symbol>
    <symbol id="i-lock" viewBox="0 0 24 24"><rect x="4.5" y="10" width="15" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></symbol>
    <symbol id="i-folder" viewBox="0 0 24 24"><path d="M3 8a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z" /></symbol>
    <symbol id="i-sparkle" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 2c.6 5.3 4.7 9.4 10 10-5.3.6-9.4 4.7-10 10-.6-5.3-4.7-9.4-10-10 5.3-.6 9.4-4.7 10-10Z" /></symbol>
    <symbol id="i-wallet" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="4" /><path d="M3 10h18M16 15h2M6 6V5a2 2 0 0 1 2-2h7" /></symbol>
    <symbol id="i-image" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="4" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m4 17 5-5 4 4 3-3 4 4" /></symbol>
    <symbol id="i-share" viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.2 10.8 7.6-3.6m-7.6 6 7.6 3.6" /></symbol>
    <symbol id="i-battery" viewBox="0 0 24 24"><rect x="2.5" y="7" width="17" height="10" rx="3" /><path d="M22 10.5v3M6.5 10v4m4-4v4m4-4v4" /></symbol>
    <symbol id="i-store" viewBox="0 0 24 24"><path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9" /><path d="M3 6.5 4.6 4h14.8L21 6.5a2.8 2.8 0 0 1-4.5 2.2A2.8 2.8 0 0 1 12 9a2.8 2.8 0 0 1-4.5-.3A2.8 2.8 0 0 1 3 6.5Z" /><path d="M9 20v-5h6v5" /></symbol>
    <symbol id="i-link" viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L11.5 6" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.7-1.6" /></symbol>
  </svg>`;
const icon = (name, extra = "") =>
  `<svg class="icon${extra ? ` ${extra}` : ""}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
const pad = (value) => String(value).padStart(2, "0");

const accents = [
  { name: "fin", icon: "wallet" },
  { name: "tagger", icon: "image" },
  { name: "p2p", icon: "share" },
  { name: "battery", icon: "battery" },
  { name: "store", icon: "store" },
  { name: "conn", icon: "link" },
];

const counts = { projects: catalog.length, github: 0, docs: 0 };
const cards = catalog
  .map(([name, description, onGithub], i) => {
    if (!/^[a-zA-Z0-9_.-]+$/.test(name) || name === "..")
      throw Error("Invalid project");
    const accent = accents[i % accents.length];
    const repo = "https://github.com/" + owner + "/" + encodeURIComponent(name);
    const actions = [];
    if (onGithub) {
      counts.github++;
      actions.push(
        `<a class="btn btn--filled btn--sm" href="${repo}" target="_blank" rel="noopener" aria-label="Abrir ${escape(name)} no GitHub">${icon("github")}<span>GitHub</span></a>`,
      );
    }
    for (const file of files) {
      const source = path.join(homedir(), "dev", name, file);
      if (!fs.existsSync(source) || !fs.lstatSync(source).isFile()) continue;
      const url = base + i + "/" + file;
      docs.set(url, { name, source, file, onGithub });
      counts.docs++;
      actions.push(
        `<a class="btn btn--tonal btn--sm" href="${url}" aria-label="Ler ${escape(file)} de ${escape(name)}">${icon("docs")}<span>${escape(file)}</span></a>`,
      );
    }
    return `<article class="project-card accent--${accent.name}" style="--i: ${i}">
      <div class="project-card__visual" aria-hidden="true">
        <span class="visual-index">${pad(i + 1)}</span>
        <span class="visual-ring"></span>
        <span class="visual-type">${onGithub ? "GitHub privado" : "Local"}</span>
        <span class="project-card__icon">${icon(accent.icon)}</span>
      </div>
      <div class="project-card__body">
        <h3 class="project-card__title">${escape(name)}</h3>
        <p class="project-card__desc">${escape(description)}</p>
        <div class="project-card__actions">${
          actions.length
            ? actions.join("")
            : '<span class="project-card__empty">Sem links disponíveis por enquanto.</span>'
        }</div>
      </div>
    </article>`;
  })
  .join("");

const homeContent = `<section class="hero">
  <div class="hero__copy">
    <p class="eyebrow">
      <span class="eyebrow__dot" aria-hidden="true"></span>
      Área restrita
      <span class="eyebrow__tag">Acesso via GitHub</span>
    </p>
    <h1>
      <span class="hero__line">Projetos</span>
      <span class="hero__pill">privados.</span>
    </h1>
    <p class="hero__lead">
      O que ainda não está na vitrine pública, reunido em um só lugar:
      repositórios privados, documentos locais e os próximos projetos em andamento.
    </p>
    <div class="hero__chips">
      <span class="info-chip">${icon("lock")}<span>Sessão protegida pelo GitHub</span></span>
      <span class="info-chip">${icon("folder")}<span>${counts.docs} documentos locais</span></span>
    </div>
  </div>
  <aside class="hero-panel" aria-label="Resumo da área privada">
    <span class="hero-panel__spark" aria-hidden="true">${icon("sparkle")}</span>
    <p class="hero-panel__label">Seu acervo privado</p>
    <dl class="hero-stats">
      <div><dt>Projetos</dt><dd>${pad(counts.projects)}</dd></div>
      <div><dt>Documentos</dt><dd>${pad(counts.docs)}</dd></div>
      <div><dt>No GitHub</dt><dd>${pad(counts.github)}</dd></div>
    </dl>
    <p class="hero-panel__note">
      ${counts.github} repositórios no GitHub e ${counts.projects - counts.github} projetos somente locais.
    </p>
  </aside>
</section>
<section class="catalog" aria-labelledby="catalog-title">
  <header class="section-head">
    <div>
      <p class="eyebrow">01 · Catálogo privado</p>
      <h2 class="section-title" id="catalog-title">Projetos <em>internos</em></h2>
    </div>
    <p class="section-note">${counts.projects} projetos · ${counts.docs} documentos</p>
  </header>
  <div class="project-grid">${cards}</div>
</section>`;

function documentContent(doc, text, theme) {
  const repo =
    "https://github.com/" + owner + "/" + encodeURIComponent(doc.name);
  return `<section class="docs-view">
    <a class="btn btn--tonal btn--sm back-link" href="${base}${theme ? "?theme=" + theme : ""}">${icon("arrow-left")}<span>Projetos privados</span></a>
    <header class="docs-head">
      <span class="docs-icon" aria-hidden="true">${icon("docs")}</span>
      <div class="docs-head__copy">
        <p class="eyebrow">Documento local <span class="eyebrow__tag">${doc.onGithub ? "GitHub privado" : "Local"}</span></p>
        <h1 class="docs-title">${escape(doc.name)}</h1>
        <p class="docs-meta">
          <span class="doc-pill">${icon("docs")}<span>${escape(doc.file)}</span></span>
          ${
            doc.onGithub
              ? `<a class="doc-link" href="${repo}" target="_blank" rel="noopener">Abrir no GitHub ${icon("arrow-out")}</a>`
              : ""
          }
        </p>
      </div>
    </header>
    <article class="paper">${md.render(text)}</article>
  </section>`;
}

const fontFile = [
  path.join(__dirname, "roboto-flex-latin.woff2"),
  path.join(__dirname, "..", "vendor", "roboto-flex-latin.woff2"),
].find((candidate) => fs.existsSync(candidate));
const fontFace = fontFile
  ? `@font-face {
  font-family: "Roboto Flex";
  src: url("data:font/woff2;base64,${fs.readFileSync(fontFile).toString("base64")}") format("woff2");
  font-style: normal;
  font-weight: 100 1000;
  font-stretch: 25% 151%;
  font-display: swap;
}\n`
  : "";
const css =
  fontFace + fs.readFileSync(path.join(__dirname, "styles.css"), "utf8");

function page(content, theme, title = "Projetos privados") {
  const home = publicHome + (theme ? "?theme=" + theme : "");
  const privateHome = base + (theme ? "?theme=" + theme : "");
  const current = (value) =>
    theme === value ? ' aria-current="true"' : "";
  return `<!doctype html>
<html lang="pt-BR" data-theme="${escape(theme)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="robots" content="noindex, nofollow">
  <title>${escape(title)} · Lucas Luz</title>
  <style>${css}</style>
</head>
<body class="private">
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  ${sprite}
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="${privateHome}" aria-label="Lucas Luz — área privada">
        <span class="brand__mark" aria-hidden="true">${icon("code")}</span>
        <span class="brand__name">Lucas Luz</span>
        <span class="brand__badge">Privada</span>
      </a>
      <nav class="header-actions" aria-label="Ações da área privada">
        <a class="btn btn--outlined btn--sm header-link" href="${home}" target="_blank" rel="noopener" aria-label="Abrir vitrine pública">
          ${icon("arrow-out")}<span>Vitrine</span>
        </a>
        <div class="theme-switch" role="group" aria-label="Tema">
          <a class="theme-switch__option theme-switch__option--sun" href="?theme=light" aria-label="Usar tema claro" title="Usar tema claro"${current("light")}>${icon("sun")}</a>
          <a class="theme-switch__option theme-switch__option--moon" href="?theme=dark" aria-label="Usar tema escuro" title="Usar tema escuro"${current("dark")}>${icon("moon")}</a>
          <span class="theme-switch__thumb" aria-hidden="true"></span>
        </div>
        <a class="icon-button icon-button--outlined" href="/oauth2/sign_out?rd=%2Foauth2%2Fsign_in" title="Sair da sessão compartilhada" aria-label="Sair da sessão compartilhada">${icon("logout")}</a>
      </nav>
    </div>
  </header>
  <main id="conteudo">${content}</main>
  <footer class="site-footer">
    <div class="footer-brand">
      <span class="brand__mark brand__mark--small" aria-hidden="true">${icon("code")}</span>
      <span>Feito com código aberto por <strong>Lucas Luz</strong></span>
    </div>
    <p class="footer-note">Área privada protegida pela sua sessão do GitHub.</p>
  </footer>
</body>
</html>`;
}

async function authorize(cookie, request = fetch) {
  if (!cookie) return false;
  const response = await request(gate + "userinfo", {
    headers: { cookie },
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 401 || response.status === 403) return false;
  if (!response.ok) throw Error("OAuth unavailable");
  const { user, preferredUsername } = await response.json();
  return (
    String(user) === "48956502" ||
    user === owner ||
    (!user && preferredUsername === owner)
  );
}

function handler(check = authorize) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; font-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; sandbox allow-top-navigation-by-user-activation",
    );
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    try {
      const parsed = new URL(req.url || "/", "http://private.local");
      const choice = parsed.searchParams.get("theme");
      const selected = ["dark", "light", "auto"].includes(choice) ? choice : "";
      const saved = req.headers.cookie?.match(
        /(?:^|; *)dl_landing_theme=(dark|light)(?:;|$)/,
      )?.[1];
      const theme = selected === "auto" ? "" : selected || saved || "";
      if (!(await check(req.headers.cookie)))
        return res
          .writeHead(302, {
            Location:
              "/oauth2/start?rd=" +
              encodeURIComponent(base + (selected ? "?theme=" + selected : "")),
          })
          .end();
      if (selected)
        res.setHeader(
          "Set-Cookie",
          `dl_landing_theme=${theme}; Path=${base}; Secure; HttpOnly; SameSite=Lax; Max-Age=${theme ? 31536000 : 0}`,
        );

      // Accept both proxy-stripped paths and direct requests with the prefix.
      let rel = parsed.pathname;
      if (rel === "/dl-landing" || rel.startsWith("/dl-landing/"))
        rel = rel.slice("/dl-landing".length) || "/";
      rel = rel.replace(/^\/+/, "");

      const url = base + rel;
      if (!rel)
        return res.end(
          req.method === "HEAD"
            ? undefined
            : page(homeContent, theme, "Projetos privados"),
        );
      const doc = docs.get(url);
      if (!doc) return res.writeHead(404).end();
      const text = await fs.promises.readFile(doc.source, {
        encoding: "utf8",
        flag: fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW,
      });
      return res.end(
        req.method === "HEAD"
          ? undefined
          : page(
              documentContent(doc, text, theme),
              theme,
              `${doc.name} · ${doc.file}`,
            ),
      );
    } catch {
      res.writeHead(503).end("Área privada indisponível.");
    }
  };
}
if (require.main === module)
  http.createServer(handler()).listen(4192, "127.0.0.1");
module.exports = { handler, authorize };
