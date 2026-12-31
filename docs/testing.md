# Testing and quality checks

## Configured checks

- `npm run lint` runs ESLint using `eslint.config.js`, including TypeScript, React Hooks, and React Refresh configurations.
- `npm test -- --run` runs the deterministic Vitest suite once.
- `npm run build` runs `tsc -b` and then `vite build`; it checks TypeScript project compilation and creates the production bundle.
- `npm run test:e2e` builds in Vite's `e2e` mode and runs the Playwright browser suite against Vite preview. Playwright starts the preview server automatically; install its Chromium browser once with `npx playwright install chromium`.
- `npm run dev` starts Vite. `npm run preview` serves the built bundle for local inspection.

Vitest is the test runner; React Testing Library and jsdom support DOM-based component and hook tests. Test files are grouped by concern: shared request utility and service tests under `src/services/__tests__/`, hook tests under `src/hooks/__tests__/`, component tests under `src/components/__tests__/`, and page interaction/request tests under `src/pages/__tests__/`. Coverage checks request success, HTTP/network/invalid-JSON/abort behavior, typed CAEN and ArcGIS service requests with mocked fetch, CAEN result-card and search-bar behavior, mobile navigation, favorite persistence including storage failures, postal pin mapping/cancellation, initial URL-driven requests, exchange chart loading/cancellation, currency triggers, and holiday loading/retry. Tests mock `fetch` and geocoding responses; they do not call production APIs.

GitHub Actions runs on pull requests targeting `main` and pushes to `main`. The `validate` and `e2e` jobs run independently in parallel. The `validate` job uses npm dependency caching, `npm ci`, lint, TypeScript, tests, and the production build. The `e2e` job installs Chromium and its Linux system dependencies, then runs `npm run test:e2e`. It uses `.env.e2e` and the test suite's mocked API requests; it has no production API credentials or dependency on live APIs. Failed E2E runs upload the HTML report and available test results, screenshots, and traces as a seven-day artifact. Successful runs do not upload artifacts. The workflow does not deploy.

## Change validation

Run `npm run lint`, `npx tsc -b`, `npm test -- --run`, and `npm run build` after code changes. Component tests use jsdom; service tests stub `fetch`, so test runs do not require a configured API URL or external network. For user-visible behavior, manually inspect the affected route with a configured API URL where available and report that separately from automated checks.

No test dependencies should be added as part of routine changes without authorization. If a test setup is introduced later, update this document and the root instructions to reflect the actual scripts and coverage.

## Browser tests

The initial Playwright suite is in `e2e/` and covers CAEN search, SIRUTA search, and navigation with browser back/forward. It checks user-visible route content and hierarchy details. Component tests remain responsible for focused component states and interactions; E2E tests verify that routing, built assets, browser behavior, and the page-level flow work together.

The E2E script builds the app with Vite's `e2e` mode and `.env.e2e` sets `VITE_API_BASE_URL=https://mock-api.test/api`; Playwright then starts `vite preview`. Each relevant test intercepts its mock API URL with `page.route` and returns a deterministic JSON fixture. Tests do not depend on caen-api.ro or ArcGIS availability. When adding an E2E test, add an isolated route mock for every API request that the user journey triggers, use accessible locators and web-first assertions, and avoid fixed waits.

The Playwright global setup starts Vite preview through its Node API and closes it through the returned teardown callback. This avoids Playwright's Windows CLI-child shutdown issue. Screenshots and traces are retained only for failed tests. Locally, run `npx playwright test --reporter=html` to generate an HTML report, then inspect it with `npx playwright show-report`; inspect a trace with `npx playwright show-trace test-results/<test-name>/trace.zip`. In CI, download the `playwright-failure-artifacts` artifact from the failed workflow run, open `playwright-report/index.html`, or run `npx playwright show-trace` on a downloaded trace file. Current E2E coverage does not include postal maps, company workflows, exchange-rate charts, or public holiday pages; see `docs/e2e-test-strategy.md` for scope and rationale.
