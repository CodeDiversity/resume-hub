---
phase: quick
plan: 32
subsystem: linting
tags: [client, linting, cleanup]
dependency_graph:
  requires: []
  provides: [lint-clean]
  affects: [client]
tech_stack:
  added: []
  patterns: [eslint, react-hooks]
key_files:
  created: []
  modified:
    - client/src/features/interviews/components/InterviewForm.tsx
    - client/src/pages/ProfilePage.tsx
decisions: []
metrics:
  duration: 2 min
  completed: 2026-03-16
---

# Quick Task 32: Fix Linting Issues Summary

## Objective
Fix linting issues when npm run lint is executed by removing unused imports and adding missing dependencies.

## Tasks Completed

| Task | Name | Commit |
|------|------|--------|
| 1 | Remove unused InterviewOutcome import | fc76986b |
| 2 | Add loadProfile to useEffect dependency | fc76986b |

## Verification

Ran `npm run lint:ci` - Exit code: 0
- 0 errors
- 6 warnings (expected: 5 incompatible-library warnings from react-hook-form's watch(), 1 informational)

## Success Criteria

- [x] npm run lint:ci exits with code 0
- [x] No @typescript-eslint/no-unused-vars errors
- [x] No react-hooks/exhaustive-deps errors

## Deviation Notes

None - plan executed exactly as written.

## Self-Check: PASSED
- Files modified exist: client/src/features/interviews/components/InterviewForm.tsx, client/src/pages/ProfilePage.tsx
- Commit exists: fc76986b
