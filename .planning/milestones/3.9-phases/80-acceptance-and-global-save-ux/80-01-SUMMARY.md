---
phase: 80-acceptance-and-global-save-ux
plan: 01
subsystem: ui
tags: [react, mui, dialog, ux, confirmation]

# Dependency graph
requires:
  - phase: 79-global-bullet-ownership-contract
    provides: Global bullet ownership contract with onAccept callback
provides:
  - Two-step accept flow with confirmation dialog
  - Global-impact warning displayed inline
  - Draft indicator chip for pending rewrites
  - Save Globally button with explicit confirmation
affects: [ai-rewrite, bullet-management, global-updates]

# Tech tracking
tech-stack:
  added: []
  patterns: [two-step confirmation, draft state visualization]

key-files:
  created: []
  modified:
    - client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx

key-decisions:
  - "Used nested Dialog for confirmation to maintain context"
  - "ShowConfirm state gates the confirmation dialog, hasDraft tracks draft indicator"

patterns-established:
  - "Two-step confirmation: Accept -> Confirmation Dialog -> Save Globally"

requirements-completed: [AI-08, AI-10]

# Metrics
duration: 5min
completed: 2026-03-14
---

# Phase 80 Plan 01: Two-Step Accept Flow Summary

**Two-step accept flow with explicit Save Globally confirmation, global-impact warning, and Draft indicator in AI Rewrite Dialog**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-14T13:38:30Z
- **Completed:** 2026-03-14T13:43:30Z
- **Tasks:** 3
- **Files modified:** 1

## Accomplishments
- Added showConfirm and hasDraft state variables for tracking dialog and draft status
- Added global-impact warning Alert below AI rewrite showing "This will update the canonical bullet text for all resumes using this bullet."
- Added Draft chip indicator next to AI Rewrite label when user has a draft (after generation or edit)
- Implemented two-step confirmation flow: Accept button shows confirmation dialog
- Confirmation dialog shows impact text, preview of final bullet text, Cancel and Save Globally buttons
- Canceling confirmation keeps draft text in the dialog
- Saving state already shows "Saving globally..." to distinguish from local-only saves

## Task Commits

Each task was committed atomically:

1. **Task 1-3: Two-step accept flow implementation** - `4060e83d` (feat)
   - Combined all three tasks into one commit as they were interdependent

**Plan metadata:** `c38e65ca` (docs: add research, validation, and plans)

## Files Created/Modified
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` - Added confirmation dialog, global-impact warning, draft indicator

## Decisions Made
- Used nested Dialog component for confirmation to keep it within the same parent Dialog context
- hasDraft state is set when rewrite is generated OR when user starts editing
- Draft indicator uses info/outlined styling (color="info", variant="outlined")

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- Pre-existing TypeScript errors in WorkHistorySelector.test.tsx (unrelated to this plan)

## Next Phase Readiness
- Two-step accept flow is complete and ready for testing
- All requirements from AI-08 and AI-10 are satisfied

---
*Phase: 80-acceptance-and-global-save-ux*
*Completed: 2026-03-14*
