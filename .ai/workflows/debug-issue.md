# Debug an issue

## Purpose and use

Use this workflow for a reported defect or regression. Inputs: observed behavior, expected behavior, and reproduction details when available.

## Inspect

- Read `AGENTS.md` and the relevant architecture, conventions, API, and testing docs.
- Inspect the worktree before editing. Trace the affected route/page through components, hooks, services, and types as applicable; inspect related tests and recent local changes.
- Reproduce the issue with the supplied steps or a focused local/test setup. If it cannot be reproduced, record what was tried and use source/test evidence to narrow the cause.

## Procedure

1. State the observable failure and expected result precisely.
2. Identify the root cause with concrete code, request, state-lifecycle, or test evidence. Separate symptoms from cause.
3. Choose the smallest correction that addresses the cause while preserving adjacent behavior and API contracts.
4. Add or update a regression test that checks externally observable behavior. Mock network responses; avoid arbitrary waits and implementation-only assertions.
5. Run relevant tests first, then `npm run lint`, `npx tsc -b`, `npm test -- --run`, and `npm run build` as applicable. Run `npm run test:e2e` when the defect is browser-flow related and Chromium is available.
6. Update docs only when verified behavior or project guidance changed.

## Constraints

Do not mask the error, suppress lint, change unrelated code, or broaden the fix into cleanup. Preserve cancellation and loading/error/empty states where relevant. Do not add dependencies without authorization.

## Completion report

Report reproduction outcome, root cause, minimal correction, regression coverage, validation results, and remaining risks or limits.
