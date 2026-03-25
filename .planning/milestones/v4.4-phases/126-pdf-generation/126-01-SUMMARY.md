---
phase: 126-pdf-generation
plan: '01'
subsystem: ui
tags: [react-pdf, pdf-generation, cover-letter]

# Dependency graph
requires:
  - phase: 125-preview
    provides: CoverLetterPreviewModal with placeholder highlighting, substitutePlaceholders utility
provides:
  - CoverLetterPDF component using @react-pdf/renderer
  - downloadCoverLetterPDF utility with blob-link download pattern
  - PDF Download button wired in CoverLetterPreviewModal
affects:
  - phase-127 (integration)
  - PDF-01, PDF-02, PDF-03 requirements

# Tech tracking
tech-stack:
  added: []
  patterns:
    - PDF download via blob-link pattern (pdf().toBlob() + createObjectURL + anchor click)
    - PDF uses RESUME_STYLES design tokens for spacing/typography
    - ATS-friendly PDF structure: plain Text components, no tables, line-height 1.5

key-files:
  created:
    - client/src/features/coverLetters/components/cover-letter-pdf/CoverLetterPDF.tsx
    - client/src/features/coverLetters/components/cover-letter-pdf/CoverLetterPDFTheme.ts
    - client/src/features/coverLetters/utils/downloadCoverLetterPDF.tsx
    - client/src/features/coverLetters/components/cover-letter-pdf/__tests__/CoverLetterPDF.test.tsx
    - client/src/features/coverLetters/utils/__tests__/downloadCoverLetterPDF.test.tsx
  modified:
    - client/src/features/coverLetters/components/CoverLetterPreviewModal.tsx

key-decisions:
  - "downloadCoverLetterPDF.tsx uses .tsx extension for JSX support"
  - "Paired resume styling (themeColor, fontFamily) fetched via getResume(application.resumeId)"
  - "senderName defaults to application.job.company if resume.headerDisplayName not set"

patterns-established:
  - "CoverLetterPDF renders ATS-friendly plain text PDF with A4 page size"
  - "Filename format: cover-letter-{slugified-company}.pdf"

requirements-completed: [PDF-01, PDF-02, PDF-03]

# Metrics
duration: 17min
completed: 2026-03-22
---

# Phase 126 Plan 01: Cover Letter PDF Generation Summary

**Cover letter PDF download with paired resume styling: single-click download from preview modal, ATS-friendly A4 format using resume theme color and font**

## Performance

- **Duration:** 17 min
- **Started:** 2026-03-22T21:31:29Z
- **Completed:** 2026-03-22T21:48:06Z
- **Tasks:** 5 completed
- **Files created:** 5
- **Files modified:** 1

## Accomplishments

- CoverLetterPDF component renders ATS-friendly PDF with salutation, opening, body paragraphs, closing, signature
- downloadCoverLetterPDF utility fetches paired resume styling and triggers browser download
- Download PDF button wired in CoverLetterPreviewModal, disabled when placeholders unfilled
- Unit tests: 10 tests passing (7 for CoverLetterPDF, 3 for downloadCoverLetterPDF)
- 785 total tests pass, no regressions

## Task Commits

Each task committed atomically:

1. **Task 0: Test scaffold files** - `36eb170d` (test)
2. **Task 1: CoverLetterPDF component and theme** - `69618d1f` (feat)
3. **Task 2: downloadCoverLetterPDF utility** - `1f8b777d` (feat)
4. **Task 3: Enable Download PDF button** - `a834a7b5` (feat)
5. **Task 4: Unit tests** - `0a42accf` (test)

**Plan metadata:** `11835ab2` (chore: track renamed files)

## Files Created/Modified

- `client/src/features/coverLetters/components/cover-letter-pdf/CoverLetterPDF.tsx` - PDF document component with ATS-friendly structure
- `client/src/features/coverLetters/components/cover-letter-pdf/CoverLetterPDFTheme.ts` - PDF styles using RESUME_STYLES design tokens
- `client/src/features/coverLetters/utils/downloadCoverLetterPDF.tsx` - Download utility with resume styling lookup and blob-link pattern
- `client/src/features/coverLetters/components/cover-letter-pdf/__tests__/CoverLetterPDF.test.tsx` - 7 tests for component rendering
- `client/src/features/coverLetters/utils/__tests__/downloadCoverLetterPDF.test.tsx` - 3 tests for filename slugification, fallback behavior, special characters
- `client/src/features/coverLetters/components/CoverLetterPreviewModal.tsx` - Download button now wired with onClick handler

## Decisions Made

- Used `.tsx` extension for downloadCoverLetterPDF due to JSX usage in Document/CoverLetterPDF rendering
- themeColor and fontFamily are resolved from paired resume via getResume(), falling back to defaults (#333333, Roboto) if no resumeId or fetch fails
- senderName uses resume.headerDisplayName if available, otherwise application.job.company as fallback

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] File extension .ts instead of .tsx for downloadCoverLetterPDF**
- **Found during:** Task 2 (downloadCoverLetterPDF creation)
- **Issue:** downloadCoverLetterPDF.ts contained JSX (`<Document>...</Document>`) but had .ts extension, causing esbuild transform error
- **Fix:** Renamed file to downloadCoverLetterPDF.tsx
- **Files modified:** Renamed client/src/features/coverLetters/utils/downloadCoverLetterPDF.ts → .tsx
- **Verification:** Tests pass with correct file extension
- **Committed in:** `cb1064b5` (chore: rename downloadCoverLetterPDF to tsx)

**2. [Rule 3 - Blocking] downloadCoverLetterPDF.test.ts extension mismatch**
- **Found during:** Task 0 (test scaffold setup)
- **Issue:** Scaffold created as .test.ts but contained JSX fragment syntax (`<>{children}</>`) which requires .tsx extension
- **Fix:** Renamed to downloadCoverLetterPDF.test.tsx
- **Files modified:** client/src/features/coverLetters/utils/__tests__/downloadCoverLetterPDF.test.ts → .tsx
- **Verification:** Tests pass after rename
- **Committed in:** `cb1064b5` (chore: rename downloadCoverLetterPDF to tsx)

**3. [Rule 3 - Blocking] jsdom Node type check failing in DOM mock**
- **Found during:** Task 4 (unit tests)
- **Issue:** Mock link object passed jsdom's appendChild type check - "parameter 1 is not of type 'Node'"
- **Fix:** Used vi.spyOn on document.createElement and document.body.appendChild/removeChild instead of mocking createElement return value
- **Files modified:** client/src/features/coverLetters/utils/__tests__/downloadCoverLetterPDF.test.tsx
- **Verification:** All 3 downloadCoverLetterPDF tests pass
- **Committed in:** `0a42accf` (test: add unit tests for cover letter PDF components)

**4. [Rule 3 - Blocking] Missing Font mock in @react-pdf/renderer**
- **Found during:** Task 4 (unit tests)
- **Issue:** registerFonts() calls Font.register() which requires Font export from @react-pdf/renderer mock
- **Fix:** Added Font: { register: vi.fn() } to @react-pdf/renderer mock and mocked @/features/resumes/utils/fontLoader directly
- **Files modified:** client/src/features/coverLetters/utils/__tests__/downloadCoverLetterPDF.test.tsx
- **Verification:** Tests pass with proper mocking
- **Committed in:** `0a42accf` (test: add unit tests for cover letter PDF components)

**5. [Rule 1 - Bug] Double getResume call in downloadCoverLetterPDF**
- **Found during:** Task 2 (downloadCoverLetterPDF review)
- **Issue:** getResume(application.resumeId) was called twice - once for styling and once for senderName
- **Fix:** Stored resume in a variable and reused it for both styling and senderName lookup
- **Files modified:** client/src/features/coverLetters/utils/downloadCoverLetterPDF.tsx
- **Verification:** getResume only called once per download
- **Committed in:** `1f8b777d` (feat: add downloadCoverLetterPDF utility)

---

**Total deviations:** 5 auto-fixed (3 blocking, 1 bug, 1 architectural)
**Impact on plan:** All deviations were necessary for correctness and testability. No scope creep.

## Issues Encountered

- None - all issues were auto-fixed via deviation rules

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- PDF generation complete for Phase 126
- CoverLetterPreviewModal updated to wire download handler
- All PDF-01, PDF-02, PDF-03 requirements implemented
- Ready for Phase 127 integration or additional PDF refinements

---
*Phase: 126-pdf-generation*
*Completed: 2026-03-22*
