---
phase: 53-canonical-analysis-contract-orchestration
plan: 02
subsystem: api
tags: [nestjs, prisma, analysis, parser, orchestration]
requires:
  - phase: 53-canonical-analysis-contract-orchestration
    provides: canonical shared analysis contract types from Plan 53-01
provides:
  - Canonical saved-job analysis orchestrator as a dedicated provider
  - Parser engine extracted into a lower-level module for pure scoring
  - Jobs and parser routes wired to one shared saved-job analysis owner
affects: [phase-53-03, parser-controller, jobs-analysis]
tech-stack:
  added: []
  patterns: [orchestrator-over-engine layering, one-way Nest module dependency graph]
key-files:
  created:
    - server/src/analysis/analysis.module.ts
    - server/src/analysis/job-analysis-orchestrator.service.ts
    - server/src/parser/parser-engine.module.ts
    - server/src/parser/parser-engine.service.ts
  modified:
    - server/src/jobs/jobs.module.ts
    - server/src/jobs/jobs.service.ts
    - server/src/jobs/__tests__/jobs.service.spec.ts
    - server/src/parser/parser.module.ts
    - server/src/parser/parser.service.ts
    - server/src/parser/parser.controller.ts
    - server/src/parser/parser.controller.spec.ts
    - server/src/parser/parser.service.spec.ts
    - server/src/parser/__tests__/parser.service.spec.ts
key-decisions:
  - "Extracted ParserEngineService as the pure analysis engine and kept persistence orchestration out of parser internals."
  - "Made JobAnalysisOrchestratorService the single owner of saved-job analysis loading and assembly."
  - "Moved parser-route saved-job delegation to the orchestrator at controller boundary to avoid ParserService orchestration ownership."
patterns-established:
  - "Canonical saved-job analysis path: controller/service -> JobAnalysisOrchestratorService -> ParserEngineService."
  - "ParserService remains a compatibility facade for pure engine delegates and bullet keyword extraction only."
requirements-completed: [ANLY-02, RELY-02]
duration: 5min
completed: 2026-03-06
---

# Phase 53 Plan 02: Canonical Orchestration Summary

**Saved-job analysis now runs through one orchestrator provider backed by a lower-level parser engine, with jobs and parser entrypoints aligned to the same non-cyclic ownership path.**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-06T17:46:39Z
- **Completed:** 2026-03-06T17:51:29Z
- **Tasks:** 2
- **Files modified:** 13

## Accomplishments
- Added `JobAnalysisOrchestratorService` and `AnalysisModule` to centralize saved-job reads and analysis orchestration.
- Extracted `ParserEngineService` into `ParserEngineModule` so pure scoring logic is consumed without parser/jobs module cycles.
- Rewired `JobsService.analyzeJob` and parser controller delegation to the shared orchestrator, with tests updated to validate canonical delegation behavior.

## Task Commits

Each task was committed atomically:

1. **Task 1: Extract a lower-level parser engine and build the canonical analysis module on top of it** - `3a39925a` (feat)
2. **Task 2: Rewire the canonical jobs service and downgrade parser-service ownership** - `36194f89` (feat)

## Files Created/Modified
- `server/src/analysis/job-analysis-orchestrator.service.ts` - Canonical saved-job orchestration provider.
- `server/src/analysis/analysis.module.ts` - Exports orchestrator from a one-way module graph.
- `server/src/parser/parser-engine.service.ts` - Pure scoring engine extracted from parser service ownership.
- `server/src/parser/parser-engine.module.ts` - Exports parser engine for reuse.
- `server/src/jobs/jobs.service.ts` - Canonical jobs analysis now delegates to orchestrator.
- `server/src/parser/parser.service.ts` - Downgraded to compatibility facade; no saved-job orchestration logic.
- `server/src/parser/parser.controller.ts` - Parser route delegates directly to orchestrator.
- `server/src/jobs/__tests__/jobs.service.spec.ts` - Verifies jobs analysis delegation to orchestrator.

## Decisions Made
- Parser engine extraction was implemented as a dedicated injectable service/module to ensure analysis orchestration depends only on lower-level scoring.
- Saved-job orchestration ownership was removed from `ParserService` and retained only in orchestrator/provider code.
- Parser route migration seam now delegates at the controller boundary, keeping parser service out of persistence orchestration paths.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Updated parser service tests for new dependency graph**
- **Found during:** Task 2
- **Issue:** `ParserService` constructor changed to require `ParserEngineService`, causing parser service unit test modules to be under-provisioned.
- **Fix:** Added `ParserEngineService` provider in parser service test suites.
- **Files modified:** `server/src/parser/parser.service.spec.ts`, `server/src/parser/__tests__/parser.service.spec.ts`
- **Verification:** `npm run test:ci` passed all server parser suites.
- **Committed in:** `36194f89`

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Required for correctness after dependency extraction; no scope creep.

## Issues Encountered
- Task verification initially failed due a mock defaulting to `undefined` instead of `null` in jobs analysis tests after ownership rewiring; fixed by explicit mock return setup.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Module and service ownership are now converged for canonical saved-job analysis orchestration.
- Phase 53-03 can inject/use orchestrator at controller boundaries without introducing parser/jobs module cycles.

---
*Phase: 53-canonical-analysis-contract-orchestration*
*Completed: 2026-03-06*

## Self-Check: PASSED

- 
- FOUND: .planning/phases/53-canonical-analysis-contract-orchestration/53-02-SUMMARY.md
- FOUND: 3a39925a
- FOUND: 36194f89
