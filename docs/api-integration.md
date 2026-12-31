# API integration

## Configuration and services

The caen-api.ro base URL is read in each API service from `import.meta.env.VITE_API_BASE_URL`. Set it in a local ignored `.env`; `.env.example` currently contains a placeholder URL, not a guaranteed working endpoint. Never put secrets in Vite variables because values used by browser code are public. The README describes the public API URL, but confirm current endpoint contracts against the service before relying on examples.

Requests are organized by domain in `src/services/`: `caenApi.ts`, `sirutaApi.ts`, `schimbApi.ts`, `postalApi.ts`, `zileLibereApi.ts`, and `firmeApi.ts`. `arcgisGeocoding.ts` calls ArcGIS directly for address geocoding. Functions generally return parsed JSON and throw `Error('HTTP <status>')` for non-OK responses. There is no shared fetch wrapper, global error mapping, or runtime response validator.

## Types and response handling

Service functions declare return types imported from `src/types/`. These interfaces document the expected API shape at compile time only: `res.json()` is not runtime-checked or transformed. When adding an endpoint, verify its real response contract, add or update the relevant domain type, and use that type as the service return type. Do not silently cast a different shape into an existing type.

Build query parameters with `URLSearchParams` where practical and encode dynamic path segments when needed. Check `res.ok` before parsing. Propagate network and HTTP errors to the UI unless the domain intentionally converts them to a documented result. Keep fetch code in services rather than presentation components when it belongs to a domain API.

## Cancellation and errors in current code

CAEN and SIRUTA search hooks debounce input by 300 ms. Their service functions currently do not accept/pass an `AbortSignal`; CAEN creates an `AbortController` but its signal is not passed to `searchCAEN`. SIRUTA has no request cancellation. Do not describe those requests as cancelled until code is changed.

Postal map hooks do pass abort signals to ArcGIS geocoding and process up to a configured limit sequentially. Geocoding returns `null` for ordinary lookup/network failures, while preserving abort errors. UI loading and error handling is implemented in pages/components and varies by domain.

`getCompanyFinancials` first requests stored `/financiar` data and falls back to the ANAF bilanț service only when the stored request throws HTTP 404. Other errors propagate. `getBilant` uses `/bilant/ultimul-an` with no years, or a repeated `ani` query parameter for explicit years.

## Adding an API integration

1. Verify the endpoint, query/path requirements, status behavior, and JSON response using authoritative API documentation or a known response.
2. Add a typed service function to the matching domain service (or a new domain service for a genuinely distinct domain). Do not combine unrelated domains.
3. Model payloads in `src/types/`; keep request/response field names aligned with actual JSON.
4. Handle loading, empty, not-found, and error states in the consuming page/hook. Pass `AbortSignal` through the service if cancellation is needed and supported by browser fetch.
5. Update `docs/data-domains.md` and this document when the domain or integration pattern changes; update in-app API docs only if their published API content is affected.
6. Run `npm run lint` and `npm run build`; report that no automated tests are configured unless that changes.
