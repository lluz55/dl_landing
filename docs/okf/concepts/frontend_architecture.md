---
type: Concept
title: "Frontend architecture"
description: "How index.html/app.js/styles.css render projects.yaml as a filterable gallery, client-side only."
tags: [frontend, vanilla-js]
related: [data_sync_and_packaging]
timestamp: 2026-07-04T00:00:00Z
---

## What It Is

A single-page app with no framework and no build step: `index.html` provides the DOM
skeleton (filters, chip groups, section list, detail panel, metrics), `app.js` fetches
`projects.yaml` (JSON) at load time and does all filtering/rendering/state in plain JS,
`styles.css` handles layout and light/dark theming.

## Fontes de código

- `index.html` — DOM skeleton and element IDs that `app.js` queries
- `app.js` — all state, filtering, rendering logic (single global `state` object + `els` DOM cache)
- `styles.css` — layout, theming
- `projects.yaml` — the data source, fetched via `fetch("projects.yaml")` and `JSON.parse`'d

## Modelo de dados

`state` (in `app.js`):
```js
state = {
  projects: [],          // normalized project objects
  filtered: [],
  selected: null,         // currently shown in detail panel
  favorites: Set,         // persisted to localStorage
  collapsedGroups: Set,   // persisted to localStorage
  filters: { search, category[], language[], type[], stars[], sort },
}
```

`els` is a flat cache of `document.querySelector` results, keyed by DOM element id —
new UI elements must be added here before `app.js` code can reference them.

## Ordem de processamento (page load)

1. `initTheme()` — apply persisted theme before first paint
2. `bindEvents()` — wire filter inputs, chips, clear button, theme toggle
3. `fetch("projects.yaml")` → `JSON.parse` → `state.projects = data.projects.map(normalizeProject)`
4. `populateFilters()` — derive filter option lists from loaded projects
5. `updateMetrics()`, `applyFilters()`, `renderDetail()`

## Erros comuns de agente

- `projects.yaml` has a `.yaml` extension but its content is **JSON**, parsed with
  `JSON.parse`, not a YAML parser — don't add real YAML syntax to it.
- `LANGUAGE_COLORS` in `app.js` is a hardcoded map; a language missing from it falls
  back to `getLanguageColor` returning `null`, not an error — add new languages there
  as they show up in repos, don't assume auto-detection.
- `OLD_CUTOFF` in `app.js` and `oldCutoff` in `projects.yaml` are two independent
  hardcoded values that happen to match today — `update_projects.py` only
  re-serializes whatever `oldCutoff` was already in the file, it never recomputes it.
  Bumping one without the other silently desyncs the "old project" grouping.
- Favorites/collapsed-groups state lives in `localStorage`, not `projects.yaml` — it's
  per-browser, not shared/synced.

## References

- [[data_sync_and_packaging]]
