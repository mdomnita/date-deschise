# Testing and quality checks

## Configured checks

- `npm run lint` runs ESLint using `eslint.config.js`, including TypeScript, React Hooks, and React Refresh configurations.
- `npm test -- --run` runs the deterministic Vitest suite once.
- `npm run build` runs `tsc -b` and then `vite build`; it checks TypeScript project compilation and creates the production bundle.
- `npm run dev` starts Vite. `npm run preview` serves the built bundle for local inspection.

Vitest is the test runner; React Testing Library and jsdom support DOM-based component tests. Test files are grouped by concern: shared request utility unit tests and domain service tests under `src/services/__tests__/`, and component tests under `src/components/__tests__/`. Current initial coverage checks request success, HTTP/network/invalid-JSON/abort behavior, a typed CAEN service request with a mocked fetch, and CAEN result-card rendering/favorite interaction. Tests mock `fetch` and do not call production APIs.

GitHub Actions runs on pull requests targeting `main` and pushes to `main`. The single CI job uses npm dependency caching, `npm ci`, lint, TypeScript build checks, the test suite, and the production build. After dependency installation succeeds, it runs every validation step even if an earlier check fails so all results are visible. It does not deploy.

## Change validation

Run `npm run lint`, `npx tsc -b`, `npm test -- --run`, and `npm run build` after code changes. Component tests use jsdom; service tests stub `fetch`, so test runs do not require a configured API URL or external network. For user-visible behavior, manually inspect the affected route with a configured API URL where available and report that separately from automated checks.

No test dependencies should be added as part of routine changes without authorization. If a test setup is introduced later, update this document and the root instructions to reflect the actual scripts and coverage.
