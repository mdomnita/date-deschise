# Architecture

## Runtime and data flow

`src/main.tsx` mounts `App` under React `StrictMode` and imports the global stylesheet. `src/App.tsx` owns the `BrowserRouter`, the route-to-page table, shared `Navbar` and `Footer`, and a small effect that updates `document.title` from the pathname. Each route renders a page; pages own domain screens and often their local request, form, tab, and display state.

Data generally flows from a page or hook to a domain function in `src/services/`, through the shared request utility to browser `fetch`, and back as JSON typed by interfaces in `src/types/`. The utility centralizes configured caen-api.ro base URL resolution, JSON parsing, HTTP/network/invalid-JSON errors, and optional abort signals. The types describe expected payloads but do not validate JSON shape at runtime. UI code handles loading, errors, empty results, and domain-specific fallback behavior. There is no request cache or global server-state layer.

## Source directories

| Directory | Responsibility |
| --- | --- |
| `src/pages/` | Route-level screens and screen-specific UI/state. |
| `src/components/` | Shared or domain-reusable UI, including search/result UI, maps, charts, navigation, and footer. |
| `src/services/` | Domain API functions, the shared request utility, and ArcGIS geocoding integration. |
| `src/types/` | TypeScript interfaces for API payloads and app-side map data. |
| `src/hooks/` | Reusable stateful logic for CAEN/SIRUTA search and favorites and postal map pins. |
| `src/lib/` | Small pure helpers for postal formatting and HTML escaping. |
| `src/assets/` | Imported image and starter assets. |

Top-level `public/` contains static public files. `index.html`, Vite and TypeScript config, ESLint config, and `package.json` define the app shell and tooling.

## Routes

Routes are declared directly in `src/App.tsx` with React Router `<Routes>` and `<Route>`. Route page components are in `src/pages/`; `/firme/:cui` is the current parameterized route. Add a route there and, where appropriate, add its pathname title to `PAGE_TITLES`. There is currently no explicit catch-all route or nested layout route.

## Components and hooks

Reusable examples include `Navbar`, `Footer`, CAEN/SIRUTA search bars, result lists/cards and hierarchy explorers, `LocationMap` (used through `CompanyMap` and `PostalMap`), `FinancialsChart`, and `CompanyRepresentatives`. CAEN and SIRUTA pages combine their search/favorites hooks with these components. Favorite hooks keep the current selection in React state and attempt localStorage persistence separately; storage failure does not block the in-memory toggle. `usePostalMapPins` geocodes every postal entry in its limited subset and maps source IDs plus postal rule labels. `useAdresaMapPins` first uses candidate coordinates when both are present, otherwise geocodes, and maps subset indexes plus street/locality labels. Both process sequentially, cancel on replacement/unmount, and expose not-found entries. Most other page state and fetching remains inside pages or page-local child components; there is no app-wide context/provider state in the current source.

## Styling and visualizations

The app imports Tailwind CSS through the Vite Tailwind plugin and `src/index.css`. There is no Tailwind config file. `src/App.css` exists but is not imported by the current entry point. MapLibre powers maps and Recharts powers financial/exchange-rate charts.

## Adding a data domain

1. Verify the external API contract and identify the screens and payloads actually required.
2. Add domain response/request interfaces under `src/types/`, matching the expected JSON shape.
3. Add a domain service under `src/services/` that builds requests from `VITE_API_BASE_URL`, checks `response.ok`, and returns explicit typed results.
4. Add a route page under `src/pages/` and reusable UI under `src/components/` only where there is genuine reuse. Put reusable stateful logic in `src/hooks/`.
5. Register route/title in `src/App.tsx`, navigation in the existing navigation component if needed, and keep loading/error/empty states visible.
6. Update API/domain/architecture documentation and state records when implementation changes. Validate with `npm run lint` and `npm run build`.

This describes a workflow, not a claim that the API contract is available in this repository; verify it before implementation.
