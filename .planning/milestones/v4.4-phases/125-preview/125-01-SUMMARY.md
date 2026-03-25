---
phase: 125-preview
plan: "01"
subsystem: ui
tags: [react, mui, cover-letter, personalization, preview]

# Dependency graph
requires:
  - phase: 124-personalization
    provides: substitutePlaceholders utility, PersonalizationValues type, PER-01/PER-02/PER-03
provides:
  - CoverLetterPreviewModal with highlighted unfilled placeholders
  - detectUnfilledPlaceholders validation utility
  - Preview button in ApplicationList cover letter column
affects:
  - phase: 126-pdf-generation

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Red highlight for unfilled placeholders using MUI Box with error.main/error.light
    - Modal pattern following existing InterviewModal conventions

key-files:
  created:
    - client/src/features/coverLetters/utils/detectUnfilledPlaceholders.ts
    - client/src/features/coverLetters/components/CoverLetterPreviewModal.tsx
  modified:
    - client/src/features/applications/components/ApplicationList.tsx

key-decisions:
  - "Download PDF button stubbed (disabled) until Phase 126 implements actual PDF generation"
  - "Preview uses real substitution from application job data (company, jobTitle, hiringManager)"

patterns-established:
  - "Placeholder detection scans substituted content for raw {{placeholder}} patterns"
  - "Highlighted text uses regex split with Box component for styled segments"

requirements-completed: [PER-04, PER-05]

# Metrics
duration: 6min
completed: 2026-03-22
---

# Phase 125 Plan 01: Cover Letter Preview Summary

**Cover letter preview modal with placeholder substitution, red highlighting for unfilled fields, and validation error display**

## Performance

- **Duration:** 6 min
- **Started:** 2026-03-22T20:43:25Z
- **Completed:** 2026-03-22T20:49:45Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- detectUnfilledPlaceholders utility scans substituted content for raw {{company}} and {{jobTitle}} patterns
- CoverLetterPreviewModal renders personalized content with red-highlighted unfilled placeholders
- ApplicationList shows preview button (eye icon) next to cover letter template name
- Validation error displays which personalization fields are missing

## Task Commits

Each task was committed atomically:

1. **Task 1: Create detectUnfilledPlaceholders utility** - `4b226a60` (feat)
2. **Task 2: Create CoverLetterPreviewModal component** - `26c33d49` (feat)
3. **Task 3: Add preview button to ApplicationList** - `0d70d978` (feat)

## Files Created/Modified

- `client/src/features/coverLetters/utils/detectUnfilledPlaceholders.ts` - Scans CoverLetterContent for unfilled {{company}} and {{jobTitle}} patterns, returns array of missing field names
- `client/src/features/coverLetters/utils/__tests__/detectUnfilledPlaceholders.test.ts` - 10 unit tests covering all edge cases
- `client/src/features/coverLetters/components/CoverLetterPreviewModal.tsx` - Preview modal with substituted content, highlighted unfilled placeholders, validation alert, and stubbed Download PDF button
- `client/src/features/coverLetters/components/__tests__/CoverLetterPreviewModal.test.tsx` - 8 component tests
- `client/src/features/applications/components/ApplicationList.tsx` - Added VisibilityIcon button and CoverLetterPreviewModal integration

## Decisions Made

- Download PDF button is stubbed (disabled with tooltip) because Phase 126 will implement actual PDF generation
- Only {{company}} and {{jobTitle}} are checked for unfilled state since {{hiringManager}} always gets "Hiring Manager" fallback per PER-03
- Preview modal looks up the matching cover letter template from the already-cached templates list to avoid additional API calls

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - all tests passed on first execution.

## Next Phase Readiness

- PER-04 and PER-05 requirements completed
- Phase 126 (PDF Generation) can now build on this preview functionality
- UI verification needed: user clicks eye icon in Cover Letter column, modal shows personalized content with correct highlighting

---
*Phase: 125-preview*
*Completed: 2026-03-22*
