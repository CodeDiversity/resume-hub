---
phase: 56-recommendation-quality-score-rationale
plan: 01
subsystem: analysis
tags: typescript, zod, parser, scoring, priority

# Dependency graph
requires:
  - phase: 56-00
    provides: test scaffolding for priority scoring and schema extensions
provides:
  - Priority score fields (priorityScore, priorityFactors) added to MissingKeyword and MatchedKeyword schemas
  - computeRecommendationPriority method in ParserEngineService with scoring algorithm
  - Priority scores wired into analyzeJobDescription output
  - Rationale generation for suggestions and enhanced missing keyword rationales
affects:
  - 56-02 (score explainability visuals)
  - 56-03 (gap visuals + priority display)

# Tech stack
tech-stack:
  added: []
  patterns:
    - TDD workflow for schema extensions and scoring algorithm
    - Priority scoring algorithm: gapSeverity + scoreImpact + actionability + frequency

key-files:
  created:
    - server/src/analysis/__tests__/analysis-priority.schema.spec.ts
    - server/src/parser/__tests__/recommendation-priority.spec.ts
  modified:
    - shared/src/analysis.schema.ts
    - server/src/parser/parser-engine.service.ts

key-decisions:
  - "Priority scores attached to both missing and matched keywords for consistency"
  - "Matched keywords have gapSeverity=0 since they're not gaps"
  - "Rationale templates tied to suggestion category for consistent messaging"

patterns-established:
  - "PriorityScoreResult interface for scoring output with factor breakdown"
  - "Score factors: gapSeverity (40/25/0), scoreImpact (30/15), actionability (20/15/5/0), frequency (10/0)"

requirements-completed: [QUAL-01, EVID-03]

# Metrics
duration: 35min
completed: 2026-03-07
---

# Phase 56 Plan 01: Priority Scoring Implementation Summary

**Priority scoring algorithm with gapSeverity, scoreImpact, actionability, frequency factors and rationale generation**

## Performance

- **Duration:** 35 min
- **Started:** 2026-03-07T21:13:08Z
- **Completed:** 2026-03-07T21:47:00Z
- **Tasks:** 4 completed
- **Files modified:** 2

## Accomplishments

- Extended schema with priorityScore and priorityFactors fields for MissingKeyword and MatchedKeyword
- Implemented computeRecommendationPriority method with scoring algorithm (gapSeverity + scoreImpact + actionability + frequency)
- Wired priority scores into analyzeJobDescription - all missing and matched keywords now have priority data
- Added rationale generation for suggestions and enhanced missing keyword rationales

## Task Commits

Each task was committed atomically:

1. **Task 1: Extend schema with priority score fields** - `ea7efbfb` (test + feat)
   - Schema extended with priorityScore and priorityFactors (optional fields for backward compatibility)

2. **Task 2: Implement computeRecommendationPriority in ParserEngineService** - `7d114095` (feat)
   - Priority scoring algorithm: gapSeverity (40/25/0) + scoreImpact (30/15) + actionability (20/15/5/0) + frequency (10/0)

3. **Task 3: Wire priority scores into JobAnalysisOrchestratorService** - `e5e88a9b` (feat)
   - analyzeJobDescription now computes and attaches priorityScore and priorityFactors to all keywords

4. **Task 4: Add rationale generation from scoreFactors** - `8b28a5ec` (feat)
   - SuggestionSchema extended with optional rationale field
   - Rationales added for EXISTING_SKILL, EXISTING_BULLET, CONTENT_GAP suggestions
   - Enhanced missing keyword rationales for phrase_gap and isPriority cases

## Files Created/Modified

- `shared/src/analysis.schema.ts` - Added priorityScore, priorityFactors to MissingKeywordSchema and MatchedKeywordSchema; added rationale to SuggestionSchema
- `server/src/parser/parser-engine.service.ts` - Added PriorityScoreResult interface, computeRecommendationPriority method, wired scoring into analyzeJobDescription, enhanced generateSuggestions with rationale
- `server/src/analysis/__tests__/analysis-priority.schema.spec.ts` - Schema tests for priority fields
- `server/src/parser/__tests__/recommendation-priority.spec.ts` - Priority scoring algorithm tests

## Decisions Made

- Priority scores attached to both missing and matched keywords for API consistency - matched keywords have gapSeverity=0
- Scoring algorithm uses additive factors (gapSeverity + scoreImpact + actionability + frequency) for transparency
- Rationale templates are simple one-liners tied to suggestion category for consistent UX messaging

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - all tasks completed without blockers.

## Next Phase Readiness

- Priority scoring complete and ready for 56-02 (score explainability visuals)
- API response now includes priorityScore and priorityFactors on all keywords
- Frontend can sort suggestions by priorityScore and display factor breakdowns
- Rationale strings ready for tooltip display

---
*Phase: 56-recommendation-quality-score-rationale*
*Plan: 01*
*Completed: 2026-03-07*
