---
type: Index
title: "dl_landing — OKF Index"
description: "Index of concepts for the dl_landing static portfolio site."
timestamp: 2026-07-04T00:00:00Z
---

# dl_landing Knowledge Base

`dl_landing` is a static GitHub-Pages portfolio (vanilla HTML/CSS/JS, no build step,
no framework) that renders `lluz55`'s public GitHub repos as a filterable project
gallery. Data is not fetched live from GitHub at page-load time — it's synced ahead of
time into a committed `projects.yaml` file (JSON despite the extension) by a separate
script.

## Concepts
| Concept | Type | Description |
|---|---|---|
| [Frontend architecture](concepts/frontend_architecture.md) | Concept | How `index.html`/`app.js`/`styles.css` render `projects.yaml` client-side |
| [Data sync & packaging](concepts/data_sync_and_packaging.md) | Concept | How `update_projects.py` refreshes `projects.yaml` and how `flake.nix` packages/serves the site |

## Task → Concept Map

| I'm working on… | Read |
|---|---|
| Filters, chips, sorting, project detail panel, theming | `frontend_architecture` |
| Adding a field to `projects.yaml`, GitHub sync logic, categories/summaries | `data_sync_and_packaging` |
| `serve.py` hot reload, NixOS/home-manager modules, systemd timers | `data_sync_and_packaging` |

## Tasks

| Task | Status | Description |
|---|---|---|
| [T1: Melhorias no frontend](../tasks/T1-frontend-improvements.md) | ✅ | Interface com busca avançada e filtros |
| [T2: Sincronização de dados](../tasks/T2-data-sync-enhancements.md) | 🔄 | Aprimoramentos no script de sync |
| [T3: Empacotamento Nix](../tasks/T3-nix-packaging.md) | 🔄 | Melhorias no flake.nix |
| [T4: Documentação](../tasks/T4-documentation.md) | 🔄 | README e guias |
| [T5: Testes](../tasks/T5-testing.md) | 🔄 | Testes automatizados |
| [T6: Favoritos e README](../tasks/T6-favorites-readme.md) | ✅ | Favoritos persistentes e visualização de README |

## Golden Rule

`projects.yaml` is generated data with hand-authored overlay fields (`description`,
`summary`, `category`). `update_projects.py` preserves those three fields for existing
repos — never regenerate the file by hand-writing over them.
