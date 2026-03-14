---
phase: 80-acceptance-and-global-save-ux
plan: 03
subsystem: ui
tags: [react, error-handling, ux, ai-rewrite]

# Dependency graph
requires:
  - phase: 80-01
    provides: Two-step accept flow with confirmation dialog
  - phase: 80-02
    provides: Draft and global save markers for bullets
provides:
  - Error type detection for stale-save and deleted bullet scenarios
  - Actionable error UI with retry/regenerate/close options
  - Preserved draft text on save failure
affects: [ai-rewrite, error-handling, global-save]

# Tech tracking
tech-stack:
  added: []
  patterns: [Error type classification, actionable error messaging]

key-files:
  created: []
  modified:
    - client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx
    - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx

key-decisions:
  - "Error detection uses keyword matching on backend error messages"
  - "Draft text is preserved on error to allow retry without data loss"
  - "Original error is re-thrown to enable proper error type detection in UI"

patterns-established:
  - "Error type detection: stale, deleted, unknown classification"
  - "Actionable error UI: context-specific messages with relevant action buttons"

requirements-completed: [AI-08, AI-10]

# Metrics
duration: ~4 min
completed: 2026-03-14
---

# Phase 80 Plan 03: Error Handling for Save Failures Summary

**Error handling UX with actionable messages for stale-save and deleted bullet scenarios, preserving draft text for retry**

## Performance

- **Duration:** ~4 min
- **Started:** 2026-03-14T13:44:57Z
- **Completed:** 2026-03-14T13:48:26Z
- **Tasks:** 3 (all completed)
- **Files modified:** 2

## Accomplishments
- Added error type detection for stale-save (concurrent modification) and deleted bullet errors
- Implemented actionable error UI with specific messages and action buttons for each error type
- Preserved draft text on save failure to prevent data loss
- Fixed BuildResumeWorkflow to propagate original error messages for proper detection

## Task Commits

Each task was committed atomically:

1. **Task 1: Add error detection for stale-save and deleted bullet** - `34b84e8e` (feat)
2. **Task 2: Add actionable error messages with retry/regenerate options** - `41169434` (feat)

**Plan metadata:** `c38e65ca` (docs: complete plan)

## Files Created/Modified
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` - Added error type state, detection function, and actionable error UI with specific messages for stale, deleted, and unknown errors
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` - Fixed error propagation to preserve original error messages

## Decisions Made
- Error detection uses keyword matching on backend error messages ("stale", "concurrent", "modified", "version", "updated by another" for stale; "deleted", "not found", "does not exist" for deleted)
- Draft text is preserved on error - no clearing of editedText allows user to retry
- Original error is re-thrown instead of creating a new generic error

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- None

## Next Phase Readiness
- Error handling foundation complete
- Ready for any dependent work on AI rewrite functionality
- Error UI follows UX guidelines from previous phases

---
*Phase: 80-acceptance-and-global-save-ux*
*Completed: 2026-03-14*
