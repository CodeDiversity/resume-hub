---
phase: 53-canonical-analysis-contract-orchestration
plan: 01
subsystem: api
tags: [zod, shared-contract, parser, rtk-query]
requires:
  - phase: 53-canonical-analysis-contract-orchestration
    provides: canonical phase context and explainability contract targets
provides:
  - Canonical saved-job analysis schema in `shared/src/analysis.schema.ts`
  - Shared analysis contract exports for client and server consumers
  - Server parser type surface sourced from shared analysis types
  - Client jobs API and parser compatibility mapper aligned to shared contract ownership
affects: [phase-53-plan-02, phase-53-plan-03, analysis-contracts, parser-client]
tech-stack:
  added: []
  patterns: [shared-zod-contracts, edge-local-compatibility-mapping]
key-files:
  created:
    - shared/src/analysis.schema.ts
  modified:
    - shared/src/index.ts
    - server/src/parser/types.ts
    - client/src/features/jobs/jobsApi.ts
    - client/src/services/parser.ts
key-decisions:
  - "Canonical saved-job analysis payload is defined once in shared zod schema and consumed via imports."
  - "Legacy parser compatibility fields remain edge-local in client parser service and derive from canonical payload fields."
patterns-established:
  - "Shared contracts own saved-job analysis semantics; tier-local files only adapt."
requirements-completed: [ANLY-02, RELY-02]
duration: 3 min
completed: 2026-03-06
---

# Phase 53 Plan 01: Canonical Analysis Contract & Orchestration Summary

**Single-source saved-job analysis contract with explainable fields is now shared across server and client consumers.**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-06T12:38:42-05:00
- **Completed:** 2026-03-06T17:42:13Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments
- Added `shared/src/analysis.schema.ts` with strict canonical analysis schema and inferred contract types.
- Exported the analysis contract through `shared/src/index.ts` for shared package consumption.
- Replaced duplicated analysis type declarations in server parser types and client jobs API with shared imports.
- Kept parser legacy compatibility aliases in `client/src/services/parser.ts`, derived from canonical contract fields.

## Task Commits

Each task was committed atomically:

1. **Task 1: Author the canonical analysis schema in shared code** - `2bfa5b39` (feat)
2. **Task 2: Replace duplicated analysis type definitions with shared imports** - `c038362e` (refactor)
3. **Task 2 follow-up fix: Runtime-safe shared typing in jobs API** - `8729a246` (fix)

## Files Created/Modified
- `shared/src/analysis.schema.ts` - canonical saved-job analysis zod schema and inferred types.
- `shared/src/index.ts` - exports shared analysis contract.
- `server/src/parser/types.ts` - re-exports analysis contract types and enums from shared schema.
- `client/src/features/jobs/jobsApi.ts` - imports and re-exports analysis contract types from shared schema.
- `client/src/services/parser.ts` - keeps compatibility-only aliases at edge while deriving canonical fields from shared contract.

## Decisions Made
- Canonical saved-job analysis type ownership now lives in `shared/` only.
- Client parser compatibility shape remains migration-only and does not define canonical semantics.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Restored server parser type exports required by existing imports**
- **Found during:** Task 2
- **Issue:** Server build failed after refactor due missing `BreakdownItem` export and conflicting local/shared `Provenance` declarations.
- **Fix:** Added shared `BreakdownItem` re-export and removed duplicated local `Provenance` interface in `server/src/parser/types.ts`.
- **Files modified:** `server/src/parser/types.ts`
- **Verification:** `npm run build --prefix server` succeeded after patch.
- **Committed in:** `c038362e` (part of Task 2 commit)

**2. [Rule 1 - Bug] Removed runtime shared value import that broke client test bundling**
- **Found during:** Task 2 verification (`npm run test:ci`)
- **Issue:** Vite test runtime could not resolve `@shared/analysis.schema` as a value import from `jobsApi.ts`.
- **Fix:** Switched `jobsApi.ts` to type-only shared imports and kept client runtime enum constants local while maintaining shared type alignment.
- **Files modified:** `client/src/features/jobs/jobsApi.ts`
- **Verification:** `npm run test:ci` succeeded end-to-end (client + server).
- **Committed in:** `8729a246`

---

**Total deviations:** 2 auto-fixed (2 bugs)
**Impact on plan:** Required to keep server analysis consumers compiling against the new shared contract surface.

## Issues Encountered
- `npm run build --prefix client` fails on pre-existing, unrelated type/test issues outside the plan-touched files (resume/bullet/auth test typing and test tsconfig wildcard errors).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Canonical analysis schema and shared imports are in place for subsequent orchestration convergence tasks.
- Phase can proceed, but full client build remains blocked by unrelated pre-existing type/test failures.

## Self-Check: PASSED

---
*Phase: 53-canonical-analysis-contract-orchestration*
*Completed: 2026-03-06*
