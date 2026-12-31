# Current state

Verified from the repository source and configuration on 2026-12-31.

- Browser-only React 19 + TypeScript frontend built with Vite 8 and Tailwind CSS v4. React Router v7 provides client-side routes.
- Implemented route areas: home; CAEN search/hierarchy and CAEN v2/v3 conversion; SIRUTA search/hierarchy; exchange rates; postal code resolution/search/lookup; public holidays; company search/details; company financials; API docs; Romanian and English about pages.
- API requests are grouped by domain in `src/services/` and use `VITE_API_BASE_URL`; TypeScript interfaces are in `src/types/`. JSON payloads are not runtime validated. Postal maps additionally use ArcGIS geocoding.
- `src/services/apiRequest.ts` centralizes caen-api.ro request URL setup, fetch, JSON parsing, HTTP/network/invalid-JSON error types, and abort propagation. Domain services expose optional abort signals.
- State is mostly local React state. Reusable hooks cover CAEN/SIRUTA search and favorites and postal map pins. No global context or external state manager is present in `src/`.
- MapLibre GL JS is used for maps; Recharts is used for charts.
- Quality scripts: `npm run lint` (ESLint), `npx tsc -b` (TypeScript check), `npm test -- --run` (Vitest), `npm run build` (TypeScript build plus Vite bundle), `npm run dev`, and `npm run preview`.
- GitHub Actions CI validates pushes and pull requests targeting `main` with dependency caching, `npm ci`, lint, TypeScript, tests, and build. It does not deploy.
- `.env.example` documents required `VITE_API_BASE_URL` and optional `VITE_MAP_API_KEY`, which is used in CARTO basemap tile URLs.
- Initial tests cover the shared request utility, CAEN service URL/signal handling, CAEN result-card rendering/favorite interaction, and CAEN/SIRUTA favorite persistence behavior including unavailable storage. Service fetches are mocked.
- `docs/refactoring-plan.md` records the Phase 3 architecture audit and distinguishes the implemented favorite reliability fix from deferred proposals.
- Postal map hook tests cover sequential mapping, candidate coordinate reuse, limits, not-found/error handling, cancellation on replacement/unmount, and ArcGIS response parsing without external requests.
- ESLint passes with zero errors and zero warnings after derived state and request lifecycle remediation; no lint suppressions were introduced.
- UI tests cover CAEN suggestion reset, mobile navigation close on route change, initial URL-driven CAEN/company requests, exchange-chart request cancellation, currency triggers, and holiday loading/retry.
- Dependencies are managed through `package.json` and `package-lock.json`.
- Playwright E2E uses a separate `playwright.config.ts`, Chromium, and production Vite preview. Initial browser workflows cover CAEN search, SIRUTA search, and navigation/history; API responses are intercepted at `https://mock-api.test/api`.
- Playwright global setup starts Vite preview in the runner process and closes it with Vite's preview API after tests, avoiding CLI child-process cleanup on Windows.
- GitHub Actions has a dedicated E2E job that runs in parallel with the existing validation job. It installs Chromium with system dependencies, runs the existing E2E script with deterministic mocked API responses, and uploads reports, results, screenshots, and traces only on failure (seven-day retention).
- All page routes use lazy-loaded page modules. Initial home-route JavaScript is about 253 kB uncompressed and 80 kB gzip including the HomePage chunk, down from about 1.82 MB and 475 kB gzip before splitting. MapLibre and Recharts are emitted as lazy shared chunks for map/chart routes; see `docs/performance-analysis.md` for measurements and remaining opportunities.
- Company MapLibre content is dynamically imported after finite, in-range coordinates are available. The map shows loading and retryable error states; valid coordinate updates reuse the map component. The opaque navbar logo is now a 768 x 128 PNG (106,191 B), down from 3072 x 512 (1,029,371 B).
- `.ai/workflows/` contains task procedures for adding a data domain or endpoint, debugging, release preparation, feature work, API integration, refactoring, and code review. `AGENTS.md` indexes the four Phase 7 workflows.
