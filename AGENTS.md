# Agent Rules for dl_landing

## Explicit Prohibitions

1. **Never hand-edit dynamic fields** in `projects.yaml`: `languages`, `primaryLanguage`, `stars`, `forks`, `watchers`, `isFork`, `isArchived`, `createdAt`, `updatedAt`, `generatedAt`, `readme`
2. **Never use YAML parser** for `projects.yaml` — it's JSON despite the extension
3. **Never assume auto-detection** for language colors — use `LANGUAGE_COLORS` map in `app.js`
4. **Never overwrite manual fields** (`description`, `summary`, `category`) during sync
5. **Never modify `serve.py` CLI args** without checking NixOS module compatibility

## Code Style

- Vanilla JavaScript (ES modules, no build step)
- Single global `state` object in `app.js`
- DOM cache in `els` object
- CSS custom properties for theming
- Responsive design with mobile-first approach

## Architecture Rules

- Frontend: `index.html` + `app.js` + `styles.css` (no framework)
- Data: `projects.yaml` (JSON) fetched client-side
- Sync: `update_projects.py` (Python, GraphQL)
- Packaging: `flake.nix` (Nix)
- Serving: `serve.py` (Python HTTP server)

## Testing

- Test logical functions in `app.js`
- Validate data integrity in `projects.yaml`
- Check responsive layout
- Verify accessibility (ARIA, keyboard nav)

## Documentation

- Keep README updated
- Document architectural decisions in OKF concepts
- Update task tracking in `docs/tasks/`

## OKF Workflow Requirement

Projects with a `docs/okf/` directory **must** follow the OKF (Open Knowledge Format) protocol:
1. Read `docs/okf/index.md` to understand the concepts
2. Check `docs/tasks/index.md` for task tracking conventions
3. Follow the 6-step protocol before implementing features
4. Reference decision records in `docs/okf/concepts/`