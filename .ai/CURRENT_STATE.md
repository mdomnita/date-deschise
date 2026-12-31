# Current state

Verified from the repository source and configuration on 2026-12-31.

- Browser-only React 19 + TypeScript frontend built with Vite 8 and Tailwind CSS v4. React Router v7 provides client-side routes.
- Implemented route areas: home; CAEN search/hierarchy and CAEN v2/v3 conversion; SIRUTA search/hierarchy; exchange rates; postal code resolution/search/lookup; public holidays; company search/details; company financials; API docs; Romanian and English about pages.
- API requests are grouped by domain in `src/services/` and use `VITE_API_BASE_URL`; TypeScript interfaces are in `src/types/`. JSON payloads are not runtime validated. Postal maps additionally use ArcGIS geocoding.
- State is mostly local React state. Reusable hooks cover CAEN/SIRUTA search and favorites and postal map pins. No global context or external state manager is present in `src/`.
- MapLibre GL JS is used for maps; Recharts is used for charts.
- Quality scripts: `npm run lint` (ESLint), `npm run build` (TypeScript build plus Vite bundle), `npm run dev`, and `npm run preview`.
- No test framework/test script or GitHub Actions workflow is present in the repository file inventory. Dependencies are managed through `package.json` and `package-lock.json`.
- Existing root README describes the product and commands but some details must be checked against code; for example `.env.example` currently has a placeholder API URL, and its map key is not referenced by source code found in this review.
