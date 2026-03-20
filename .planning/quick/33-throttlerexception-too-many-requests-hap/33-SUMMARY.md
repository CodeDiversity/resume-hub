---
phase: quick
plan: 33
subsystem: profile-page
tags: [client, throttling, profile, tests]
dependency_graph:
  requires: []
  provides: [stable-profile-load]
  affects: [client, server-tests]
tech_stack:
  added: []
  patterns: [react-hooks, form-normalization, jest, vitest]
key_files:
  created:
    - .planning/quick/33-throttlerexception-too-many-requests-hap/33-PLAN.md
  modified:
    - client/src/pages/ProfilePage.tsx
    - client/src/pages/__tests__/ProfilePage.test.tsx
    - client/src/pages/__tests__/ProfilePage.a11y.test.tsx
    - server/src/parser/parser.service.ts
    - server/src/jobs/__tests__/job-analysis.contract.spec.ts
decisions:
  - Stabilized `loadProfile` with `useCallback` so the profile page no longer re-fetches on every render.
  - Normalized profile URLs before submit to preserve protocol-less input UX while sending canonical values to the API.
  - Replaced `jsdom`-backed sanitization in `ParserService` with a local text sanitizer to keep Jest-compatible server test loading.
  - Marked `JobExtractionService` injection as optional and supplied `ParserService` in the saved-job contract test to satisfy Nest test DI.
metrics:
  duration: 37 min
  completed: 2026-03-18
---

# Quick Task 33: Profile Page ThrottlerException Summary

## Objective
Stop the profile page from spamming `GET /users/me`, which was triggering `429 ThrottlerException: Too Many Requests` on the Nest server.

## Tasks Completed

| Task | Name | Commit |
|------|------|--------|
| 1 | Stabilize the profile page loader so the mount effect no longer loops | Not committed |
| 2 | Add regression coverage for single profile fetch on initial render | Not committed |
| 3 | Refresh stale profile test fixtures and assertions so validation reflects current form rules | Not committed |
| 4 | Remove `jsdom` test-loading friction from `ParserService` and repair related Nest test DI | Not committed |

## Verification

Ran `npm run lint:ci` - Exit code: 0
- 0 errors
- 5 existing React Compiler compatibility warnings from `watch()` usage

Ran `npm run test:ci` - Exit code: 0
- Client: 90 test files passed, 692 tests passed
- Server: 32 test suites passed, 311 tests passed

## Success Criteria

- [x] Profile page issues one `/users/me` request per intended load instead of looping
- [x] Regression coverage exists for the profile load behavior
- [x] `npm run lint:ci` exits with code 0
- [x] `npm run test:ci` exits with code 0

## Deviation Notes

- No git commit was created because the worktree already contained unrelated local changes.

## Self-Check: PASSED
- Files modified exist and match the implemented fix/test scope
- Root lint and test validation completed successfully
