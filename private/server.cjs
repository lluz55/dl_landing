// Private companion to the static site. Install outside the published directory.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { homedir } = require("node:os");
const md = require("./markdown-it.min.js")({ html: false });
const base = "/dl-landing/";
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
const cards = catalog
  .map(([name, description, onGithub], i) => {
    if (!/^[a-zA-Z0-9_.-]+$/.test(name) || name === "..")
      throw Error("Invalid project");
    const repo = "https://github.com/" + owner + "/" + name;
    const links = onGithub ? [`<a href="${repo}">GitHub ↗</a>`] : [];
    for (const file of files) {
      const source = path.join(homedir(), "dev", name, file);
      if (!fs.existsSync(source) || !fs.lstatSync(source).isFile()) continue;
      const url = base + i + "/" + file;
      docs.set(url, { name, source });
      links.push(`<a href="${url}">${file}</a>`);
    }
    return `<article><div class="copy"><small>${onGithub ? "GitHub privado" : "Local"}</small><h3>${escape(name)}</h3><p>${escape(description)}</p><footer>${links.join(" ")}</footer></div></article>`;
  })
  .join("");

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

const css = fs.readFileSync(path.join(__dirname, "styles.css"), "utf8");
function page(content, theme) {
  const home =
    "https://lluz55.github.io/dl_landing/" + (theme ? "?theme=" + theme : "");
  return `<!doctype html><html lang="pt-BR" data-theme="${theme}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Projetos privados · Lucas Luz</title>
  <style>${css}</style>
  <body class="private">
  <header><nav>
  <a class="brand" href="${home}"><b>&lt;/&gt;</b> Lucas Luz</a>
  <a class="github" href="${home}">Vitrine ↗</a>
  <a class="github" href="/oauth2/sign_out?rd=%2Foauth2%2Fsign_in" title="Sair da sessão compartilhada" aria-label="Sair da sessão compartilhada">Sair</a>
  <a class="switch moon" href="?theme=dark" aria-label="Ativar modo noturno" title="Ativar modo noturno"><svg viewBox="0 0 24 24"><path d="M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z"/></svg></a>
  <a class="switch sun" href="?theme=light" aria-label="Ativar modo claro" title="Ativar modo claro"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg></a>
  </nav></header><main>${content}</main></body></html>`;
}
function handler(check = authorize) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; sandbox allow-top-navigation-by-user-activation",
    );
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    try {
      const choice = new URLSearchParams(req.url.split("?")[1]).get("theme");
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
      const url = base + req.url.split("?")[0].replace(/^\//, "");
      if (selected)
        res.setHeader(
          "Set-Cookie",
          `dl_landing_theme=${theme}; Path=${base}; Secure; HttpOnly; SameSite=Lax; Max-Age=${theme ? 31536000 : 0}`,
        );
      if (url === base)
        return res.end(
          page(
            `<small>ÁREA RESTRITA</small><h1>Projetos privados<span>.</span></h1><div id="cards">${cards}</div>`,
            theme,
          ),
        );
      const doc = docs.get(url);
      if (!doc) return res.writeHead(404).end();
      const text = await fs.promises.readFile(doc.source, {
        encoding: "utf8",
        flag: fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW,
      });
      res.end(
        page(
          `<a class="private-login" href="${base}">← Projetos privados</a><h2>${escape(doc.name)}</h2><section class="paper">${md.render(text)}</section>`,
          theme,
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
