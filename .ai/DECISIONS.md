# Architectural decisions and evidence

The repository does not contain a formal architecture decision record set. The items below are source-derived inferences unless explicitly marked otherwise.

## Inferred from current implementation

- **Frontend-only repository boundary.** The app is a Vite browser build and service code calls external APIs; root agent instructions explicitly prohibit backend work here.
- **Route-level page organization.** `src/App.tsx` directly maps React Router paths to page components, with shared navigation/footer at the app shell.
- **Per-domain API and model organization.** API functions live in domain-named files under `src/services/`, and response models live in `src/types/`.
- **Shared request behavior.** `src/services/apiRequest.ts` centralizes base URL handling, fetch, JSON parsing, typed request errors, and abort propagation while domain endpoint functions remain in their files.
- **Local-first UI state.** Pages and hooks use React state; no global state provider or third-party state manager is present in `src/`.
- **Optional favorite persistence.** The CAEN and SIRUTA favorite hooks update in-memory React state even if a localStorage write fails. This is an inferred reliability choice implemented during the Phase 3 targeted refactor; persistence is best-effort.
- **Compile-time API typing.** Service functions annotate expected JSON results with TypeScript interfaces, while runtime JSON is returned without schema validation.
- **CSS-first Tailwind setup.** Tailwind CSS v4 is integrated through the Vite plugin and stylesheet import; no Tailwind config file is present.
- **External geocoding.** Postal map pin lookup uses ArcGIS directly, while postal data endpoints use the configured caen-api.ro base URL.

## Explicitly documented project rules

- Root `AGENTS.md` identifies this as a frontend repository, sets dependency/backend boundaries, and makes itself the project-wide primary agent instruction source.
- `CLAUDE.md` delegates shared rules to `AGENTS.md` and contains only Claude-specific guidance.
- `package.json`, `vitest.config.ts`, and tests under service/component `__tests__` directories define the current Vitest and React Testing Library workflow; CI is configured in `.github/workflows/ci.yml`.

Revisit these notes when source or project instructions change; do not treat inferences as immutable design commitments.
