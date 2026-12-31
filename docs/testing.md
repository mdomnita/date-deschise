# Testing and quality checks

## Configured checks

- `npm run lint` runs ESLint using `eslint.config.js`, including TypeScript, React Hooks, and React Refresh configurations.
- `npm run build` runs `tsc -b` and then `vite build`; it checks TypeScript project compilation and creates the production bundle.
- `npm run dev` starts Vite. `npm run preview` serves the built bundle for local inspection.

There is no test framework, test script, or repository test/spec file currently configured. Do not report automated tests as passing when only lint/build were run. No GitHub Actions workflow is present in the repository at the time this document was prepared.

## Change validation

Run the relevant existing checks after code changes. For user-visible behavior, manually inspect the affected route with a configured API URL where available. API-dependent manual checks require network access and a usable service configuration; distinguish those from successful compile/lint checks. For documentation-only changes, check links and references and run lint/build if requested or practical. Report the exact commands and outcomes, including unavailable or failing checks.

No test dependencies should be added as part of routine changes without authorization. If a test setup is introduced later, update this document and the root instructions to reflect the actual scripts and coverage.
