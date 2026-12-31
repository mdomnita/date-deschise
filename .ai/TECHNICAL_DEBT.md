# Technical debt and opportunities

Verified observations from source/configuration on 2026-12-31:

- API JSON is returned under compile-time TypeScript types; there is no runtime payload shape validation.
- Error, retry, and loading state handling varies among pages and hooks; this is existing implementation variation, not evidence that every screen is defective.
- Initial automated coverage is deliberately narrow; most pages, hooks, and service endpoints do not yet have tests.
- The shared request utility standardizes fetch and errors, but domain UIs still map errors differently and the utility does not validate JSON payload shapes.
- `npm run lint` currently reports 13 existing `react-hooks/set-state-in-effect` errors and one `react-hooks/exhaustive-deps` warning. CI runs the remaining checks after lint so their results remain visible, but the lint step still fails until those findings are addressed.
- `npm ci` reported 24 dependency audit findings (1 low, 12 moderate, 8 high, 3 critical). The dependency tree needs a separate review before attempting upgrades.
- `FirmePage.tsx` and `FirmaDetailPage.tsx` contain similarly named company-detail presentation helpers, indicating possible duplication; verify behavior before considering extraction.
- `DocsPage.tsx` is a large single source file containing extensive endpoint documentation sections. Its content can drift from service behavior and should be checked when endpoints change.
- The postal pin hooks duplicate parts of their async geocoding lifecycle. Phase 4A adds direct hook and ArcGIS service coverage; extraction remains deferred because backend-coordinate reuse, IDs, labels, and failure mapping differ. See `docs/refactoring-plan.md` for the assessment.

These entries describe observed issues/opportunities. They are not approved tasks.
