---
phase: 80-acceptance-and-global-save-ux
plan: 02
subsystem: ui
tags: [react, mui, chip, bullet-markers, draft-state]

# Dependency graph
requires:
  - phase: 80-acceptance-and-global-save-ux
    provides: Context and research on acceptance UX
provides:
  - Draft marker on bullets with local overrides
  - Saved globally marker on AI-optimized bullets without override
affects: [phase-80-01, phase-80-03]

# Tech tracking
tech-stack:
  added: []
  patterns: [Chip component for state markers]

key-files:
  created: []
  modified:
    - client/src/features/resumes/components/WorkHistorySelector.tsx

key-decisions:
  - "Draft marker shows when bullet has local override (isDraft = !!override)"
  - "Saved globally marker shows when bullet.isAiOptimized is true AND no override exists"

patterns-established:
  - "Visual state markers using Chip components with distinct colors (info for draft, success for saved globally)"

requirements-completed: [AI-10]

# Metrics
duration: 3min
completed: 2026-03-14
---

# Phase 80 Plan 2: Draft and Saved Globally Markers Summary

**Visual markers on bullet rows distinguish local draft rewrites from globally persisted AI-optimized bullets**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-14T13:33:46Z
- **Completed:** 2026-03-14T13:36:30Z
- **Tasks:** 2
- **Files modified:** 1

## Accomplishments
- Added isDraft and isSavedGlobally logic to determine bullet state in WorkHistorySelector
- Display Draft marker (info color) when bullet has local override
- Display Saved globally marker (success color) when bullet is AI-optimized with no override
- Draft takes precedence over saved globally (shows only one marker at a time)

## Task Commits

Each task was committed atomically:

1. **Task 1: Add marker rendering logic to bullet rows** - `0b48cd28` (feat)
2. **Task 2: Ensure bulletOverrides are passed to WorkHistorySelector** - Already complete in codebase (ExperienceStep passes bulletOverrides)

## Files Created/Modified
- `client/src/features/resumes/components/WorkHistorySelector.tsx` - Added draft/saved globally marker logic and Chip components

## Decisions Made
- Used color="info" for Draft marker (per plan specification)
- Used color="success" for Saved globally marker (per plan specification)
- Draft takes precedence - if both conditions could theoretically apply, only Draft shows

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- Pre-existing test file errors in WorkHistorySelector.test.tsx (missing Bullet properties) - not related to changes, verified vite build passes

## Next Phase Readiness
- Markers implementation complete
- Ready for downstream phases that need bullet state visualization

---
*Phase: 80-acceptance-and-global-save-ux*
*Completed: 2026-03-14*
