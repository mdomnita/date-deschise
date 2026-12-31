# Performance and bundle analysis

## Measurement method

Measurements use the production Vite build on Node 22. The baseline was captured before route splitting. JavaScript and CSS byte counts come from emitted files; gzip values were measured with Node's `zlib.gzipSync` on those files. Vite's build report uses a slightly different gzip measurement, so the byte values below are used consistently for before/after comparison. Asset sizes are transfer candidates, not runtime CPU measurements.

## Baseline

| Asset | Before route splitting | Gzip |
| --- | ---: | ---: |
| JavaScript entry (all pages and dependencies) | 1,823,056 B | 475,017 B |
| CSS | 111,849 B | 18,005 B |
| Logo PNG | 1,029,371 B | not measured |

The production build emitted one JavaScript file. Because `src/App.tsx` statically imported all 13 page modules, the entry included the page code for every section, MapLibre GL JS, and Recharts regardless of the initial route. Vite reported the entry above its 500 kB chunk warning threshold.

## Dependency and usage findings

| Dependency or asset | Use in source | Loading before change | Finding |
| --- | --- | --- | --- |
| MapLibre GL JS | `src/components/LocationMap.tsx`, used by postal and company map components | Eager with all pages | The emitted map-related shared chunk is the largest lazy chunk after route splitting. It includes the MapLibre runtime and its CSS. |
| Recharts | `SchimbPage` and `FinancialsChart` for exchange-rate and financial charts | Eager with all pages | Named component imports are used. The production bundler shares the chart runtime between the two chart routes. |
| React Router | `App`, navigation, and pages | Eager | Required by the shell and route navigation. |
| React and React DOM | Application shell and page components | Eager | Required for startup. |
| Icon/date/utility packages | No standalone icon, date, or utility package is listed in `package.json` | N/A | Existing UI icons are inline SVG; formatting uses browser APIs and local helpers. No unused direct dependency was identified. |
| Logo PNG | Imported by `Navbar` | Requested by the shared shell | The original opaque 3072 x 512 PNG was 1,029,371 B despite rendering at 192 x 32 CSS pixels. It was resized to 768 x 128 and re-encoded as PNG at 106,191 B; the visual appearance is preserved at up to 4x display density. |

Domain API modules share the small `apiRequest` utility. Company routes share company API and representative chunks. Map and chart code are no longer part of the application entry after the implementation below.

## Implemented optimization and comparison

All page components are now loaded through `React.lazy` at their existing route boundaries. The route table, URL paths, and page components are unchanged. A `Suspense` status message covers the interval while a route chunk loads. Vite now emits independent page chunks and shared dependency chunks.

| Initial `/` route assets | Before | After | Change |
| --- | ---: | ---: | ---: |
| JavaScript, uncompressed | 1,823,056 B | 252,731 B | 86.1% smaller |
| JavaScript, gzip | 475,017 B | 79,588 B | 83.2% smaller |
| CSS, uncompressed | 111,849 B | 42,135 B | 62.3% smaller |
| CSS, gzip | 18,005 B | 8,052 B | 55.3% smaller |

The after JavaScript total is the application entry plus the initial `HomePage` chunk. Map and chart code is downloaded only with routes that use it. The largest emitted lazy chunks are the MapLibre-related shared chunk at 957,903 B (246,196 B gzip) and the shared Recharts chunk at 340,146 B (98,117 B gzip). The MapLibre chunk is still above Vite's warning threshold, but it no longer blocks or transfers on the home route.

Across all emitted files, JavaScript totals 1,825,783 B (493,713 B gzip) and CSS totals 111,914 B (18,032 B gzip). Splitting changes when those bytes are downloaded rather than materially reducing the total; summing gzip files separately also counts per-file compression overhead.

## Phase 6B updates

Company pages render their map section only when the API supplies non-null coordinates. `CompanyMap` now additionally checks that latitude and longitude are finite and in geographic ranges before requesting the map module. It imports the MapLibre-dependent `CompanyMapContent` only after mount with valid coordinates, displays a same-height loading state, and exposes a retry action if loading or rendering fails. Repeated valid coordinate changes update the existing map pins; `LocationMap` continues to own map creation and unmount cleanup. The postal map implementation was not changed.

The original logo has no alpha channel or transparency chunk; its checker pattern is part of the opaque image. The optimized PNG remains opaque and keeps the original asset in `src/assets/` as a reference. Logo transfer size fell from 1,029,371 B to 106,191 B (89.7% smaller). The logo is fetched by the shared navigation shell on the home route; this does not change initial JavaScript size. The current initial route JavaScript is 252,741 B (79,592 B gzip): the 241,927 B application entry plus the 10,814 B `HomePage` chunk.

Before the company-map deferral, entering a company route loaded the 957,903 B MapLibre-related shared chunk (246,196 B gzip) and its 69,779 B CSS. The route now has a dynamic import edge to a 404 B `CompanyMapContent` module. That module and its 957,898 B MapLibre dependency are requested only after valid coordinates make the map mount. The total map payload is effectively unchanged and remains lazy on map routes.

## Runtime observations

No browser profiler or production API trace was available in this environment. Source review found no measured evidence to justify memoization, search algorithm changes, or API caching. Route splitting demonstrably reduces startup transfer; it does not change the work performed after a page is loaded. Postal map initialization still occurs when its component mounts; company map initialization now waits for valid coordinates. Chart render cost and large search-result behavior remain unprofiled.

## Prioritized opportunities

| Priority | Proposal | Expected benefit | Complexity | Risk |
| --- | --- | --- | --- | --- |
| High (implemented) | Lazy-load each route page | Removes inactive sections and heavy map/chart libraries from the initial JavaScript and CSS transfer. Measured initial JS gzip fell by about 83%. | Low | Low; route URLs and page modules are preserved. A loading status appears while a chunk is fetched. |
| Medium (implemented) | Defer company map module loading until coordinates are present and valid | Company routes avoid the 957,903 B MapLibre-related chunk and 69,779 B CSS until the map can show a location. | Low | Adds a same-height loading message and a retryable failure state. |
| Medium (implemented) | Resize the opaque logo PNG for its rendered dimensions | Reduced the asset from 1,029,371 B to 106,191 B (89.7%) while keeping 4x display density. | Low | Visually inspected the resized asset. It has no alpha channel; the original is retained. |
| Medium | Profile map startup and chart interactions in a browser | Establishes whether WebGL initialization, chart rendering, or result rendering is a real runtime bottleneck. | Medium | Requires representative browser data and repeatable profiling conditions. |
| Low | Revisit the remaining Vite chunk warning for the MapLibre-related chunk | May reduce download/parse work for map routes if supported by MapLibre's package structure. | Medium to high | The package exposes a bundled runtime; manual chunk configuration may only rename or redistribute it. No threshold was changed and no replacement library is proposed. |

No dependencies were added or replaced. No performance-only runtime abstraction was introduced.
