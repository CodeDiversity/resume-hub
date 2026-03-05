---
phase: 01-reimagine-build-resume-page-ux-ui-to-make-the-workflow-intuitive
plan: "02"
subsystem: ui
tags: [react, mui, vitest, workflow, resume-builder]

# Dependency graph
requires:
  - phase: 01-01
    provides: Canonical resume builder draft state and typed reducer actions
provides:
  - Guided 3-stage Build Resume workflow shell at `/resumes/build`
  - Sticky progress rail with stage status and selection counters
  - Select Content stage with independent Bullet and Work History selectors
affects: [build-resume UX, staged navigation, selection-state regression safety]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Reducer-backed step orchestration with guarded jump navigation
    - TDD regression coverage for selector-independence and route entry wiring

key-files:
  created:
    - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
    - client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx
    - client/src/features/resumes/components/build-resume/StepFooterActions.tsx
    - client/src/features/resumes/components/build-resume/steps/SelectContentStep.tsx
  modified:
    - client/src/features/resumes/components/ResumeBuilder.tsx
    - client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx
    - client/src/features/resumes/components/__tests__/ResumeBuilder.test.tsx

key-decisions:
  - "Use ResumeBuilder as a thin entry wrapper so `/resumes/build` always lands in BuildResumeWorkflow"
  - "Track completion in-memory and permit rail jumps only for current/completed stages to enforce linear progression"

patterns-established:
  - "Progress rail counters are derived from draft state (combined bullet IDs + work-history job count)"
  - "Select Content keeps work-history bullet selection independent from global bullet selection"

requirements-completed: [BRUX-01, BRUX-02, BRUX-03, BRUX-07, BRUX-08]

# Metrics
duration: 4m
completed: 2026-03-03
---

# Phase 01 Plan 02: Guided Workflow Shell and Select Content Summary

**A staged `/resumes/build` workflow now ships with guarded progression, sticky stage visibility, and selector-independence protections for content selection.**

## Performance

- **Duration:** 4m
- **Started:** 2026-03-03T15:39:48Z
- **Completed:** 2026-03-03T15:43:42Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments
- Replaced direct legacy builder surface with a dedicated `BuildResumeWorkflow` entrypoint through `ResumeBuilder`.
- Added a responsive shell with progress rail, canonical stage labels (`Select Content`, `Organize Sections`, `Review & Export`), and guarded linear navigation.
- Implemented Select Content integrations so new drafts preselect linked Work History bullets and keep global bullet selection independent.
- Added regression tests for navigation gating, route-entry composition, and selector-independence/count behavior.

## Task Commits

Each task was committed atomically:

1. **Task 1: Build workflow orchestrator, wire it into ResumeBuilder, and guard stage navigation**
   - `cde6f399` (test) RED: failing workflow shell + route wiring expectations
   - `a06a1051` (feat) GREEN: workflow shell, progress rail, footer actions, ResumeBuilder wiring
2. **Task 2: Implement Select Content stage with independent selector behavior and progress metrics**
   - `5c09d0b2` (test) RED: failing selector-independence + preselection regression case
   - `9898b190` (feat) GREEN: default work-history preselection, combined counters, independence behavior

_Note: TDD tasks include RED and GREEN commits._

## Files Created/Modified
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` - Stage orchestration, draft integration, guarded navigation, progress metrics.
- `client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx` - Sticky stage rail with current/completed/upcoming status and key counters.
- `client/src/features/resumes/components/build-resume/StepFooterActions.tsx` - Responsive Next/Back action bar for staged flow.
- `client/src/features/resumes/components/build-resume/steps/SelectContentStep.tsx` - Job selector plus Bullet/Work History selector composition and stage summary.
- `client/src/features/resumes/components/ResumeBuilder.tsx` - Thin `/resumes/build` entry wrapper to the staged workflow.
- `client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx` - Navigation and selector-independence regression coverage.
- `client/src/features/resumes/components/__tests__/ResumeBuilder.test.tsx` - Entrypoint wiring coverage.

## Decisions Made
- Moved `/resumes/build` composition responsibility into `BuildResumeWorkflow` so routing and staged UX are decoupled from legacy monolithic UI concerns.
- Kept downstream stages as placeholders in this plan while delivering complete Select Content behavior and preserving linear navigation rules.

## Deviations from Plan

None - plan executed exactly as written.

**Total deviations:** 0 auto-fixed
**Impact on plan:** None.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

The staged shell and Select Content behavior are in place with regression coverage.
Phase 01-03 can focus on expanding Organize Sections/Review behavior on top of this scaffold.

---
*Phase: 01-reimagine-build-resume-page-ux-ui-to-make-the-workflow-intuitive*
*Completed: 2026-03-03*

## Self-Check: PASSED

- FOUND: `.planning/phases/01-reimagine-build-resume-page-ux-ui-to-make-the-workflow-intuitive/01-02-SUMMARY.md`
- FOUND commit: `cde6f399`
- FOUND commit: `a06a1051`
- FOUND commit: `5c09d0b2`
- FOUND commit: `9898b190`
