# Code review workflow

## Initial analysis

- Read `AGENTS.md` and relevant docs, then inspect the complete diff and affected call paths. Compare changes with actual source conventions and API contracts.
- Prioritize concrete correctness, regression, security/privacy, accessibility, and missing-state issues. Do not request stylistic rewrites.

## Review procedure

- Trace changed behavior through route/page, component/hook, service, and types as applicable. Check error/loading/empty handling and environment/config use.
- Verify docs, workflow instructions, and state claims against source. Check added links and scripts.
- Do not modify files as part of a review unless the user requested fixes. Do not infer problems without evidence.

## Validation

- Run `npm run lint`, `npx tsc -b`, `npm test -- --run`, `npm run build`, or `npm run test:e2e` when review scope or the user calls for validation; report anything skipped and why.
- Report findings first, with file/line references and severity; then list checks and any limits.

## Completion criteria

- Every reported finding is actionable and tied to evidence. If there are no findings, say so and summarize what was reviewed and checked.
