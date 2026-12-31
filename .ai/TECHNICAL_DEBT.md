# Technical debt and opportunities

Verified observations from source/configuration on 2026-12-31:

- Domain services repeat `fetch`, `response.ok` checks, and HTTP error construction. There is no shared request client or centralized error policy.
- API JSON is returned directly from `res.json()` under compile-time TypeScript types; there is no runtime payload validation.
- `useCAENSearch` creates an `AbortController`, but `searchCAEN` accepts no signal and the request does not use it. `useSirutaSearch` also does not cancel in-flight requests. This can allow stale results during rapid changes.
- Error, retry, and loading state handling varies among pages and hooks; this is existing implementation variation, not evidence that every screen is defective.
- There is no test runner/test script and no GitHub Actions workflow in the repository inventory, so automated regression coverage and repository CI are absent here.
- `.env.example` supplies `https://some-api.com` as `VITE_API_BASE_URL`, which is a placeholder rather than the public API URL described in README. It also lists `VITE_MAP_API_KEY`, which source search did not find being read.
- CAEN and SIRUTA favorites persist to localStorage; malformed JSON is handled during load, but the write path is not guarded against storage errors.
- `FirmePage.tsx` and `FirmaDetailPage.tsx` contain similarly named company-detail presentation helpers, indicating possible duplication; verify behavior before considering extraction.
- `DocsPage.tsx` is a large single source file containing extensive endpoint documentation sections. Its content can drift from service behavior and should be checked when endpoints change.

These entries describe observed issues/opportunities. They are not approved tasks.
