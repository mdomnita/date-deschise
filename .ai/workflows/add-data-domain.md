# Add a data domain

## Purpose and use

Use this workflow when adding a distinct category of data and its user-facing flow. Inputs: requested user behavior and a verified API contract. Do not start implementation if the endpoint or response shape is unknown; document the missing evidence and continue independent analysis only.

## Inspect

- Read `AGENTS.md`, `docs/architecture.md`, `docs/conventions.md`, `docs/api-integration.md`, and `docs/data-domains.md`.
- Inspect `src/App.tsx`, `src/components/Navbar.tsx`, nearby pages, services, types, hooks, and tests. Check `package.json` and the worktree.
- Verify endpoint, methods, query/path parameters, errors, and example response from authoritative API documentation or a known response. Never invent routes or fields.

## Procedure

1. Define request and response interfaces in `src/types/` from the verified contract. Remember that TypeScript types do not validate runtime JSON.
2. Add a domain service in `src/services/`, following `apiRequest.ts` and sibling services. Use `VITE_API_BASE_URL`, encode user input, check HTTP behavior through the shared request utility, and pass an `AbortSignal` when the request lifecycle needs cancellation.
3. Add a route page in `src/pages/`; keep state local unless reusable stateful logic warrants a hook in `src/hooks/`. Add components only for reusable or clearly separated UI.
4. Implement visible loading, empty, not-found, and error states appropriate to the verified behavior. Add route/title in `src/App.tsx` and navigation where appropriate.
5. Add deterministic service, component, hook, or page tests with mocked `fetch` or browser route fixtures. Never make automated tests depend on production APIs.
6. Update relevant architecture, API, domain, testing, and `.ai/` state docs to match the code that exists.

## Constraints and validation

Preserve unrelated behavior and local conventions. Do not add dependencies without authorization. Run `npm run lint`, `npx tsc -b`, `npm test -- --run`, and `npm run build`; run `npm run test:e2e` when a critical browser flow is affected and Chromium is available. Report skipped checks and reasons.

## Completion report

Summarize the verified contract, files and behavior added, tests and checks with results, documentation changed, and any unresolved contract or validation limits.
