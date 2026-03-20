---
phase: 67-application-detail-integration
plan: 01
subsystem: ui
tags: [react, mui, rtk-query, interview-badge]

# Dependency graph
requires:
  - phase: 66-frontend-api-interview-form
    provides: InterviewModal component, useGetInterviewsByApplicationQuery hook
provides:
  - Interview count badges on ApplicationKanban cards
  - Interview count chips on ApplicationList rows
  - InterviewModal header with job title and company
affects:
  - InterviewModal usage in Kanban and List views

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "RTK Query: useGetInterviewsByApplicationQuery with skip option"
    - "MUI Badge: positioned top-right on ApplicationCard"

key-files:
  created:
    - client/src/features/applications/components/__tests__/ApplicationList.test.tsx
  modified:
    - client/src/features/applications/components/ApplicationKanban.tsx
    - client/src/features/applications/components/ApplicationList.tsx
    - client/src/features/interviews/components/InterviewModal.tsx

key-decisions:
  - "Badge positioned top-right on ApplicationCard using MUI Badge component"
  - "InterviewCountCell shows EventIcon for 0 interviews, Chip with count for > 0"
  - "InterviewModal header: 'Interviews for {title} at {company}' format"

patterns-established:
  - "Interview count badges on Kanban: Badge component with count, click opens modal"
  - "Interview count in List: Chip with '{n} round{s}' format"

requirements-completed: [IND-01]

# Metrics
duration: 8min
completed: 2026-03-09
---

# Phase 67: Application Detail Integration Plan 01 Summary

**Interview count badges on Kanban/List views with application context in modal header**

## Performance

- **Duration:** 8 min
- **Started:** 2026-03-09T17:01:24Z
- **Completed:** 2026-03-09T17:09:34Z
- **Tasks:** 6 (Task 0 + Tasks 1-5)
- **Files modified:** 5

## Accomplishments
- Added circular Badge with interview count to ApplicationKanban cards (INTERVIEW stage)
- Added Chip with "{n} rounds" format to ApplicationList rows (INTERVIEW stage)
- Updated InterviewModal to show "Interviews for {jobTitle} at {company}" in header
- Wired up job title and company props from both Kanban and List views to InterviewModal

## Task Commits

Each task was committed atomically:

1. **Task 0: Create ApplicationList.test.tsx test scaffold** - `752be676` (test)
2. **Task 1: Add interview count badge to ApplicationKanban** - `43fa19ee` (feat)
3. **Task 2: Add interview count indicator to ApplicationList** - `9b30ee71` (feat)
4. **Task 3: Update InterviewModal header** - `9817e20d` (feat)
5. **Task 4: Wire up props in ApplicationKanban** - `5822b873` (feat)
6. **Task 5: Wire up props in ApplicationList** - `3a30b4eb` (feat)

## Files Created/Modified
- `client/src/features/applications/components/__tests__/ApplicationList.test.tsx` - Test scaffold for ApplicationList
- `client/src/features/applications/components/ApplicationKanban.tsx` - Added Badge with interview count
- `client/src/features/applications/components/ApplicationList.tsx` - Added InterviewCountCell component
- `client/src/features/interviews/components/InterviewModal.tsx` - Added applicationJobTitle/applicationCompany props
- `client/src/features/applications/components/__tests__/ApplicationKanban.test.tsx` - Added test for badge

## Decisions Made

- Used MUI Badge component for circular count badge on cards
- Show EventIcon button when 0 interviews (existing behavior), Chip with count when > 0
- Fallback to "Interviews" title if either jobTitle or company is missing

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- IND-01 (interview count indicators) is complete
- ApplicationKanban and ApplicationList now both show interview counts
- InterviewModal displays application context in header
- Ready for any follow-up features or bug fixes

---
*Phase: 67-application-detail-integration*
*Completed: 2026-03-09*
