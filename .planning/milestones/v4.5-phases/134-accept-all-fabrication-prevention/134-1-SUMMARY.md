---
phase: 134-accept-all-fabrication-prevention
plan: 1
subsystem: ui
tags: [react, typescript, cover-letters, mui]

# Dependency graph
requires:
  - phase: 133
    provides: Per-block review UI with confidence indicators
provides:
  - Diff visibility per block (expandable before/after)
  - Fabrication warnings summary panel
  - Accept All gated on low-confidence blocks
  - Fabricated facts per block tracking
affects:
  - phase: 135 (error handling builds on this)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Fabricated facts detection via LLM self-assessment
    - Per-block confidence gating for Accept All action

key-files:
  created:
    - client/src/features/coverLetters/components/FabricationSummaryPanel.tsx
  modified:
    - server/src/cover-letter-ai/cover-letter-ai.prompt.ts
    - server/src/cover-letter-ai/cover-letter-ai.service.ts
    - server/src/cover-letter-ai/dto/regenerate-block.dto.ts
    - server/src/ai/ollama-resume-writer.service.ts
    - client/src/features/coverLetters/coverLetterAi.ts
    - client/src/features/coverLetters/types/coverLetter.d.ts
    - client/src/features/coverLetters/components/BlockHighlightWrapper.tsx
    - client/src/features/coverLetters/components/CoverLetterContentFields.tsx
    - client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx

key-decisions:
  - "Fabrication warnings use inline error chips per block, not wavy underlines (inline wavy underlines deferred)"
  - "Accept All button disabled when any block confidence is 'low'"
  - "RegenerateBlockParams includes 'body' block despite body being string[] (regeneration returns string[])"

patterns-established:
  - "FabricatedFactsByBlock: Record<BlockName, string[]> pattern for tracking per-block fabrications"
  - "OriginalContentPerBlock: Record<BlockName, string> for diff display before AI generation"

requirements-completed: [APLT-09, APLT-10, APLT-11, APLT-12, APLT-13]

# Metrics
duration: 25min
completed: 2026-03-24
---

# Phase 134: Accept All + Fabrication Prevention Summary

**Diff visibility per block with fabrication warnings and Accept All confidence gating**

## Performance

- **Duration:** 25 min
- **Started:** 2026-03-24T20:00:00Z
- **Completed:** 2026-03-24T20:25:00Z
- **Tasks:** 2
- **Files modified:** 10

## Accomplishments

- Implemented fabrication detection in LLM prompts and response parsing
- Added FabricationSummaryPanel showing collapsible list of fabricated facts per block
- BlockHighlightWrapper now shows diff toggle ("See changes"/"Hide changes") and fabrication error chips
- CoverLetterReviewBanner Accept All button disabled when any block confidence is 'low'
- Per-block fabricatedFacts tracking wired through all components

## Task Commits

Each task was committed atomically:

1. **fix(134): repair fabrication detection implementation and resolve type errors** - `95e2bb5c` (fix)
   - RegenerateBlockParams type missing 'body' in blockName union
   - Callback prop types in CoverLetterContentFields used string instead of specific union
   - Prompt file had corrupted characters causing TypeScript parse errors

2. **feat(134): add Accept All gating and fabrication prevention UI** - `6cc08bb5` (feat)
   - BlockHighlightWrapper: Add diff toggle + inline fabrication chips
   - CoverLetterReviewBanner: Accept All disabled when any block is low-confidence
   - CoverLetterStep: Wire fabricatedFactsByBlock and originalContentPerBlock state
   - FabricationSummaryPanel: New component showing fabrication warnings summary
   - RegenerateBlockResponse: Add fabricatedFacts field
   - cover-letter-ai.service: Extract fabricatedFacts from LLM response

**Plan metadata:** `95e2bb5c` (fix: complete plan)

## Files Created/Modified

- `server/src/cover-letter-ai/cover-letter-ai.prompt.ts` - Added fabrication facts fields to LLM prompts
- `server/src/cover-letter-ai/cover-letter-ai.service.ts` - Parse fabricatedFacts from LLM response
- `server/src/cover-letter-ai/dto/regenerate-block.dto.ts` - Add fabricatedFacts to response type
- `server/src/ai/ollama-resume-writer.service.ts` - No-op (imported in service)
- `client/src/features/coverLetters/coverLetterAi.ts` - Update RegenerateBlockParams type with 'body'
- `client/src/features/coverLetters/types/coverLetter.d.ts` - RegenerateBlockResponse includes fabricatedFacts
- `client/src/features/coverLetters/components/FabricationSummaryPanel.tsx` - NEW: Collapsible fabrication warnings
- `client/src/features/coverLetters/components/BlockHighlightWrapper.tsx` - Added diff toggle and fabrication chips
- `client/src/features/coverLetters/components/CoverLetterContentFields.tsx` - Wire new props to BlockHighlightWrapper
- `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` - State management and wiring

## Decisions Made

- Used em dash (—) but had to replace with regular dash (-) due to encoding issues in TypeScript parser
- Body regeneration is supported despite body being string[] - server handles it via content: string | string[]
- Accept All low-confidence gate uses hasLowConfidenceBlock check before disabling button

## Deviations from Plan

**1. [Rule 3 - Blocking] Fixed corrupted em dash character in prompt file**
- **Found during:** Server build verification
- **Issue:** Template literal contained em dash character that caused TypeScript to report spurious errors
- **Fix:** Replaced em dash with regular dash (-) in the fabrication explanation text
- **Files modified:** server/src/cover-letter-ai/cover-letter-ai.prompt.ts
- **Commit:** 95e2bb5c (part of Task 1)

**2. [Rule 3 - Blocking] RegenerateBlockParams missing 'body' block**
- **Issue:** Type defined blockName as 'salutation' | 'opening' | 'closing' | 'signature' but handler passed 'body'
- **Fix:** Added 'body' to the union type
- **Commit:** 95e2bb5c (part of Task 1)

**3. [Rule 3 - Blocking] CoverLetterContentFields callback types too narrow**
- **Issue:** Prop types used `string` but handlers used specific union type causing TypeScript incompatibility
- **Fix:** Updated callback prop types to use same specific union type
- **Commit:** 95e2bb5c (part of Task 1)

---

**Total deviations:** 3 auto-fixed (all blocking)
**Impact on plan:** All blockers were necessary for build to pass. No scope creep.

## Issues Encountered

- TypeScript template literal parsing confused by multi-byte UTF-8 characters (em dash) - resolved by using ASCII dash
- Pre-existing type errors in test files not related to this plan (excluded from scope)

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 135 (error handling hardening) can proceed
- Fabrication detection integrated into draft generation and block regeneration flows
- Accept All confidence gating active for all cover letter auto-pilot generations

---
*Phase: 134-accept-all-fabrication-prevention*
*Completed: 2026-03-24*
