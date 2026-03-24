---
phase: 135-error-handling-hardening
plan: "01"
subsystem: api
tags: [ollama, nestjs, error-handling, cover-letter-ai]

# Dependency graph
requires:
  - phase: 134-accept-all-fabrication-prevention
    provides: Auto-pilot API endpoints (generateDraft, regenerateBlock, extractKeywords) that currently return fallbacks
provides:
  - Server-side error throwing in generateDraft, regenerateBlock, extractKeywords instead of silent fallbacks
  - RegenerateBlockResponse type with optional error field for future extensibility
affects:
  - Phase 135-02 (error alert UI with Retry button, Accept All error gating)

# Tech tracking
tech-stack:
  added: []
  patterns: [throw-instead-of-fallback, nestjs-exception-propagation]

key-files:
  created: []
  modified:
    - server/src/cover-letter-ai/cover-letter-ai.service.ts
    - client/src/features/coverLetters/types/coverLetter.d.ts

key-decisions:
  - "D-01/D-02/D-03 resolution: generateDraft, regenerateBlock, extractKeywords throw instead of fallback. RegenerateBlockResponse.error field added for future extensibility but currently errors propagate via HTTP exceptions."
  - "Errors propagate via NestJS exception filter, caught by client-side throw on non-ok response in coverLetterAi.ts"

patterns-established:
  - "Throw-instead-of-fallback: Ollama failures in cover-letter-ai service methods now throw, letting NestJS exception filter handle propagation"

requirements-completed: [APLT-14]

# Metrics
duration: 1min
completed: 2026-03-24
---

# Phase 135: Error Handling Hardening Summary

**Server-side Ollama errors in generateDraft, regenerateBlock, and extractKeywords now throw instead of returning silent fallbacks — errors propagate via NestJS exception filter to client**

## Performance

- **Duration:** ~1 min
- **Started:** 2026-03-24T17:06:54Z
- **Completed:** 2026-03-24T17:07:49Z
- **Tasks:** 4
- **Files modified:** 2

## Accomplishments
- All three Ollama-calling methods (generateDraft, regenerateBlock, extractKeywords) now throw instead of returning fallback content
- RegenerateBlockResponse type has optional error field for future extensibility
- Error propagation path: NestJS exception filter -> HTTP error -> client throw -> isAutoPilotError state

## Task Commits

Each task was committed atomically:

1. **Task 1: Add optional error field to RegenerateBlockResponse type** - `fa5956e5` (feat)
2. **Task 2: generateDraft catch block throws instead of fallback** - `76f67bde` (feat)
3. **Task 3: regenerateBlock catch block throws instead of returning current content** - `4c63b4ee` (feat)
4. **Task 4: extractKeywords catch block throws instead of returning empty arrays** - `ab06b763` (feat)

## Files Created/Modified

- `server/src/cover-letter-ai/cover-letter-ai.service.ts` - 3 catch blocks changed from return-fallback to throw
- `client/src/features/coverLetters/types/coverLetter.d.ts` - Added `error?: string | null` to RegenerateBlockResponse

## Decisions Made

- **D-01/D-02/D-03 resolution**: All three methods throw on Ollama failure. RegenerateBlockResponse.error field is present for future extensibility but currently errors propagate via HTTP exceptions (not inline in the response object).
- Errors from NestJS service methods propagate through the NestJS exception filter to the client as HTTP errors. Client-side coverLetterAi.ts already has `throw on non-ok response` logic that captures these.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## Next Phase Readiness

- Phase 135-02 (error alert UI) can now rely on server throwing errors that propagate via HTTP exception
- Client already has throw-on-non-ok-response in coverLetterAi.ts for generateDraft, regenerateBlock, extractKeywords calls
- No additional server-side changes needed for error propagation

---
*Phase: 135-error-handling-hardening-01*
*Completed: 2026-03-24*
