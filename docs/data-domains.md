# Data domains

The frontend currently exposes these implemented domains. The routes and UI are in `src/pages/`; matching fetch functions are in `src/services/`; response interfaces are in `src/types/`.

| Domain | UI/routes | Service | Types | Notes |
| --- | --- | --- | --- | --- |
| CAEN | `/caen`, `/conversie-caen` | `caenApi.ts` | `caen.ts` | Search, hierarchy, favorites, and Rev. 2/3 correspondence. |
| SIRUTA | `/siruta` | `sirutaApi.ts` | `siruta.ts` | Locality search/hierarchy and favorites. |
| Exchange rates | `/schimb` | `schimbApi.ts` | `schimb.ts` | Rates, history, conversion UI; service has a BGN date-range adjustment. |
| Postal codes | `/coduri-postale` | `postalApi.ts` | `postal.ts`, `postalMap.ts` | Resolve/search/lookup; map lookup uses separate ArcGIS geocoding service. |
| Public holidays | `/zile-libere` | `zileLibereApi.ts` | `zileLibere.ts` | Holidays and bridge recommendations. |
| Companies and financials | `/firme`, `/firme/:cui`, `/date-financiare` | `firmeApi.ts` | `firme.ts` | Company search/details, CAEN and representatives, stored financial data with 404-only bilanț fallback. |

Other pages include home, API documentation, and Romanian/English about pages. The docs page describes public API endpoints in UI; its content is separate from application service logic and should be checked when endpoint documentation changes.

## Add a domain

Confirm the domain and API contract first. Add its type models, dedicated service functions, route page, and route/title/navigation entry as applicable. Add reusable components/hooks only when they have clear reuse. Present loading, empty, error, and not-found states. Then update this inventory, architecture/API docs, and `.ai/CURRENT_STATE.md` if the verified application state changed. Do not describe a proposed dataset or endpoint as implemented.
