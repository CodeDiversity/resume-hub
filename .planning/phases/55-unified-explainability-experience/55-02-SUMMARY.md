---
phase: 55-unified-explainability-experience
plan: "02"
subsystem: client
tags:
  - UI/UX
  - match-analysis
  - interactive-tooltips
  - action-items
dependency_graph:
  requires:
    - "55-01"
  provides:
    - EVID-02
    - ACTN-01
  affects:
    - JobAnalysisView
    - MatchComparison
tech_stack:
  added:
    - MissingKeywordTooltip component
  patterns:
    - Interactive tooltips with rich metadata
    - Primary CTA with context navigation
    - Suggestion sorting by impact/priority
key_files:
  created: []
  modified:
    - client/src/features/jobs/components/MatchComparison.tsx
    - client/src/features/jobs/components/JobAnalysisView.tsx
decisions:
  - Created MissingKeywordTooltip to show canonicalId, gap type chip, category, rationale, and suggestion indicator
  - Added TailorResumeButton as primary CTA above MatchGauge with resume builder navigation
  - Sorted suggestions by CONTENT_GAP category first, then by action type priority
---

# Phase 55 Plan 02: Interactive Tooltips, Primary CTA, and Suggestion Sorting

## Summary

Added interactive tooltips to missing keywords, implemented primary "Tailor Resume" CTA, and sorted suggestion cards by impact/priority.

## Tasks Completed

### Task 1: Interactive Tooltips on Missing Keywords

**Commit:** 18d07dc6

Added MissingKeywordTooltip component to MatchComparison.tsx that displays:
- Keyword canonicalId (bold)
- Gap type chip: "Missing", "Partial Match", or "Advisory"
- Category chip (if available)
- Rationale (if available)
- "Suggestion available" indicator

All missing keyword types (direct_missing, phrase_gap, implied_recommendation) now have interactive tooltips.

### Task 2: Primary "Tailor Resume" CTA

**Commit:** 10e1070f

Added prominent "Tailor Resume" button at the top of the analysis section:
- Uses variant="contained", size="large", fullWidth
- Displays EditIcon as start icon
- Navigates to /resumes/build?job={jobId}&resume={existingResume?.id}
- Provides context-aware navigation to resume builder

### Task 3: Suggestion Card Sorting by Impact

**Commit:** c2b6000e

Implemented suggestion sorting:
- Primary sort: CONTENT_GAP category first (highest priority)
- Secondary sort: Action type priority (CREATE_CONTENT > ADD_TO_RESUME > UPDATE_SKILLS)
- Most actionable suggestions now appear first

## Verification

- All 383 tests pass
- No lint errors
- MatchComparison tests: 7 passed
- JobAnalysisView tests: 10 passed

## Requirements Satisfied

- **EVID-02:** Keywords have interactive tooltips showing match status and category
- **ACTN-01:** Primary "Tailor Resume" CTA visible at top of analysis section
- **ACTN-01:** Suggestion cards sorted by impact/priority

## Self-Check: PASSED

All modified files exist and commits are valid.
