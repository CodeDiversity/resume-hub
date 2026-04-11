---
phase: "140"
plan: "01"
type: execute
wave: 1
subsystem: smart-defaults
tags:
  - backend
  - integration
  - HTTP-api
  - client-hook
dependency_graph:
  requires:
    - phase-136-smart-defaults-engine
  provides:
    - smart-defaults-http-endpoints
    - useSmartDefaults-hook
  affects:
    - QuickSetupShell integration (future plan)
tech_stack:
  added:
    - NestJS Controller pattern
    - Jest controller testing with mock guards
    - React useRef debounce pattern
    - Client-side keyword matching
  patterns:
    - JWT-authenticated REST endpoints
    - Debounced job-selection recompute (300ms)
    - Union merge of last-used + keyword-matched
    - AbortController for pending request cancellation
key_files:
  created:
    - server/src/smart-defaults/smart-defaults.controller.ts
    - server/src/smart-defaults/smart-defaults.controller.spec.ts
    - client/src/features/resumes/hooks/useSmartDefaults.ts
  modified:
    - server/src/smart-defaults/smart-defaults.module.ts
    - server/src/app.module.ts
decisions:
  - "D-01: 300ms debounce on job selection change to avoid flicker"
  - "D-05: Union merge strategy — last-used UNION keyword-matched, deduplicated"
  - "D-06: Priority order — last-used (DEF-01) then keyword-matched (DEF-02/DEF-03)"
  - "D-08/D-09: No job selected = all bullets and all projects included (DEF-04/DEF-05)"
  - "D-11: saveLastUsedSelections called on Start Building confirmation"
  - "D-12: getLastUsedSelections called on Quick Setup mount"
  - "D-13: Schema mismatch handled client-side — Job.keywords uses {text} not {keyword}"
metrics:
  duration_minutes: ~10
  completed_date: "2026-03-27"
  tasks_completed: 5
  files_created: 3
  files_modified: 2
  commits: 5
---

# Phase 140 Plan 01: Smart Defaults Integration (Wave 1) Summary

## One-Liner

SmartDefaultsService wired to HTTP endpoints with GET/POST /smart-defaults/selections and client-side useSmartDefaults hook with 300ms debounced job-keyword matching and last-used merge.

## What Was Built

### Server (NestJS)

**SmartDefaultsController** (`server/src/smart-defaults/smart-defaults.controller.ts`):
- `GET /smart-defaults/selections` — returns user's last-used selections (skillIds, projectIds, bulletIds)
- `POST /smart-defaults/selections` — saves current selections for future recall
- Both endpoints protected by `JwtAuthGuard`
- Delegates to `SmartDefaultsService` for database persistence via `UserResumeDefaults` model

**SmartDefaultsModule wiring**:
- Controller imported and registered in `SmartDefaultsModule`
- `SmartDefaultsModule` added to `AppModule` imports array

**Controller tests** (`smart-defaults.controller.spec.ts`):
- Test: GET /selections returns user selections
- Test: POST /selections saves user selections
- Test: GET /selections returns null when no selections saved
- Uses mock `JwtAuthGuard` with `canActivate` returning true

### Client (React)

**useSmartDefaults hook** (`client/src/features/resumes/hooks/useSmartDefaults.ts`):
- `useSmartDefaults(options)` — main hook with debounced recompute
- `saveLastUsedSelections(selections)` — exported for confirmation call
- `SmartDefaultsSelections` type exported

**Hook behavior**:
1. On mount (`userId` change): loads last-used selections via `fetchLastUsedSelections()`. If none exist, applies all items (DEF-04/DEF-05).
2. On job selection change: 300ms debounce, then union merge of lastUsed + keyword-matched items
3. No job selected: all skills, all projects, all bullets included
4. Keyword matching: client-side tokenization mirroring server-side logic (2-char min, unicode punctuation split)

**Schema mismatch handled**: Server's `normalizeJobKeywords` expects `{keyword}` field but client's `Job.keywords` uses `{text}`. Matching done client-side using `k.text` to avoid transformation layer.

## Deviations from Plan

None — plan executed exactly as written.

## Commits

| Task | Commit | Message |
|------|--------|---------|
| 1 | `1ecb140d` | feat(140-01): create SmartDefaultsController with GET and POST /selections |
| 2 | `417e1f81` | feat(140-01): wire SmartDefaultsController into SmartDefaultsModule |
| 3 | `c1f3f18a` | feat(140-01): add SmartDefaultsModule to AppModule imports |
| 4 | `e940472a` | feat(140-01): create useSmartDefaults hook with debounce, merge, and API integration |
| 5 | `b9d78fe4` | test(140-01): add SmartDefaultsController unit tests |

## Verification

- Server build: `npm run build` passes
- Controller tests: 3/3 passing
- Client TypeScript: `npx tsc --noEmit` passes (no new errors from this plan)

## Dependencies Satisfied

- DEF-01: GET/POST /smart-defaults/selections endpoints wired to SmartDefaultsService
- DEF-04: Hook applies all bullets when no job selected
- DEF-05: Hook applies all projects when no job selected
- QS-06: Hook triggers on job selection change (debounced 300ms)
