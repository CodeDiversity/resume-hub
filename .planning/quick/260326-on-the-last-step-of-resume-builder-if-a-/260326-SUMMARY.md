---
phase: quick
plan: "260326"
subsystem: build-resume
tags: [cover-letter, export, pdf]
dependency_graph:
  requires: []
  provides: []
  affects: [BuildResumeWorkflow, ReviewExportStep]
tech_stack:
  added: []
  patterns: [conditional button rendering, dynamic PDF generation]
key_files:
  created: []
  modified:
    - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
    - client/src/features/resumes/components/build-resume/steps/ReviewExportStep.tsx
decisions: []
metrics:
  duration: "~1 min"
  completed: "2026-03-23"
---

# Quick Task 260326 Summary: Download Cover Letter Button

## One-liner
Added a "Download Cover Letter" button to the Review & Export step that appears when a cover letter has been enabled, mirroring the resume download flow.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add cover letter download to ReviewExportStep | efda7624 | ReviewExportStep.tsx |
| 2 | Wire up cover letter export in BuildResumeWorkflow | efda7624 | BuildResumeWorkflow.tsx |

## Changes

### Task 1: ReviewExportStep.tsx
- Added `coverLetterEnabled?: boolean` and `onExportCoverLetter?: () => Promise<void>` props
- Added `exportingCoverLetter` local state for download progress
- Added "Download Cover Letter" button (variant="outlined", startIcon={<DescriptionIcon />})
- Button only renders when `coverLetterEnabled=true`
- Button disabled during save/export operations
- Shows "Downloading..." text while processing

### Task 2: BuildResumeWorkflow.tsx
- Created `exportCoverLetter` async function that:
  - Returns early if cover letter not enabled
  - Uses sender name from `draft.header.headerDisplayName` or falls back to `selectedJob?.company` or "Applicant"
  - Uses same `themeColor` and `fontFamily` styling as resume
  - Generates PDF using `CoverLetterPDF` component
  - Downloads with filename based on template name or metadata name
- Passed new props to `ReviewExportStep`

## Deviations from Plan
None - plan executed exactly as written.

## Verification
- TypeScript compiles without errors in modified source files
- No new linting errors in modified files
- Pre-existing type errors in test files are unrelated to these changes

## Success Criteria
When a user enables a cover letter in the Cover Letter step and proceeds to Review & Export:
- A "Download Cover Letter" button appears alongside the existing export options
- Clicking it downloads the cover letter as a PDF with the same styling as the resume

## Self-Check: PASSED
- Files modified exist
- Commit efda7624 found in history
