# New feature workflow

## Initial analysis

- Read `AGENTS.md` and the relevant `docs/` pages. Inspect the worktree and existing routes, components, hooks, service, and types for the affected domain.
- Confirm the requested behavior and whether it requires a verified API contract. Keep the scope within the requested feature.

## Implementation

- Follow the existing folder boundaries and local conventions. Add or update a page, reusable component/hook, service, and types only as needed.
- Preserve existing app behavior and avoid unrelated refactors or dependencies. Keep API calls in domain services and implement visible loading/error/empty states.
- Register routes/title/navigation consistently with current app structure.

## Validation and docs

- Run `npm run lint`, `npx tsc -b`, `npm test -- --run`, and `npm run build` as applicable. Run `npm run test:e2e` for changed critical browser journeys when practical.
- Update docs and `.ai/` state only where the verified implementation or architecture changed. Check relative links.

## Completion criteria

- Requested behavior is implemented, applicable checks and outcomes are reported, documentation is accurate, and no unrelated files or temporary artifacts remain.
