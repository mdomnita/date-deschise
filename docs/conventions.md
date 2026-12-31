# Conventions

- Use TypeScript React source (`.ts`/`.tsx`) and functional components with hooks, matching adjacent files.
- Keep route screens in `src/pages/`, reusable UI in `src/components/`, domain requests in `src/services/`, API/app models in `src/types/`, reusable stateful logic in `src/hooks/`, and general pure helpers in `src/lib/`.
- Keep component state close to its consumer. Existing code mixes page-local fetch/state with a small set of reusable hooks; preserve that pattern unless reuse or clarity justifies extraction.
- Use the existing Tailwind CSS utility approach. Tailwind v4 is wired through `@tailwindcss/vite` and CSS import; no `tailwind.config.*` is present. `src/App.css` exists, so do not claim all styles are exclusively utilities.
- Reuse existing shared UI where it matches the need. CAEN and SIRUTA have parallel domain-specific search/card/list/hierarchy components; preserve domain types and behavior rather than forcing a generic abstraction.
- Keep imports organized and used. Do not leave commented-out code, debugging logs, AI attribution, or unrelated stylistic rewrites.
- Use `import.meta.env` for Vite environment configuration and do not commit `.env` or secrets. Do not add packages or change the stack without authorization.
- Keep behavior accessible and communicate loading, error, empty, and not-found states. Follow the established labels and language of the neighboring screen.
- Update the relevant docs when implementation changes make them inaccurate. Clearly label proposals and inferred decisions.

## Existing validation

`npm run lint` runs ESLint over the repository. `npm run build` runs TypeScript project build (`tsc -b`) followed by the Vite production build. There is no configured test runner or test script in `package.json` at present.
