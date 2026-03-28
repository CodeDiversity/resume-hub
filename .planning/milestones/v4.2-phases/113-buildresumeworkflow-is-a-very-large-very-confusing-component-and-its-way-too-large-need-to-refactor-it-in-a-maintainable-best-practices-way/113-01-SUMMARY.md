---
phase: "113-buildresumeworkflow-is-a-very-large-very-confusing-component-and-its-way-too-large-need-to-refactor-it-in-a-maintainable-best-practices-way"
plan: "01"
subsystem: ui
tags: [react, typescript, refactoring]

# Dependency graph
requires: []
provides:
  - "workflowUtils.ts with 17 pure utility functions extracted from BuildResumeWorkflow"
  - "BuildResumeWorkflow now imports from workflowUtils module boundary established"
affects:
  - "Phase 113 plans 02-04 will use workflowUtils functions"

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Pure function extraction from React component to utility module"
    - "Separation of stateless logic from component state management"

key-files:
  created:
    - "client/src/features/resumes/utils/workflowUtils.ts - All 17 extracted pure functions"
  modified:
    - "client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx - Now imports from workflowUtils"

key-decisions:
  - "Imported only directly-used functions (toInitialDraft, merge*) from workflowUtils to satisfy ESLint unused-vars rule which doesn't track transitive dependencies through called functions"

patterns-established:
  - "Pure utility functions can be extracted from React components without React dependencies"

requirements-completed: []

# Metrics
duration: 14min
completed: 2026-03-20
---

# Phase 113 Plan 01 Summary

**workflowUtils.ts created with 17 pure functions extracted from BuildResumeWorkflow, component now imports merge functions and toInitialDraft**

## Performance

- **Duration:** 14 min
- **Started:** 2026-03-20T13:51:16Z
- **Completed:** 2026-03-20T14:04:38Z
- **Tasks:** 2
- **Files modified:** 2 (1 created, 1 modified)

## Accomplishments

- Created workflowUtils.ts with 17 pure utility functions extracted from BuildResumeWorkflow
- Updated BuildResumeWorkflow.tsx to import from workflowUtils, removing 237 lines of inline code
- STAGES array and BuildResumeWorkflowProps interface remain unchanged in component
- All TypeScript compilation passes

## Task Commits

Each task was committed atomically:

1. **Task 1: Create workflowUtils.ts with all pure functions** - `ceb153e2` (feat)
2. **Task 2: Update BuildResumeWorkflow imports from workflowUtils** - `fd168220` (feat)

**Plan metadata:** `fd168220` (docs: complete plan)

## Files Created/Modified

- `client/src/features/resumes/utils/workflowUtils.ts` - New file containing all 17 extracted pure functions: DEFAULT_TEMPLATE_CONFIG, ALLOWED_TEMPLATE_IDS, ALLOWED_FONT_FAMILIES, isValidHexColor, isValidTemplateId, isValidFontFamily, normalizeTemplateConfig, DEFAULT_SECTIONS, isWorkHistorySection, toInitialSections, toInitialWorkHistoryBulletIds, toInitialSkillIds, toInitialProjectIds, mergeWorkHistoryBulletsIntoSections, mergeSkillsIntoSections, mergeProjectsIntoSections, toInitialDraft
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` - Removed extracted functions, added imports from workflowUtils, removed duplicate interface, removed unused type imports

## Decisions Made

- Imported only directly-used functions (toInitialDraft, mergeWorkHistoryBulletsIntoSections, mergeSkillsIntoSections, mergeProjectsIntoSections) from workflowUtils. ESLint unused-vars doesn't track transitive dependencies through called functions - these 4 are the only ones directly referenced in the component. The other 13 functions are used internally by the exported functions in workflowUtils.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed implicit return arrow function parsing error**
- **Found during:** Task 1 (workflowUtils.ts creation)
- **Issue:** ESLint parser error "Parsing error: '{' or ';' expected" on line 148 for functions using `=> expr` implicit return syntax spanning multiple lines
- **Fix:** Converted all implicit return arrow functions to explicit return with block body `return sections.map(...)`
- **Files modified:** client/src/features/resumes/utils/workflowUtils.ts
- **Verification:** ESLint parsing error resolved
- **Committed in:** ceb153e2 (Task 1 commit)

**2. [Rule 1 - Bug] Fixed duplicate BuildResumeWorkflowProps interface**
- **Found during:** Task 2 (BuildResumeWorkflow import update)
- **Issue:** Edit left a duplicate interface definition in the file
- **Fix:** Removed the duplicate interface definition
- **Files modified:** client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
- **Verification:** No duplicate interface warnings
- **Committed in:** fd168220 (Task 2 commit)

**3. [Rule 2 - Missing Critical] Removed unused type imports**
- **Found during:** Task 2 (ESLint verification)
- **Issue:** ESLint flagged unused type imports (ResumeBuilderDraft, ResumeBuilderStyling, ResumeSectionNode, TemplateId, FontFamily) that were only used by extracted functions
- **Fix:** Removed unused type imports, keeping only ResumeBuilderStageId (used by STAGES)
- **Files modified:** client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
- **Verification:** ESLint unused-vars errors resolved for types
- **Committed in:** fd168220 (Task 2 commit)

**4. [Rule 3 - Blocking] Adjusted import to satisfy ESLint unused-vars**
- **Found during:** Task 2 (ESLint verification)
- **Issue:** ESLint flagged 13 of 17 imported functions as unused (only merge* and toInitialDraft are directly called)
- **Fix:** Kept only the 4 directly-used functions in the import statement
- **Files modified:** client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
- **Verification:** ESLint passes for BuildResumeWorkflow.tsx
- **Committed in:** fd168220 (Task 2 commit)

---

**Total deviations:** 4 auto-fixed (1 parsing bug, 1 duplicate interface, 2 lint-related)
**Impact on plan:** All auto-fixes necessary for correctness and lint compliance. No scope creep - purely mechanical adjustments.

## Issues Encountered

- ESLint unused-vars doesn't track transitive dependencies - functions like normalizeTemplateConfig are used by toInitialDraft (which IS used), but ESLint flags them as unused. Resolved by importing only directly-used functions.
- The workflowUtils.ts file was created with implicit return arrow function syntax which ESLint couldn't parse correctly. Resolved by converting to explicit return statements.

## Next Phase Readiness

- workflowUtils.ts established as foundation for Phase 113 refactoring
- Future plans (02-04) can import from workflowUtils
- BuildResumeWorkflow.tsx reduced from ~1140 lines to ~903 lines
- No blocking issues for continuation

---
*Phase: 113-01*
*Completed: 2026-03-20*
