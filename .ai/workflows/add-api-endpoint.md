# Add an API endpoint

## Purpose and use

Use this workflow to add an endpoint to an existing domain. Inputs: the requested behavior and an authoritative endpoint/response contract. Do not infer the contract from UI expectations or neighboring endpoints.

## Inspect

- Read `AGENTS.md`, `docs/api-integration.md`, `docs/data-domains.md`, and `docs/conventions.md`.
- Inspect the matching `src/services/*Api.ts`, relevant `src/types/`, consumers, and tests. Review `src/services/apiRequest.ts` for URL, HTTP, JSON, and abort behavior.
- Verify method, path, query/path parameters, success and error behavior, and response fields from authoritative docs or a known response.

## Procedure

1. Add or adjust request and response types in `src/types/` to reflect the verified JSON. Types do not runtime-validate payloads.
2. Add a typed function to the existing domain service. Follow sibling naming and URL-building patterns; use `URLSearchParams` for query values and encode dynamic path segments.
3. Use the shared request utility and `VITE_API_BASE_URL`; preserve domain-specific behavior. Accept and propagate an optional `AbortSignal` when cancellation is relevant.
4. Integrate the service in the existing page/hook/component flow and preserve visible loading, empty, error, and not-found handling.
5. Add focused service tests with mocked `fetch` for URL construction, parameters, signal propagation, typed response use, and relevant failures. Never call a live API in tests.
6. Update API/domain documentation and app API docs only when their documented endpoint content is affected.

## Constraints and validation

Do not create a new service/domain for one endpoint without a concrete boundary reason. Do not invent fallback behavior, payload fields, or API URLs. Run `npm run lint`, `npx tsc -b`, `npm test -- --run`, and `npm run build`; run E2E only if user-visible browser behavior warrants it.

## Completion report

Report the contract source, service/type/consumer changes, tests and checks with results, docs updated, and any assumptions or unresolved API behavior.
