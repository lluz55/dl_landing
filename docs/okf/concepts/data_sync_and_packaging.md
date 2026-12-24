---
type: Concept
title: "Data sync & packaging"
description: "How update_projects.py refreshes projects.yaml from GitHub, and how flake.nix packages/serves the site."
tags: [nix, data-sync, python]
related: [frontend_architecture]
timestamp: 2026-07-04T00:00:00Z
---

## What It Is

`update_projects.py` is a one-shot sync script (run via `nix run .#update` or the
`dl-landing-sync` systemd timer) that merges live GitHub repo metadata into the
committed `projects.yaml`, without clobbering hand-authored fields. `serve.py` is a
zero-dependency Python HTTP server (via `nix run .#serve` or the `dl-landing`
NixOS module/systemd service) with an optional hot-reload mode for local editing.

## Fontes de código

- `update_projects.py` — GraphQL sync against `gh api graphql` for owner `lluz55`
- `serve.py` — `ThreadingHTTPServer` subclass; hot reload via SSE (`/_dl_landing_reload`)
- `flake.nix` — `sitePackage` derivation, `serve`/`update` apps, NixOS module
  (`services.dl-landing`), home-manager module (`services.dl-landing-sync`)

## Ordem de processamento (update_projects.py)

1. Fetch all public, non-archived-included repos for `OWNER` via paginated GraphQL.
2. For each repo already present in `projects.yaml` by `name`: update only the
   *dynamic* fields (`languages`, `primaryLanguage`, `stars`, `forks`, `watchers`,
   `isFork`, `isArchived`, `createdAt`, `updatedAt`) — **preserves** `description`,
   `summary`, `category`, `pageUrl` untouched.
3. Repos on GitHub but not yet in `projects.yaml` are appended as new entries with
   empty `description`/`summary`/`category` (must be filled in by hand afterward).
4. Repos in `projects.yaml` but no longer visible on GitHub (deleted, renamed, made
   private) are silently **dropped** from the output array — they're printed under
   `Removed:` but there is no confirmation step or backup before they're gone.
5. `generatedAt` is bumped to today; file is rewritten with one JSON object per line
   (not `json.dump`, so diffs stay reviewable in git).

## Agent Traps

- Never hand-edit the dynamic fields listed above — the next sync will overwrite them;
  only `description`, `summary`, `category` are meant for manual editing.
- `serve.py --hot` only serves `cwd` if `index.html` is present there and `--directory`
  wasn't passed — otherwise it falls back to `--default-directory`, which is the
  **built Nix package**, not the live source tree. Pass `--directory .` explicitly
  when iterating locally without `--hot` from within the source dir.
- The hot-reload script injects a `<script>` tag before `</body>` only for `.html`
  responses — it will not trigger on CSS/JS/YAML-only edits directly; it relies on
  the poll loop detecting *any* watched file change and reloading the whole page.
- `flake.nix` exposes three apps (`default`/`serve`, `update`) plus a NixOS module and
  a home-manager module — a change to CLI args in `serve.py`/`update_projects.py` must
  stay backward-compatible with how the Nix modules invoke them (`ExecStart` lines).

## References

- [[frontend_architecture]]
