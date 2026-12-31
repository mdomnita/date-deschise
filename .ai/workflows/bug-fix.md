# Bug fix workflow

## Initial analysis

- Read `AGENTS.md` and relevant docs. Inspect the affected flow from route/page through hooks/components to services and types; reproduce or trace the failure before editing.
- Check the worktree for concurrent edits and identify the smallest behavior change that addresses the cause.

## Implementation

- Fix the cause while preserving adjacent behavior and established conventions. Do not mask errors or broaden scope with unrelated cleanup.
- Keep request, state, and UI responsibilities in their existing layers.

## Validation and docs

- Run `npm run lint` and `npm run build` when possible. Use an existing test setup only if one is configured; currently no test runner exists.
- Update documentation if the fix changes verified behavior or guidance. Check links and report manual/API checks separately from automated checks.

## Completion criteria

- Root cause is addressed, relevant checks are reported, and no unrelated behavior changes or temporary debugging artifacts remain.
