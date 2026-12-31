# Playwright E2E test strategy

## Scope

The initial browser suite covers three high-value flows that exist in the current UI:

- **CAEN search** (`/caen`): search for a known code, view its result and hierarchy metadata.
- **SIRUTA search** (`/siruta`): search for a known locality and view its county and administrative classification.
- **Section navigation**: use the main navigation to move between CAEN and SIRUTA and use browser back/forward navigation.

CAEN and SIRUTA are suitable initial journeys because they exercise routing, user input, request handling, and rendered domain data without requiring map tiles or complex third-party widgets. Postal maps, company detail workflows, exchange rates, and monthly indicators are deferred; their browser flows need additional mapping/chart setup or broader fixture contracts.

## API isolation

Tests intercept requests to the configured `VITE_API_BASE_URL` with Playwright's `page.route` and return small deterministic responses for `/caen` and `/siruta/cautare`. Tests must not call caen-api.ro or any other production service. Browser requests unrelated to the tested workflow are not part of test expectations.

## Browser and server

Playwright uses its own `playwright.config.ts`, Chromium, and the production Vite preview server. `npm run test:e2e` builds with Vite's `e2e` mode, then Playwright starts `npm run preview` automatically and waits for its local base URL. `.env.e2e` points the built app to a non-production test API base URL; route interception handles all API traffic.

CI integration is deferred until the local Playwright command terminates reliably. In this Windows environment the three tests pass but the Playwright/Chromium process remains alive after the cases complete, so its process exit has not been validated.

## Adding tests

Add user-facing workflows under `e2e/`. Prefer role, label, and placeholder locators over implementation selectors. Keep fixtures local to the test and intercept every external request the tested flow needs. Use Playwright's web-first assertions; avoid fixed sleeps. Keep detailed component state and service error cases in Vitest, where they are faster and more focused.

## Limits

The initial suite does not validate ArcGIS, map rendering, company details, exchange-rate charts, holiday data, or every route. Those remain candidates for later E2E coverage after stable browser behavior and fixture needs are established. The Windows process shutdown issue also needs investigation before CI integration.
