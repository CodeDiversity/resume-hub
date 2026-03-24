# Phase 133 Plan 1 Summary: Per-Block Review UI

**Plan:** 133-01
**Phase:** 133 (per-block-review-ui)
**Status:** COMPLETED
**Completed:** 2026-03-24
**Duration:** ~8 minutes

---

## One-Liner

Per-block confidence indicators with Accept/Reject/Regenerate controls per block, and individual block regeneration API.

---

## Requirements Addressed

| ID | Requirement | Status |
|----|-------------|--------|
| APLT-05 | Per-block review UI shows generated content before committing to editor | Done |
| APLT-06 | Block-level confidence indicator is displayed for each generated block | Done |
| APLT-07 | User can regenerate individual blocks without regenerating the full letter | Done |

---

## Commits

| # | Hash | Message | Files |
|---|------|---------|-------|
| 1 | ded31db1 | feat(133): centralize confidence tokens in theme/tokens.ts | 3 files, +110/-32 |
| 2 | 55e07f11 | feat(133): add per-block confidence to generateDraft API | 2 files, +79/-13 |
| 3 | 6a6dece8 | feat(133): add regenerateBlock server endpoint | 4 files, +167/-1 |
| 4 | 6c362389 | feat(133): add regenerateBlock client function and update types | 2 files, +40/-1 |
| 5 | 74b8269d | feat(133): update CoverLetterContentFields with per-block confidence and callbacks | 1 file, +52/-5 |
| 6 | 34e0b327 | feat(133): wire per-block state and handlers in CoverLetterStep | 1 file, +78/-2 |

**Total commits:** 6

---

## Key Files Created

| File | Purpose |
|------|---------|
| `client/src/features/coverLetters/theme/tokens.ts` | Centralized CONFIDENCE_COLORS, CONFIDENCE_LABELS, CONFIDENCE_CHIP_COLORS |
| `server/src/cover-letter-ai/dto/regenerate-block.dto.ts` | RegenerateBlockDto for single block regeneration |

## Key Files Modified

| File | Changes |
|------|---------|
| `client/src/features/coverLetters/components/BlockHighlightWrapper.tsx` | Added reviewMode, onAccept, onReject, onRegenerate, isRegenerating props; inline Accept/Reject/Chip controls |
| `client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx` | Import from tokens instead of local definitions |
| `client/src/features/coverLetters/components/CoverLetterContentFields.tsx` | Added perBlockConfidence, reviewMode, onAcceptBlock, onRejectBlock, onRegenerateBlock, isRegeneratingBlock, generatedDraft props |
| `client/src/features/coverLetters/coverLetterAi.ts` | Added regenerateBlock function, updated GenerateDraftResponse with blockConfidence |
| `client/src/features/coverLetters/types/coverLetter.d.ts` | Added BlockName type, RegenerateBlockResponse interface |
| `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` | Added perBlockConfidence state, handleAcceptBlock, handleRejectBlock, handleRegenerateBlock |
| `server/src/cover-letter-ai/cover-letter-ai.service.ts` | Added blockConfidence to DraftResponse, extractBlockConfidence, estimateConfidenceFromBlocks, regenerateBlock, parseSingleBlockResponse |
| `server/src/cover-letter-ai/cover-letter-ai.prompt.ts` | Updated buildDraftPrompt to ask for per-block confidence, added buildSingleBlockPrompt |
| `server/src/cover-letter-ai/cover-letter-ai.controller.ts` | Added POST /coverLetters/ai/regenerate-block endpoint |

---

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| Body uses single confidence for all paragraphs | Per research: "One confidence for the entire body array for Phase 133" |
| LLM self-assessment with fallback heuristics | LLM is better positioned to assess its own output quality per block |
| Pass other blocks as context for tone consistency | Avoids regenerated block sounding different from rest of letter |
| Accept/Reject as Buttons, Regenerate as IconButton | Per UI-SPEC specification |
| Overall confidence = lowest block confidence if any low, else average of highs/mediums | Conservative approach: any low block brings overall down |

---

## Deviations from Plan

**None** - plan executed exactly as written.

---

## Test Results

| Suite | Result |
|-------|--------|
| Client: coverLetterAi.test.ts | 4 tests passed |
| Server: cover-letter-ai.dto.spec.ts | 7 tests passed |

---

## Self-Check

- [x] All 6 tasks committed individually
- [x] tokens.ts created with CONFIDENCE_COLORS, CONFIDENCE_LABELS, CONFIDENCE_CHIP_COLORS exports
- [x] BlockHighlightWrapper imports from tokens file (no local CONFIDENCE_COLORS)
- [x] CoverLetterReviewBanner imports from tokens file
- [x] DraftResponse includes blockConfidence: Record<BlockName, 'high'|'medium'|'low'>
- [x] buildDraftPrompt asks for per-block confidence in response format
- [x] RegenerateBlockDto created with blockName, jobTitle, company, jobDescription, templateBlocks, resumeBullets, otherBlocksContext
- [x] POST /coverLetters/ai/regenerate-block endpoint exists
- [x] buildSingleBlockPrompt function exists in cover-letter-ai.prompt.ts
- [x] regenerateBlock client function calls POST /coverLetters/ai/regenerate-block
- [x] BlockHighlightWrapper has reviewMode, onAccept, onReject, onRegenerate, isRegenerating props
- [x] CoverLetterContentFields passes perBlockConfidence and all callback props to BlockHighlightWrapper
- [x] CoverLetterStep has perBlockConfidence state, handleAcceptBlock, handleRejectBlock, handleRegenerateBlock

**Self-Check: PASSED**
