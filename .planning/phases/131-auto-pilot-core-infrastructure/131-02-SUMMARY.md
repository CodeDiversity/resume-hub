---
phase: 131-auto-pilot-core-infrastructure
plan: "02"
subsystem: ui
tags: [mui, react, typescript, cover-letter, auto-pilot, confidence-badge]

# Dependency graph
requires:
  - phase: 131-01
    provides: generateDraft API, hasUserEdited flag, handleAutoPilot wired to button
provides:
  - CoverLetterReviewBanner component with confidence badge and Accept All/Edit/Discard actions
  - BlockHighlightWrapper component for per-block highlighting with confidence dot indicator
  - Review banner wired into CoverLetterStep showing after successful generation
affects:
  - 131-03 (per-block review UI)
  - 131-04 (Accept All + fabrication prevention)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Confidence color mapping: high=success(green), medium=warning(yellow), low=error(red)
    - Banner action pattern: Accept All applies draft and clears banner, Edit dismisses, Discard clears draft

key-files:
  created:
    - client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx
    - client/src/features/coverLetters/components/BlockHighlightWrapper.tsx
  modified:
    - client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx

key-decisions:
  - "Banner displays at top of content area after successful Auto-Pilot generation"
  - "Accept All applies generatedDraft to form and marks hasUserEdited=true"
  - "Edit dismisses banner but keeps draft for user to manually review"
  - "Discard clears draft, confidence, and banner without affecting hasUserEdited"

patterns-established:
  - "Review banner pattern: icon + title + confidence chip + action buttons"
  - "Per-block highlighting: subtle background change + colored dot indicator"

requirements-completed: [APLT-01, APLT-02, APLT-08]

# Metrics
duration: 1min
completed: 2026-03-23
---

# Phase 131 Plan 02: Review Draft Banner UI and Per-Block Highlighting Summary

**CoverLetterReviewBanner with confidence badge and Accept All/Edit/Discard actions wired into CoverLetterStep**

## Performance

- **Duration:** 1 min
- **Started:** 2026-03-23T17:37:10Z
- **Completed:** 2026-03-23T17:38:58Z
- **Tasks:** 3
- **Files modified:** 3 (2 created, 1 modified)

## Accomplishments

- Created CoverLetterReviewBanner component with AI icon, confidence badge, and action buttons
- Created BlockHighlightWrapper component for per-block highlighting with confidence dot indicator
- Wired review banner into CoverLetterStep to display after successful Auto-Pilot generation
- Added error alert with dismiss button for generation failures

## Task Commits

Each task was committed atomically:

1. **Task 1: Create CoverLetterReviewBanner component** - `10683843` (feat)
2. **Task 2: Create BlockHighlightWrapper component** - `4f3e988d` (feat)
3. **Task 3: Wire Review Banner into CoverLetterStep** - `a35e80df` (feat)

**Plan metadata:** `a35e80df` (docs: complete plan 131-02)

## Files Created/Modified

- `client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx` - Review banner with confidence badge and action buttons
- `client/src/features/coverLetters/components/BlockHighlightWrapper.tsx` - Per-block highlight wrapper with dot indicator
- `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` - Wired banner and error handling

## Decisions Made

- Banner displays at top of left content column after successful Auto-Pilot generation
- Accept All applies generatedDraft content to form and marks hasUserEdited=true
- Edit dismisses banner but keeps draft available for user's manual review
- Discard clears draft, overallConfidence, and banner state (hasUserEdited preserved)

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Banner and highlighting components ready for Phase 133 (per-block review UI)
- Confidence system wired for Phase 134 (Accept All blocking when low confidence)

---

*Phase: 131-auto-pilot-core-infrastructure*
*Completed: 2026-03-23*