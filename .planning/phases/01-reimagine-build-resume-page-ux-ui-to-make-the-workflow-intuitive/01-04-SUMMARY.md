---
phase: 01-reimagine-build-resume-page-ux-ui-to-make-the-workflow-intuitive
plan: "04"
subsystem: ui
tags: [react, mui, vitest, work-history, resume-builder]
requires:
  - phase: 01-02
    provides: staged workflow shell and select-content step contracts
provides:
  - production Organize Sections stage with deterministic reorder and visibility controls
  - work history hide semantics that deselect hidden job bullets
  - regression tests for organize-stage and work-history selection behavior
affects: [01-03, review-export, preview-pdf-parity]
tech-stack:
  added: []
  patterns: [stage-local interaction component, deterministic selection callbacks]
key-files:
  created:
    - client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx
    - client/src/features/resumes/components/build-resume/steps/__tests__/OrganizeSectionsStep.test.tsx
    - client/src/features/resumes/components/__tests__/WorkHistorySelector.test.tsx
  modified:
    - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
    - client/src/features/resumes/components/WorkHistorySelector.tsx
key-decisions:
  - "Centralized section reorder/visibility interactions in OrganizeSectionsStep and wired workflow directly to draft actions."
  - "Hiding a work-history job immediately removes that job's bullets from active selection to keep downstream state deterministic."
patterns-established:
  - "Organize stage mutates section ordering through full-section snapshots with normalized order indices."
  - "Work-history visibility toggles must emit selection updates when hidden content would otherwise remain selected."
requirements-completed: [BRUX-02, BRUX-05, BRUX-07, BRUX-08]
duration: 4min
completed: 2026-03-03
---

# Phase 01 Plan 04: Organize Sections + Work History Visibility Semantics Summary

**Organize stage now provides production section ordering/visibility controls and deterministic Work History hide semantics with regression coverage.**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-03T15:45:47Z
- **Completed:** 2026-03-03T15:49:22Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments
- Replaced Organize placeholder UI with `OrganizeSectionsStep` and wired it into `BuildResumeWorkflow`.
- Added deterministic section reordering and visibility controls, including Work History section handling.
- Enforced hide-deselect behavior for Work History jobs and added tests for indeterminate checkbox transitions.

## Task Commits

Each task was committed atomically:

1. **Task 1: Implement Organize Sections stage wiring and interaction model** - `083e3702` (feat)
2. **Task 2: Enforce Work History hide semantics and indeterminate checkbox transitions** - `61dda508` (fix)

## Files Created/Modified
- `client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx` - Organize-stage production UI and interaction handlers.
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` - Uses `OrganizeSectionsStep` instead of placeholder content.
- `client/src/features/resumes/components/build-resume/steps/__tests__/OrganizeSectionsStep.test.tsx` - Reorder/visibility regression tests.
- `client/src/features/resumes/components/WorkHistorySelector.tsx` - Hide/show accessibility labels and hide-deselect selection updates.
- `client/src/features/resumes/components/__tests__/WorkHistorySelector.test.tsx` - Indeterminate + hide-deselect regression tests.

## Decisions Made
- Kept Organize-stage ordering and visibility updates deterministic by emitting normalized section arrays with explicit `order` values.
- Treated hidden Work History jobs as excluded from active selection by removing their bullet IDs when hidden.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- Initial Task 2 RED run used an incorrect mock path for `workHistory` service in the new test file; corrected to the resolved module path before implementation validation.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Organize-stage state outputs are now stable for Review & Export implementation in plan `01-03`.
- Work History visibility and selection semantics are regression-tested and ready for preview/PDF parity work.

## Self-Check: PASSED

---
*Phase: 01-reimagine-build-resume-page-ux-ui-to-make-the-workflow-intuitive*
*Completed: 2026-03-03*
