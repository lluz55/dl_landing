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
    return `<article><small>${onGithub ? "GitHub privado" : "Local"}</small><h2>${escape(name)}</h2><p>${escape(description)}</p><footer>${links.join(" ")}</footer></article>`;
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

function page(content) {
  return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Projetos privados</title>
  <style>:root{color-scheme:light dark;--accent:light-dark(#3159ed,#98b6ff);--line:light-dark(#dae0ef,#33415a)}
  body{font:16px/1.6 system-ui;margin:3em auto;width:min(92%,1060px);background:light-dark(#f9fafc,#0e1420);color:light-dark(#141e35,#edf2ff);overflow-wrap:anywhere}
  nav,footer{display:flex;gap:16px;flex-wrap:wrap}nav{justify-content:space-between}
  a,small{color:var(--accent);font-weight:600}a{text-decoration:none}a:hover{text-decoration:underline}
  main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px}
  article{padding:22px;background:light-dark(white,#182132);border:1px solid var(--line);border-radius:18px;display:flex;flex-direction:column;min-width:0}
  h2{font-size:20px;margin:.4em 0}footer{margin-top:auto;font-size:14px}pre,table{display:block;overflow:auto}pre,td,th{padding:10px;border:1px solid var(--line)}img{display:none}</style>
  <nav><a href="https://lluz55.github.io/dl_landing/">← Vitrine pública</a><a href="${base}">Projetos privados</a><a href="/oauth2/sign_out?rd=%2Foauth2%2Fsign_in">Sair da sessão compartilhada</a></nav>${content}</html>`;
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
      if (!(await check(req.headers.cookie)))
        return res
          .writeHead(302, {
            Location: "/oauth2/start?rd=" + encodeURIComponent(base),
          })
          .end();
      const url = base + req.url.split("?")[0].replace(/^\//, "");
      if (url === base)
        return res.end(page(`<h1>Projetos privados</h1><main>${cards}</main>`));
      const doc = docs.get(url);
      if (!doc) return res.writeHead(404).end();
      const text = await fs.promises.readFile(doc.source, {
        encoding: "utf8",
        flag: fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW,
      });
      res.end(
        page(
          `<h1>${escape(doc.name)}</h1><article>${md.render(text)}</article>`,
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
