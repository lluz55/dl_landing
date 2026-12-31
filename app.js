const $ = (selector) => document.querySelector(selector);
const escapeText = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const github = (url) =>
  `<a href="${escapeText(url)}" target="_blank" rel="noopener">${$(".github svg").outerHTML} GitHub ↗</a>`;
const demos = {
  dl_bestfin: [
    "BestFin",
    "Aplicativos",
    "Organize receitas e despesas e acompanhe seu saldo ao longo do mês.",
    "Adicionar despesa de R$ 100",
  ],
  image_tagger: [
    "Image Tagger",
    "Aplicativos",
    "Marque pontos de uma foto com etiquetas diretamente no navegador.",
    "Adicionar etiqueta",
  ],
  dl_share_p2p: [
    "DL Share P2P",
    "Ferramentas",
    "Transfira arquivos entre dois navegadores usando uma conexão WebRTC.",
    "Simular envio",
  ],
  battery_up: [
    "Battery Up",
    "Ferramentas",
    "Veja quanto tempo o notebook passou funcionando só com a bateria.",
    "Avançar 30 minutos",
  ],
  dl_store: [
    "DL Store",
    "Aplicativos",
    "Distribua aplicativos Android em uma loja privada com atualizações automáticas.",
    "Simular atualização",
  ],
  dl_conn: [
    "DL Conn",
    "Ferramentas",
    "Acesse serviços locais por um túnel com controle de acesso via Nostr.",
    "Simular conexão",
  ],
};

function preview(id, step = 0) {
  const progress = step ? 100 : 64;
  const samples = {
    dl_bestfin: `<div class="balance">Saldo atual<strong>R$ ${step ? "4.750" : "4.850"},00</strong>
    <svg viewBox="0 0 260 68"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#9371ff" stop-opacity=".42"/><stop offset="1" stop-color="#9371ff" stop-opacity="0"/></linearGradient></defs>
    <path fill="url(#area)" d="M0 54L24 44 46 50 79 25 106 35 133 19 159 28 181 14 205 20 239 5 260 ${step ? 37 : 9}V68H0Z"/>
    <path fill="none" stroke="#7851ef" stroke-width="3" d="M0 54L24 44 46 50 79 25 106 35 133 19 159 28 181 14 205 20 239 5 260 ${step ? 37 : 9}"/></svg></div>`,
    image_tagger: `<div class="photo"><svg viewBox="0 0 300 166"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#5ea7ca"/><stop offset="1" stop-color="#ffd49e"/></linearGradient></defs><rect width="300" height="166" fill="url(#sky)"/><circle cx="215" cy="54" r="24" fill="#fff4c8"/><path fill="#708e9b" d="M0 99L40 66 81 97 122 39 179 95 208 76 300 122V166H0"/><path fill="#fff9eb" d="M97 74L122 39 154 71 126 59 121 69 114 62Z"/><path fill="#286668" d="M0 73L97 126 180 110 250 78 300 99V166H0"/><path fill="#124845" d="M0 138L54 111 168 143 300 100V166H0"/></svg><i>Montanha</i>${step ? "<i>Sol</i>" : ""}</div>`,
    dl_share_p2p: `<div class="transfer"><b>⇧</b><div>projeto.zip<em>${progress}%</em><meter value="${progress}" max="100"></meter>${step ? "Transferência concluída" : "12,8 MB de 20 MB"}</div></div>`,
    battery_up: `<div class="panel">Tempo na bateria<strong>${step ? "3h 15" : "2h 45"} min</strong><meter value="${step ? 54 : 68}" max="100"></meter>${step ? 54 : 68}% restantes</div>`,
    dl_store: `<div class="transfer"><b>↓</b><div>BestFin<em>v${step ? "1.3" : "1.2"}</em><br><br>${step ? "Aplicativo atualizado" : "Atualização disponível"}</div></div>`,
    dl_conn: `<div class="panel">● &nbsp; DL Conn<strong>localhost → web</strong>${step ? "Túnel conectado" : "Aguardando autorização"}</div>`,
  };
  return `<div class="preview ${id}">${samples[id]}</div>`;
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
      paper.replaceChildren();
      let code = false;
      for (const line of content.split("\n")) {
        if (line.startsWith("```")) code = !code;
        const heading = !code && line.match(/^#{1,6} +(.+)/);
        const node = document.createElement(
          heading ? "h3" : code ? "code" : "div",
        );
        node.textContent = heading ? heading[1] : line || " ";
        paper.append(node);
      }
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
  $("#cards").innerHTML = Object.entries(demos)
    .map(([id, [title, type, summary]]) => {
      const p = projects.find((item) => item.name === id);
      if (!p || (filter !== "Todos" && filter !== type)) return "";
      return `<article><button class="cover" data-demo="${id}" aria-label="Ver demo de ${title}">${preview(id)}</button>
      <div class="copy"><h3>${title}</h3><p>${summary}</p>
      <div class="tags">${p.languages
        .slice(0, 3)
        .map((l) => `<span>${escapeText(l)}</span>`)
        .join("")}</div>
      ${docsButton(p)}<footer><button data-demo="${id}">▷ &nbsp;Ver demo</button>${github(p.url)}</footer></div></article>`;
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
  const button = e.target.closest("[data-demo]");
  if (!button) return;
  modal.classList.remove("reader");
  const id = button.dataset.demo;
  const [title, , summary, action] = demos[id];
  const p = projects.find((item) => item.name === id);
  $("#detail").innerHTML =
    `<small>SIMULAÇÃO LOCAL</small><h2>${title}</h2><p>${summary}</p>
    <div id="sample" aria-live="polite">${preview(id)}</div><button id="run">${action}</button>
    <footer>${github(p.url)}${p.pageUrl ? `<a href="${escapeText(p.pageUrl)}" target="_blank" rel="noopener">Abrir aplicativo ↗</a>` : ""}</footer>`;
  let changed = false;
  $("#run").onclick = () => {
    changed = !changed;
    $("#sample").innerHTML = preview(id, changed);
    $("#run").textContent = changed ? "Reiniciar demo" : action;
  };
  modal.showModal();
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
    <p>${escapeText(demos[p.name]?.[2] || p.summary || p.description || "")}</p>${p.example ? `<details><summary>Exemplo de uso</summary><p>${escapeText(p.example)}</p></details>` : ""}</div>
    ${docsButton(p)}${demos[p.name] ? `<button data-demo="${p.name}">Ver demo</button>` : ""}${github(p.url)}</div>`,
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
