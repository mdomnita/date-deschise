# Agent instructions

This file is the primary project-wide instruction source. Read it before editing. See the `docs/` pages for implementation details and `.ai/workflows/` for task procedures.

## Scope and architecture

- This repository is a browser frontend built with React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, MapLibre GL JS, and Recharts. The API is an external REST service at the URL configured by `VITE_API_BASE_URL`; postal map geocoding also calls ArcGIS directly.
- The application entry is `src/main.tsx`; routes and page titles are in `src/App.tsx`. Keep route pages in `src/pages/`, reusable UI in `src/components/`, domain API calls in `src/services/`, domain models in `src/types/`, reusable stateful logic in `src/hooks/`, and general pure helpers in `src/lib/`.
- Do not add backend code, run Python/backend commands, change application behavior during documentation-only tasks, or introduce a state manager, UI framework, agent framework, or MCP server without an explicit request.

## Implementation rules

- Follow the nearby code's conventions. Avoid stylistic rewrites and unrelated refactors. Keep imports used and remove temporary logs, commented-out dead code, and AI attribution comments.
- Keep state close to its consumers and use React hooks. Extract a hook only when logic is reusable or separation materially clarifies ownership. Reuse existing shared components where they fit; do not force abstractions over domain-specific UI.
- Put caen-api.ro requests in the corresponding domain service and give each request an explicit TypeScript response type from `src/types/`. Check `response.ok`; encode user-controlled query/path values and follow existing URL-building patterns. Keep ArcGIS geocoding in its existing service. Do not put fetch logic in presentation components when a domain service is appropriate.
- The TypeScript interfaces describe expected API payloads; they do not validate or transform runtime JSON. Do not claim runtime validation exists.
- Represent loading, empty, not-found, and error states clearly in the UI. Follow neighboring cancellation and retry behavior where relevant; do not silently swallow errors unless that is the established domain behavior.
- Use `import.meta.env` for Vite environment configuration. Never commit secrets or `.env` values. Do not hardcode the API base URL in components or services.
- Do not add dependencies or change the stack without explicit authorization. Do not run Python or create backend logic in this repository.

## Quality and documentation

- No automated test framework or test script is currently configured. Do not claim tests were run. For changes, run the relevant existing checks when possible: `npm run lint` and `npm run build`; report any failure or skipped check. Add tests only when requested or when an established test setup exists.
- Update the relevant `docs/` page and `.ai/` state/workflow document when a change alters architecture, API contracts, conventions, or verified project state. Keep docs factual and concise; label proposals as proposals.
- Definition of Done: requested scope is complete; no unrelated behavior/code was changed; docs reflect the result; applicable existing checks were run and their outcomes reported; no dead code or temporary artifacts remain.

## Coordination

- Multiple AI tools and a human may work in this repository. Inspect the worktree and nearby changes before editing; preserve unrelated in-progress work and avoid overlapping edits. Do not revert another contributor's changes.
- Coordinate through the task's established channels when concurrent work is explicitly requested. Do not claim ownership of shared files without checking current edits.
- If blocked, record only the concrete missing step and its reason in the task output or tracking document; do not leave speculative TODOs in source.
