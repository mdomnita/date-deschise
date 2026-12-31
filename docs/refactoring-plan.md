# Architecture review and targeted refactoring plan

Audit scope: the complete current `src/` tree, project instructions, architecture/convention/API/testing docs, package scripts, and existing tests. The findings below are proposals unless marked implemented in the status column.

## High priority — correctness and reliability

| Problem | Affected files | Why it matters | Proposed solution | Risk | Expected benefit | Existing test coverage | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Favorite hooks write to `localStorage` inside a React state updater. Storage writes can throw (privacy mode/quota), and updater functions should remain pure, so a failed write can also disrupt the UI update. | `src/hooks/useCAENFavorites.ts`, `src/hooks/useSirutaFavorites.ts` | A browser storage failure should not prevent the in-memory favorite action. | Compute the next list from the current hook state, update React state, then attempt persistence with a guarded write. Add hook tests for toggling and unavailable storage. | Low | Keeps favorite controls usable when persistence is unavailable and makes updater behavior predictable. | No direct hook tests before this change. | Implemented |

## Medium priority — consistency and reduced duplication

| Problem | Affected files | Why it matters | Proposed solution | Risk | Expected benefit | Existing test coverage | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `usePostalMapPins` and `useAdresaMapPins` repeat the abort lifecycle, sequential geocoding loop, pin/not-found state, and truncation logic. | `src/hooks/usePostalMapPins.ts`, `src/hooks/useAdresaMapPins.ts` | Bug fixes to cancellation or result handling can drift between the two flows. | Consider extracting only the shared lifecycle/iteration while keeping input-to-pin mapping domain-specific. | Medium | Less duplicated async behavior with domain differences visible. | Phase 4A tests cover both hooks and the ArcGIS service. | Deferred after testing |
| CAEN and SIRUTA hierarchy explorers duplicate skeleton, breadcrumb, empty, error/retry, and request-state rendering patterns. | `src/components/CAENHierarchyExplorer.tsx`, `src/components/SirutaHierarchyExplorer.tsx` | Parallel UI can diverge, but the data hierarchy and styling are domain-specific. | Extract small shared presentational primitives only if a concrete behavior change needs both; do not make a generic hierarchy framework. | Medium | Easier consistent state presentation. | No direct explorer tests. | Deferred |
| Similar company detail helpers appear across search and detail pages. | `src/pages/FirmePage.tsx`, `src/pages/FirmaDetailPage.tsx` | Duplicated presentation may drift, while the contexts may have different fields and layout needs. | Compare exact rendered data and extract only helpers with identical semantics. | Medium | Reduced duplication if verified identical. | No company page tests. | Deferred |

## Low priority — minor structure and cleanup

| Problem | Affected files | Why it matters | Proposed solution | Risk | Expected benefit | Existing test coverage | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Several domain types use broad string-keyed records and the API layer does not validate JSON at runtime. | `src/types/`, `src/services/apiRequest.ts`, service consumers | Compile-time types cannot guarantee payload shape, though runtime schemas would add complexity and need verified contracts. | Add focused runtime guards only for endpoints where malformed data has caused a demonstrated failure. | Medium | Better diagnostics at proven boundaries. | Only request utility and CAEN service tests. | Deferred |
| `DocsPage.tsx` contains a large set of embedded endpoint descriptions and example snippets. | `src/pages/DocsPage.tsx` | Large documentation components are harder to review and endpoint content can drift. | Split content data/presentation only when endpoint updates or testing reveal a concrete need; verify examples against the published API. | Low | Smaller review surface. | No DocsPage tests. | Deferred |
| `src/App.css` and starter assets appear unused by the current entry flow. | `src/App.css`, `src/assets/vite.svg`, `src/assets/react.svg` | Unused files can confuse repository navigation. | Confirm references across the full repo and remove only in a dedicated cleanup after validating external references. | Low | Less dead-looking material. | Not applicable. | Deferred |

## Review notes

- The service modules consistently delegate HTTP/JSON handling to `apiRequest`; `DocsPage.tsx` fetch snippets are instructional examples, not application requests.
- Pages generally own their request state and pass abort signals. Existing loading/error/empty behavior is domain-specific; the audit did not establish a safe global request-state abstraction.
- Maps are centralized in `LocationMap`; `PostalMap` and `CompanyMap` adapt domain data and escape popup text before passing HTML. Keep this boundary in mind if adding map callers.
- Charts are localized in `FinancialsChart` and transform financial rows before rendering. No correctness issue was established that justifies changing the visualization.
- No dependency or route changes are proposed in this phase.

## Phase 4A postal geocoding abstraction assessment

The two hooks have the same outer lifecycle: cancel the previous effect, process up to a limit sequentially, collect pins and not-found entries, and suppress final state writes after abort. Their mapping rules are materially different:

- `usePostalMapPins` geocodes every postal entry, keeps the backend entry ID, postal code, and `buildRuleLabel` output.
- `useAdresaMapPins` uses backend coordinates when both are present; otherwise it geocodes. Its pin and not-found IDs are subset indexes, missing postal codes become an em dash, and labels use street or locality/county text.
- Both treat ordinary geocode failures as not-found and abort errors as cancellation, but they pass different query builders and source fields.

The tests now cover successful mapping, direct-coordinate reuse, incomplete/empty service responses, no-result mapping, failure mapping, limits, replacement cancellation, and unmount cancellation. A shared lifecycle helper could remove duplicated control flow, but would need callbacks or adapter configuration for query creation, optional coordinate reuse, ID/label mapping, and not-found mapping. That indirection would make each small hook harder to read at present. Keep the hooks separate until another concrete consumer appears or a repeated lifecycle bug demonstrates that centralization has enough benefit.
