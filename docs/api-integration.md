# API integration

## Configuration and services

The shared request utility reads the caen-api.ro base URL from `import.meta.env.VITE_API_BASE_URL`. It is required and `.env.example` points it at `https://caen-api.ro/api`. `VITE_MAP_API_KEY` is optional to app startup and is appended to CARTO basemap tile URLs by `LocationMap`; without a valid key CARTO may display its key-required watermark. Do not put secrets in Vite variables because values used by browser code are public. Never commit `.env` values.

Requests are organized by domain in `src/services/`: `caenApi.ts`, `sirutaApi.ts`, `schimbApi.ts`, `postalApi.ts`, `zileLibereApi.ts`, and `firmeApi.ts`. `apiRequest.ts` centralizes base URL resolution and JSON requests. `arcgisGeocoding.ts` calls ArcGIS directly for address geocoding through the same JSON request/error utility, while retaining its domain behavior of returning `null` for ordinary lookup failures.

## Types and response handling

Service functions declare return types imported from `src/types/`. These interfaces document the expected API shape at compile time only: `res.json()` is not runtime-checked or transformed. When adding an endpoint, verify its real response contract, add or update the relevant domain type, and use that type as the service return type. Do not silently cast a different shape into an existing type.

Build query parameters with `URLSearchParams` where practical and encode dynamic path segments when needed. `apiRequest` checks `response.ok`, parses JSON, and rejects with `ApiRequestError`: `HTTP_ERROR` retains the `HTTP <status>` message for existing domain behavior, `NETWORK_ERROR` uses a safe generic message and stores the original cause for debugging, `INVALID_RESPONSE` identifies JSON parse failures, and `CONFIGURATION_ERROR` identifies a missing base URL. Abort errors are rethrown unchanged. HTTP response bodies and request URLs are not copied into user-facing messages. Runtime payload shape validation is not performed.

## Cancellation and errors in current code

CAEN and SIRUTA search hooks debounce input by 300 ms and abort obsolete requests on query changes and unmount. Domain service functions accept an optional final `AbortSignal` argument and pass it to the request utility. Effect-driven company, hierarchy, exchange-rate, holiday, and postal requests also abort when obsolete or unmounted. Abort errors do not become normal UI error states.

Postal map hooks pass abort signals to ArcGIS geocoding and process up to a configured limit sequentially. Geocoding returns `null` for ordinary lookup/network failures, while preserving abort errors. UI loading and error handling remains domain-specific.

`getCompanyFinancials` first requests stored `/financiar` data and falls back to the ANAF bilanț service only when the stored request throws HTTP 404. Other errors propagate. `getBilant` uses `/bilant/ultimul-an` with no years, or a repeated `ani` query parameter for explicit years.

## Adding an API integration

1. Verify the endpoint, query/path requirements, status behavior, and JSON response using authoritative API documentation or a known response.
2. Add a typed service function to the matching domain service (or a new domain service for a genuinely distinct domain). Do not combine unrelated domains.
3. Model payloads in `src/types/`; keep request/response field names aligned with actual JSON.
4. Handle loading, empty, not-found, and error states in the consuming page/hook. Accept and pass an optional `AbortSignal` through the service; cancel obsolete requests and on unmount where appropriate.
5. Update `docs/data-domains.md` and this document when the domain or integration pattern changes; update in-app API docs only if their published API content is affected.
6. Run `npm run lint`, `npx tsc -b`, `npm test -- --run`, and `npm run build`.
