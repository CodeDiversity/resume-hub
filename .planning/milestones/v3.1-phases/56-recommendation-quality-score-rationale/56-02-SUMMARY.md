---
phase: 56-recommendation-quality-score-rationale
plan: 02
subsystem: analysis
tags: typescript, react, mui, scoring, visualization

# Dependency graph
requires:
  - phase: 56-01
    provides: priorityScore and priorityFactors on matched/missing keywords, scoreFactors array with weight and rationale
provides:
  - ScoreFactorBreakdown component showing factor contribution bars
  - MatchGauge with interactive tooltip showing score factors
affects:
  - 56-03 (gap visuals + priority display)

# Tech stack
tech-stack:
  added:
    - MUI LinearProgress (for factor bars)
    - MUI Tooltip with click trigger (for interactive tooltip)
  patterns:
    - TDD workflow for component creation
    - Component composition (ScoreFactorBreakdown inside MatchGauge tooltip)

key-files:
  created:
    - client/src/features/jobs/components/ScoreFactorBreakdown.tsx
    - client/src/features/jobs/components/ScoreFactorBreakdown.test.tsx
  modified:
    - client/src/features/jobs/components/MatchGauge.tsx

key-decisions:
  - "ScoreFactorBreakdown grouped by factor kind (exact, expanded, phrase_exact, phrase_partial, direct_missing, phrase_gap)"
  - "Positive factors (matched) rendered in success color, negative factors (missing) in error color"
  - "Tooltip triggers on click for better mobile/touch support"

requirements-completed: [EVID-03]

# Metrics
duration: 15min
completed: 2026-03-07
---

# Phase 56 Plan 02: Score Explainability UI Summary

**Interactive MatchGauge tooltip with score factor breakdown visualization**

## Performance

- **Duration:** 15 min
- **Started:** 2026-03-07T21:47:00Z
- **Completed:** 2026-03-07T22:02:00Z
- **Tasks:** 3 completed (1 verification checkpoint)
- **Files modified:** 2

## Accomplishments

- Created ScoreFactorBreakdown component showing factor contribution bars grouped by kind
- Enhanced MatchGauge with interactive tooltip showing score factors on click/hover
- Tooltip displays score value, positive/negative factor summaries, and detailed factor breakdown
- Factor bars use green for positive (matched) and red for negative (missing) contributions

## Task Commits

Each task was committed atomically:

1. **Task 1: Create ScoreFactorBreakdown component** - `b1004898` (test + feat)
   - Created component accepting matched[] and missing[] props
   - Aggregates scoreFactors from all keywords
   - Groups factors by kind and renders contribution bars using MUI LinearProgress

2. **Task 2: Add score factor tooltip to MatchGauge** - `4c827fc9`, `a338b04e` (feat + fix)
   - Enhanced MatchGauge with click-trigger tooltip
   - Tooltip shows score value, factor summaries, and ScoreFactorBreakdown
   - Improved readability with better spacing and factor magnitude display

3. **Task 3: Verify score explainability UI** - `human-approved` (checkpoint)
   - UI verified by human - tooltip displays correctly with factor breakdown

## Files Created/Modified

- `client/src/features/jobs/components/ScoreFactorBreakdown.tsx` - New component for factor visualization
- `client/src/features/jobs/components/ScoreFactorBreakdown.test.tsx` - Component tests
- `client/src/features/jobs/components/MatchGauge.tsx` - Enhanced with interactive tooltip

## Decisions Made

- ScoreFactorBreakdown groups factors by kind for cleaner visualization
- Positive factors rendered in success (green) color, negative in error (red) color
- Tooltip triggers on click for better mobile and touch device support

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - all tasks completed without blockers.

## Next Phase Readiness

- Score explainability UI complete and ready for 56-03 (gap visuals + priority display)
- Priority scores and score factors now have both server-side computation (56-01) and client-side visualization (56-02)
- Next plan can wire priority display into the MatchComparison component

---
*Phase: 56-recommendation-quality-score-rationale*
*Plan: 02*
*Completed: 2026-03-07*
