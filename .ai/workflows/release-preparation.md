# Release preparation

## Purpose and use

Use this workflow to assess a completed change for review or release readiness. Input: the intended change and target branch/release context.

## Inspect

- Read `AGENTS.md`, applicable docs, `package.json`, and the complete Git diff (including staged, unstaged, and untracked files).
- Check the diff against the requested scope. Identify unrelated modifications and preserve them; do not stage them implicitly.
- Inspect `.github/workflows/ci.yml` and the relevant test/config files when CI or validation behavior is part of the change.

## Procedure and validation

1. Review the complete diff for correctness, unintended behavior, secrets, `.env` values, generated output, temporary files, and accidental data files. Check documentation links and claims against source.
2. Run `npm run lint`.
3. Run `npx tsc -b`.
4. Run `npm test -- --run`.
5. Run `npm run build`.
6. Run `npm run test:e2e` for user-visible browser changes when Chromium is available; otherwise report the reason it was skipped.
7. Check `git diff --check` and verify the final worktree and CI implications.

## Constraints

Do not change code merely to make a review look clean; report findings or propose focused follow-up work. Do not commit, push, deploy, publish, or alter release state unless the user explicitly requests that action. Do not expose secrets in the report.

## Completion report

Provide a release-readiness summary with reviewed scope, validation commands and results, documentation/CI status, remaining blockers or risks, and a clear ready/not-ready conclusion. List unrelated worktree changes separately without modifying them.
