# Refactor workflow

## Initial analysis

- Read `AGENTS.md` and relevant architecture/convention docs. Inspect call sites, behavior, and current worktree changes.
- State the concrete duplication, defect, or maintainability issue that justifies the refactor. Do not refactor for stylistic preference.

## Implementation

- Preserve observable behavior, API contracts, route behavior, and local conventions. Make the smallest structural change that resolves the stated issue.
- Do not add dependencies or move responsibilities across layers without a concrete reason. Keep unrelated code untouched.

## Validation and docs

- Run `npm run lint` and `npm run build` when possible. No test runner is currently configured; report this accurately.
- Update architecture/conventions docs only if the resulting structure or guidance changed. Check links and references.

## Completion criteria

- The cited issue is resolved, existing checks are reported, and the refactor did not introduce unrelated behavior changes.
