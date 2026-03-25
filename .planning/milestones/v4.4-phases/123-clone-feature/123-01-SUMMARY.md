---
phase: "123"
plan: "01"
subsystem: ui
tags: [react, rtkitk-query, nestjs, prisma, mui]

# Dependency graph
requires:
  - phase: "120"
    provides: "CoverLetterTemplate model, CRUD service, controller, RTK Query API base"
  - phase: "121"
    provides: "TemplateTable and TemplateFormDialog UI components"
provides:
  - "clone() method on CoverLetterTemplatesService with (Copy) suffix"
  - "POST /:id/clone endpoint on CoverLetterTemplatesController"
  - "cloneCoverLetterTemplate RTK Query mutation with invalidatesTags"
  - "Clone IconButton in TemplateTable Actions column (between Edit and Delete)"
  - "isCloning prop handling in TemplateFormDialog for create vs update flow"
affects: [phase-124, phase-125, phase-126]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Clone pattern: backend creates copy, frontend opens pre-filled create dialog"
    - "isCloning state distinguishes edit vs clone mode in forms"

key-files:
  created: []
  modified:
    - "server/src/cover-letter-templates/cover-letter-templates.service.ts"
    - "server/src/cover-letter-templates/cover-letter-templates.controller.ts"
    - "server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts"
    - "client/src/features/coverLetters/coverLetterTemplatesApi.ts"
    - "client/src/features/coverLetters/components/TemplateTable.tsx"
    - "client/src/features/coverLetters/components/CoverLetterTemplateListPage.tsx"
    - "client/src/features/coverLetters/components/TemplateFormDialog.tsx"
    - "client/src/features/coverLetters/components/__tests__/TemplateTable.test.tsx"
    - "client/src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx"

key-decisions:
  - "Clone creates new template via API call, then opens pre-filled create dialog (not edit dialog)"
  - "isCloning flag changes dialog title to 'Create Template' and button to 'Create'"
  - "(Copy) suffix added by backend service, not frontend"

patterns-established:
  - "Pattern: Clone button in actions column uses ContentCopy icon with title='Duplicate'"
  - "Pattern: Clone flow = API create -> state set -> dialog opens with isCloning=true"

requirements-completed: [CL-05]

# Metrics
duration: 4min
completed: 2026-03-22
---

# Phase 123 Plan 1: Clone Feature Summary

**Clone button in template list creates (Copy) of template, opens pre-filled create dialog**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-22T15:39:48Z
- **Completed:** 2026-03-22T15:43:46Z
- **Tasks:** 9
- **Files modified:** 9

## Accomplishments

- Added `clone()` method to CoverLetterTemplatesService that duplicates template with (Copy) suffix
- Added `POST /:id/clone` endpoint to CoverLetterTemplatesController
- Added `cloneCoverLetterTemplate` RTK Query mutation with `invalidatesTags`
- Added clone IconButton to TemplateTable Actions column between Edit and Delete
- Wired `handleCloneClick` in CoverLetterTemplateListPage to call API and open pre-filled dialog
- Added `isCloning` prop to TemplateFormDialog to switch between create and update flows
- Added test scaffolds (it.todo) for clone functionality in all three test files

## Task Commits

Each task was committed atomically:

1. **Task 1: Add clone test cases to TemplateTable.test.tsx** - `45389274` (test)
2. **Task 2: Add clone test cases to TemplateFormDialog.test.tsx** - `0e14562c` (test)
3. **Task 3: Add clone test cases to cover-letter-templates.service.spec.ts** - `57b56b28` (test)
4. **Task 4: Add clone() method to CoverLetterTemplatesService** - `3b91ebd7` (feat)
5. **Task 5: Add POST :id/clone endpoint to CoverLetterTemplatesController** - `e900b275` (feat)
6. **Task 6: Add cloneCoverLetterTemplate mutation to RTK Query API** - `246de339` (feat)
7. **Task 7: Add clone button to TemplateTable Actions column** - `5c23fafb` (feat)
8. **Task 8: Wire up onClone handler in CoverLetterTemplateListPage** - `e7f8cf76` (feat)
9. **Task 9: Add isCloning prop to TemplateFormDialog** - `9fc30d4e` (feat)

## Files Created/Modified

- `server/src/cover-letter-templates/cover-letter-templates.service.ts` - Added clone() method
- `server/src/cover-letter-templates/cover-letter-templates.controller.ts` - Added POST :id/clone endpoint
- `server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts` - Added clone (CL-05) describe block
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` - Added cloneCoverLetterTemplate mutation
- `client/src/features/coverLetters/components/TemplateTable.tsx` - Added ContentCopy button with onClone prop
- `client/src/features/coverLetters/components/CoverLetterTemplateListPage.tsx` - Wired handleCloneClick and state
- `client/src/features/coverLetters/components/TemplateFormDialog.tsx` - Added isCloning prop handling
- `client/src/features/coverLetters/components/__tests__/TemplateTable.test.tsx` - Added clone describe block
- `client/src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx` - Added clone mode describe block

## Decisions Made

- Clone creates new template via API call, then opens pre-filled create dialog (not edit dialog)
- isCloning flag changes dialog title to 'Create Template' and button to 'Create'
- (Copy) suffix added by backend service, not frontend

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## Next Phase Readiness

- Clone feature fully implemented across backend and frontend
- All it.todo test scaffolds in place for Wave 1 verification
- Ready for phase 124 (Personalization Engine)

---
*Phase: 123-clone-feature*
*Completed: 2026-03-22*
