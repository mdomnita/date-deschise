# Date Deschise România — Portal date publice

A React frontend for browsing and searching Romanian open data sets, backed by the [caen-api.ro](https://caen-api.ro) REST API.

Currently available datasets:

- **CAEN Rev. 3** — Romanian economic activity codes (NACE Rev. 2.1), plus a Rev. 2 → Rev. 3 code conversion lookup
- **SIRUTA** — Administrative-territorial unit codes (localities, communes, cities, municipalities)
- **BNR Exchange Rates** — official daily currency exchange rates against RON
- **Companies (Firme)** — ONRC company registry lookup by name or CUI, with address/map details and financial indicators (bilanț)
- **Postal Codes** — address-to-postal-code resolution, component search, and code verification
- **Public Holidays** — Romanian public holidays by month, plus vacation-bridge ("punți") recommendations

Planned datasets already signaled in the UI roadmap:

- Fiscal status / VAT
- Counties and UAT
- COR

## Features

- **Full-text search** — query by code or name with debounced live results and autocomplete suggestions
- **Favorites** — pin any CAEN/SIRUTA entry to localStorage for quick access across sessions
- **Hierarchy explorer** — drill-down navigation (CAEN: sections → divisions → groups → classes; SIRUTA: counties → localities)
- **Company lookup** — search by name (multiple candidate matches) or exact CUI, view registration/address details on a map, and browse financial indicators (revenue, profit, and more) as year-over-year bar charts over a configurable year range, sourced from stored data with a live ANAF fallback
- **Postal codes** — resolve a free-text address to its postal code (ArcGIS geocoding + map preview), search by locality/street/number, or verify an existing code
- **Public holidays** — legal holidays by month with "punți" (bridge day) suggestions to maximize vacation days
- **CAEN Rev. 2 ↔ Rev. 3 conversion** — look up how a legacy CAEN Rev. 2 code maps to the current Rev. 3 classification
- **API documentation** — built-in docs page covering the routes exposed in the frontend, plus Swagger UI for the public API
- **Exchange rates** — browse all currencies, filter by date, inspect a single currency's history as a chart
- **Responsive UI** — built with Tailwind CSS v4, works on mobile and desktop

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 |
| Routing | React Router v7 |
| Charts | Recharts |
| Maps | MapLibre GL JS |
| API | [caen-api.ro](https://caen-api.ro) |

## Getting Started

**Prerequisites:** Node.js 18+

```bash
# Install dependencies
npm install

# Copy the env template and point it at an API instance
cp .env.example .env

# Start the dev server
npm run dev
```

`VITE_API_BASE_URL` (in `.env`) is the base URL for all API requests — set it to `https://caen-api.ro/api` to use the public API, or to a local backend instance if you're running one.

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Other Commands

```bash
npm run build    # Type-check and build for production
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

## Project Structure

```
src/
├── components/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── CAENSearchBar.tsx          # CAEN autocomplete search bar
│   ├── CAENResultCard.tsx         # CAEN result card
│   ├── CAENResultsList.tsx        # CAEN search results list
│   ├── CAENHierarchyExplorer.tsx  # CAEN drill-down explorer
│   ├── SirutaSearchBar.tsx        # SIRUTA autocomplete search bar
│   ├── SirutaResultCard.tsx       # SIRUTA locality card
│   ├── SirutaResultsList.tsx      # SIRUTA search results list
│   ├── SirutaHierarchyExplorer.tsx  # SIRUTA county → localities explorer
│   ├── LocationMap.tsx            # Shared MapLibre map (pins + popups)
│   ├── CompanyMap.tsx             # Company address pin, built on LocationMap
│   ├── PostalMap.tsx              # Postal/address-search pins, built on LocationMap
│   └── FinancialsChart.tsx        # Recharts bar chart — company financials by year
├── hooks/
│   ├── useCAENSearch.ts           # Debounced CAEN search with abort-controller
│   ├── useCAENFavorites.ts        # CAEN localStorage favorites
│   ├── useSirutaSearch.ts         # Debounced SIRUTA search
│   ├── useSirutaFavorites.ts      # SIRUTA localStorage favorites
│   ├── usePostalMapPins.ts        # Map pins for postal code search results
│   └── useAdresaMapPins.ts        # Map pins for resolved-address results
├── pages/
│   ├── HomePage.tsx
│   ├── CAENPage.tsx
│   ├── SirutaPage.tsx
│   ├── SchimbPage.tsx             # BNR exchange rates + convertor
│   ├── CoduriPostalePage.tsx      # Postal code search / resolution
│   ├── ZileLiberePage.tsx         # Public holidays & vacation bridges
│   ├── FirmePage.tsx              # Company search by name or CUI
│   ├── FirmaDetailPage.tsx        # Company detail (route: /firme/:cui)
│   ├── DateFinanciarePage.tsx     # Company financial indicators + chart
│   ├── ConversieCAENPage.tsx      # CAEN Rev. 2 → Rev. 3 conversion lookup
│   ├── DocsPage.tsx
│   └── AboutPage.tsx
├── services/
│   ├── caenApi.ts                 # Typed fetch wrappers — CAEN endpoints
│   ├── sirutaApi.ts               # Typed fetch wrappers — SIRUTA endpoints
│   ├── schimbApi.ts               # Typed fetch wrappers — BNR exchange-rate endpoints
│   ├── postalApi.ts               # Typed fetch wrappers — postal code endpoints
│   ├── zileLibereApi.ts           # Typed fetch wrappers — public holiday endpoints
│   ├── firmeApi.ts                # Typed fetch wrappers — company/financial endpoints
│   └── arcgisGeocoding.ts         # ArcGIS address geocoding for postal lookup
├── lib/
│   ├── postalFormat.ts            # Postal address formatting helpers
│   └── htmlEscape.ts              # HTML-escaping helper for map popup content
└── types/
    ├── caen.ts                    # CAENEntry, SearchResponse, Section, Division, Group
    ├── siruta.ts                  # LocalitateEntry, LocalitateSearchResponse, Judet
    ├── schimb.ts                  # ValutaInfo, CursZi
    ├── postal.ts                  # CodPostalEntry, AdresaCandidate, RezolvareAdresaResponse
    ├── postalMap.ts               # PostalPin, NotFoundEntry
    ├── zileLibere.ts              # ZiLibera, PunteRecomandare
    └── firme.ts                   # CompanyOut, CompanySearchItem, CompanyFinancialsData, BilantResponse
```

## API

All data is fetched from `https://caen-api.ro/api`. Full interactive documentation is available at `https://caen-api.ro/api/docs`.

### CAEN Rev. 3

| Endpoint | Description |
|---|---|
| `GET /caen?q=&limit=&offset=` | Search codes by keyword or partial code |
| `GET /caen/{cod}` | Fetch a single entry by its 4-digit code |
| `GET /sectiuni` | List all sections |
| `GET /sectiuni/{cod}/diviziuni` | List divisions within a section |
| `GET /diviziuni/{cod}/grupe` | List groups within a division |
| `GET /grupe/{cod}/clase` | List classes within a group |

### SIRUTA

| Endpoint | Description |
|---|---|
| `GET /siruta/cautare?q=&limit=&offset=` | Search localities by name (min. 2 chars) |
| `GET /siruta/localitate/{cod}` | Fetch a single locality by SIRUTA code |
| `GET /siruta/judete` | List all counties |
| `GET /siruta/judet/{cod_judet}` | List all localities in a county |

### BNR Exchange Rates

| Endpoint | Description |
|---|---|
| `GET /schimb/valute` | List all currencies with the latest published rate |
| `GET /schimb/valute/{data}` | List all currencies available for a specific ISO date |
| `GET /schimb/curs/{valuta}/{data}` | Fetch one currency for a specific ISO date |

### Companies (Firme)

| Endpoint | Description |
|---|---|
| `GET /companii/search?q=&limit=` | Fuzzy-search companies by name |
| `GET /companii/{cui}` | Fetch a company's registration/address details by CUI |
| `GET /companii/{cui}/financiar?ani=&an_start=&an_end=&campuri=` | Stored yearly financial indicators (revenue, profit, etc.) |
| `GET /companii/{cui}/bilant?ani=` / `GET /companii/{cui}/bilant/ultimul-an` | Live ANAF bilanț fallback, used when no stored financial data exists |

### Postal Codes

| Endpoint | Description |
|---|---|
| `GET /coduripostale/rezolvare?adresa=` | Resolve a free-text address to a postal code |
| `GET /coduripostale/cautare?...` | Search postal codes by locality/street/number components |
| `GET /coduripostale/{cod}` | Fetch entries for a specific postal code |

### Public Holidays

| Endpoint | Description |
|---|---|
| `GET /zilelibere` | List all public holidays |
| `GET /zilelibere/luna/{luna}` | List holidays in a specific month |
| `GET /zilelibere/punti?max_zile_concediu=&min_zile_libere=` | Recommended vacation "bridges" around holidays |

## About

Developed by [Mapnology SRL](https://mapnology.eu). Current live data is sourced from Romanian official institutions including INS, ONRC, and BNR. For legal, fiscal, or administrative use, always verify against the original source.

## License

See [LICENSE](LICENSE).
