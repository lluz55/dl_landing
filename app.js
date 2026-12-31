const $ = (selector) => document.querySelector(selector);
const escapeText = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const github = (url) =>
  `<a href="${escapeText(url)}" target="_blank" rel="noopener">${$(".github svg").outerHTML} GitHub ↗</a>`;
const featured = {
  dl_bestfin: [
    "BestFin",
    "Aplicativos",
    "Organize receitas e despesas e acompanhe seu saldo ao longo do mês.",
  ],
  image_tagger: [
    "Image Tagger",
    "Aplicativos",
    "Marque pontos de uma foto com etiquetas diretamente no navegador.",
  ],
  dl_share_p2p: [
    "DL Share P2P",
    "Ferramentas",
    "Transfira arquivos entre dois navegadores usando uma conexão WebRTC.",
  ],
  battery_up: [
    "Battery Up",
    "Ferramentas",
    "Veja quanto tempo o notebook passou funcionando só com a bateria.",
  ],
  dl_store: [
    "DL Store",
    "Aplicativos",
    "Distribua aplicativos Android em uma loja privada com atualizações automáticas.",
  ],
  dl_conn: [
    "DL Conn",
    "Ferramentas",
    "Acesse serviços locais por um túnel com controle de acesso via Nostr.",
  ],
};

const markdown = window.markdownit({ html: false, linkify: true });

function renderDocument(paper, file, content, repo) {
  if (/\.(txt|rst)$/i.test(file) || /^licen[cs]e$/i.test(file)) {
    paper.classList.add("plaintext");
    paper.textContent = content;
    return;
  }
  // Raw HTML is disabled. Resolve paths against the source repo before loading images.
  const template = document.createElement("template");
  template.innerHTML = markdown.render(content);
  const body = template.content;
  const raw =
    repo.url.replace("github.com/", "raw.githubusercontent.com/") + "/HEAD/";
  const headings = new Map();
  for (const heading of body.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
    const slug = heading.textContent
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}_ -]/gu, "")
      .replaceAll(" ", "-");
    let key = slug;
    for (let n = 1; headings.has(key); n++) key = slug + "-" + n;
    headings.set(key, heading);
  }
  for (const a of body.querySelectorAll("a")) {
    const href = a.getAttribute("href");
    if (href.startsWith("#")) {
      const target = [...headings].find(
        ([slug]) => "#" + encodeURIComponent(slug) === href,
      )?.[1];
      if (target) {
        a.onclick = (event) => {
          event.preventDefault();
          target.scrollIntoView({ block: "nearest" });
        };
        continue;
      }
    }
    a.href = new URL(
      href.replace(/^\/(?!\/)/, ""),
      repo.url + "/blob/HEAD/" + encodeURIComponent(file),
    );
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  for (const img of body.querySelectorAll("img")) {
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    img.src = new URL(img.getAttribute("src").replace(/^\/(?!\/)/, ""), raw);
  }
  paper.replaceChildren(body);
}

function appLink(p) {
  return p.pageUrl
    ? `<a class="app-link" href="${escapeText(p.pageUrl)}" target="_blank" rel="noopener">Abrir aplicativo ↗</a>`
    : "";
}

function docsButton(p) {
  return `<button class="docs" data-docs="${escapeText(p.name)}">Documentação</button>`;
}

function openDocs(p) {
  const files = p.documents || [];
  const link = (url, label) =>
    `<a target="_blank" rel="noopener" href="${escapeText(url)}">${label} ↗</a>`;
  modal.classList.add("reader");
  $("#detail").innerHTML =
    `<small>DOCUMENTAÇÃO</small><h2>${escapeText(p.name)}</h2>
    <div class="tabs">${files.map((file, i) => `<button data-file="${i}">${escapeText(file)}</button>`).join("")}</div>
    <div id="document" aria-live="polite"></div>
    <footer>${link(p.url + "/commits/HEAD/", "Histórico de commits")}${p.release ? link(p.release, "Última versão") : ""}${github(p.url)}</footer>`;
  const area = $("#document");
  async function read(index) {
    const file = files[index];
    const local = p.name === "dl_landing";
    const path = encodeURIComponent(file);
    const src = local
      ? path
      : `https://raw.githubusercontent.com/lluz55/${encodeURIComponent(p.name)}/HEAD/${path}`;
    const original = local ? path : p.url + "/blob/HEAD/" + path;
    area.innerHTML =
      link(original, "Abrir original") + '<div class="paper">Carregando…</div>';
    const paper = area.querySelector(".paper");
    area.parentNode
      .querySelectorAll("[data-file]")
      .forEach((button, i) => button.setAttribute("aria-pressed", i === index));
    try {
      const response = await fetch(src);
      if (!response.ok) throw Error();
      const content = await response.text();
      renderDocument(paper, file, content, p);
    } catch {
      paper.textContent =
        "Não foi possível carregar o texto. Use o link acima para abrir o documento original.";
    }
  }
  $(".tabs").onclick = (e) => {
    if (e.target.matches("[data-file]")) read(Number(e.target.dataset.file));
  };
  if (files.length) read(0);
  else
    area.textContent =
      "Nenhum documento localizado na raiz. Consulte os arquivos e as alterações no GitHub.";
  modal.showModal();
  modal.scrollTop = 0;
}

let projects = [];
function showCards(filter) {
  $("#filters").innerHTML = ["Todos", "Aplicativos", "Ferramentas"]
    .map((f) => `<button aria-pressed="${f === filter}">${f}</button>`)
    .join("");
  $("#cards").innerHTML = Object.entries(featured)
    .map(([id, [title, type, summary]]) => {
      const p = projects.find((item) => item.name === id);
      if (!p || (filter !== "Todos" && filter !== type)) return "";
      return `<article>
      <div class="copy"><h3>${title}</h3><p>${summary}</p>
      <div class="tags">${p.languages
        .slice(0, 3)
        .map((l) => `<span>${escapeText(l)}</span>`)
        .join("")}</div>
      ${appLink(p)}<footer>${docsButton(p)}${github(p.url)}</footer></div></article>`;
    })
    .join("");
}
$("#filters").onclick = (e) => {
  if (e.target.matches("button")) showCards(e.target.textContent);
};
const modal = $("dialog");
document.onclick = (e) => {
  const docs = e.target.closest("[data-docs]");
  if (docs) return openDocs(projects.find((p) => p.name === docs.dataset.docs));
};
$(".close").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) modal.close();
};

let limit = 8;
function list() {
  const term = $("input").value.trim().toLowerCase();
  const matches = projects.filter((p) =>
    [p.name, ...p.languages, p.summary, p.description]
      .join(" ")
      .toLowerCase()
      .includes(term),
  );
  $("sup").textContent = matches.length;
  $("#list").innerHTML =
    matches
      .slice(0, limit)
      .map(
        (
          p,
        ) => `<div class="row"><div><strong>${escapeText(p.name)}</strong> ${p.isFork ? " · Fork" : ""} · ${escapeText(p.primaryLanguage || "Documentação")}
    <p>${escapeText(featured[p.name]?.[2] || p.summary || p.description || "")}</p>${p.example ? `<details><summary>Exemplo de uso</summary><p>${escapeText(p.example)}</p></details>` : ""}</div>
    ${docsButton(p)}${appLink(p)}${github(p.url)}</div>`,
      )
      .join("") || "Nenhum repositório encontrado.";
  $("#more").hidden = limit >= matches.length;
}
$("input").oninput = () => {
  limit = 8;
  list();
};
$("#more").onclick = () => {
  limit += 12;
  list();
};
fetch("projects.yaml")
  .then((r) => r.json())
  .then((data) => {
    projects = data.projects.sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
    showCards("Todos");
    list();
  })
  .catch(() => {
    $("#cards").textContent =
      "Não foi possível carregar os projetos. Recarregue a página.";
    $("#more").hidden = true;
  });

const themeButton = $("#theme");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
const root = document.documentElement;
function syncThemeButton() {
  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : systemTheme.matches;
  $(".private-login").search = "?theme=" + (root.dataset.theme || "auto");
  themeButton.setAttribute("aria-pressed", dark);
  themeButton.title = dark ? "Ativar modo claro" : "Ativar modo noturno";
}
themeButton.onclick = () => {
  const theme =
    themeButton.getAttribute("aria-pressed") === "true" ? "light" : "dark";
  root.dataset.theme = theme;
  syncThemeButton();
  try {
    localStorage.setItem("dl_landing.theme", theme);
  } catch {
    // Keep the selection for this page when storage is disabled.
  }
};
systemTheme.addEventListener("change", syncThemeButton);
syncThemeButton();
