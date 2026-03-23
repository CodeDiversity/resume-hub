---
phase: 131-auto-pilot-core-infrastructure
plan: "01"
subsystem: ui
tags: [react, typescript, mui, ai, cover-letter, auto-pilot]

# Dependency graph
requires:
  - phase: 129
    provides: "generateDraft API in coverLetterAi.ts"
provides:
  - "hasUserEdited edit-lock flag in ResumeBuilderCoverLetterDraft type"
  - "handleAutoPilot function calling generateDraft with all blocks in one call"
  - "Auto-Pilot button with disabled conditions when user has edited"
  - "hasUserEdited reset on template select"
  - "hasUserEdited set to true when user accepts AI draft"
affects:
  - "Phase 132 (Resume Bullets Wiring)"
  - "Phase 133 (Per-Block Review UI)"

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Edit-lock pattern: hasUserEdited flag prevents auto-generation after manual edits"
    - "getValues() in async handlers to avoid stale closure"
    - "prevContentRef pre-update in handleTemplateSelect to prevent useEffect override"

key-files:
  created: []
  modified:
    - "client/src/features/resumes/components/build-resume/types.ts"
    - "client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx"

key-decisions:
  - "prevContentRef pre-update in handleTemplateSelect prevents useEffect from overriding hasUserEdited: false"
  - "resumeBullets: [] passed for Phase 131 (Phase 132 will wire actual bullets)"
  - "isAutoPilotLoading, isAutoPilotError, generatedDraft, overallConfidence state set up for Phase 132+"

patterns-established:
  - "Auto-Pilot button: variant=contained (prominent), disabled when no job or hasUserEdited=true"

requirements-completed: [APLT-01, APLT-02, APLT-08]

# Metrics
duration: 12min
completed: 2026-03-23
---

# Phase 131 Plan 01: Auto-Pilot Core Infrastructure Summary

**hasUserEdited edit-lock flag added, handleAutoPilot wired to generateDraft API, prominent Auto-Pilot button replaces Need help with disabled conditions**

## Performance

- **Duration:** 12 min
- **Started:** 2026-03-23T17:25:18Z
- **Completed:** 2026-03-23T17:37:22Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- Added `hasUserEdited?: boolean` to `ResumeBuilderCoverLetterDraft` interface with factory initialization
- Wired `handleAutoPilot` function to `generateDraft` API using `getValues()` (avoids stale closure)
- Replaced "Need help?" button with prominent Auto-Pilot button gated by `AiFlagWrapper`
- Auto-Pilot button disabled when: no job selected, cover letter not enabled, or user has edited content
- `hasUserEdited` reset to `false` on template selection (with `prevContentRef` pre-update fix)
- `hasUserEdited` set to `true` when user accepts AI draft from dialog
- State variables (`isAutoPilotLoading`, `isAutoPilotError`, `generatedDraft`, `overallConfidence`) set up for Phase 132+ UI

## Task Commits

Each task was committed atomically:

1. **Task 1: Add hasUserEdited flag to ResumeBuilderCoverLetterDraft type** - `3957812d` (feat)
2. **Task 2: Track user edits and reset on template select in CoverLetterStep** - `6a31d549` (feat)
3. **Task 3: Wire Auto-Pilot button with disabled conditions** - `e0591f33` (feat)

## Files Created/Modified

- `client/src/features/resumes/components/build-resume/types.ts` - Added `hasUserEdited?: boolean` to interface, factory, and action union
- `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` - Added handleAutoPilot, state variables, button replacement with disabled logic

## Decisions Made

- Used `getValues()` instead of `watchedContent` in `handleAutoPilot` to avoid stale closure (per Phase 131 research)
- Pre-update `prevContentRef` before `setValue` in `handleTemplateSelect` to prevent useEffect from overriding `hasUserEdited: false`
- Passed `resumeBullets: []` for Phase 131 (actual bullets wiring comes in Phase 132)
- State variables set up now but intentionally unused (`_generatedDraft`, `_overallConfidence` patterns) for Phase 132+ when banner/review UI is added

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- None

## Lint Status

- 0 errors
- 4 warnings (pre-existing or expected for future-phase variables)
- Unused variables (`isAutoPilotError`, `generatedDraft`, `overallConfidence`) are intentional - set up for Phase 132/133 UI but not yet wired to display

## Next Phase Readiness

- Phase 132 (Resume Bullets Wiring) can proceed
- `handleAutoPilot` already accepts `resumeBullets: []` - next phase will pass actual bullets
- `generatedDraft` and `overallConfidence` state ready for Phase 132/133 banner and confidence indicators
- APLT-01, APLT-02, APLT-08 requirements satisfied

---
*Phase: 131-auto-pilot-core-infrastructure*
*Plan: 131-01*
*Completed: 2026-03-23*
