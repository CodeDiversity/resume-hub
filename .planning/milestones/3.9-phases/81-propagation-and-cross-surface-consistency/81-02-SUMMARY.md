---
phase: 81-propagation-and-cross-surface-consistency
plan: "02"
subsystem: resumes
tags:
  - canonical-only
  - cross-surface-consistency
  - PDF-export
  - public-resume
dependency_graph:
  requires:
    - 81-01
  provides:
    - canonical-only PDF rendering
    - canonical-only public view rendering
    - cross-surface test coverage
  affects:
    - ResumePdfPreviewPane
    - ResumePDF
    - BuildResumeWorkflow
tech_stack:
  added: []
  patterns:
    - "Canonical-only surfaces never receive bulletOverrides"
    - "buildResumeRenderModel called without overrides for PDF/public views"
key_files:
  created: []
  modified:
    - client/src/features/resumes/components/ResumePDF.tsx
    - client/src/features/resumes/components/build-resume/ResumePdfPreviewPane.tsx
    - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
    - client/src/features/resumes/components/__tests__/ResumePreview.test.tsx
    - client/src/features/resumes/components/ResumePDF.test.tsx
    - client/src/features/resumes/components/PublicResumeView.test.tsx
    - client/src/features/resumes/utils/__tests__/resumeRenderModel.propagation.test.ts
decisions:
  - "ResumePDF always renders canonical bullets - removed bulletOverrides prop entirely"
  - "ResumePdfPreviewPane no longer passes bulletOverrides to ResumePDF"
  - "PublicResumeView already correctly uses no overrides"
  - "ResumePreview supports both canonical (no overrides) and builder context (with overrides)"
---

# Phase 81 Plan 02: Cross-Surface Consistency Summary

Verify and test that ResumePreview, ResumePDF, and PublicResumeView surfaces correctly handle overrides (canonical-only mode).

## One-Liner

Enforced canonical-only rendering contract for PDF and public resume surfaces with test coverage.

## Task Completion

| Task | Name | Status | Commit |
|------|------|--------|--------|
| 1 | Verify ResumePreview canonical-only rendering | Complete | 72acb7c1 |
| 2 | Verify ResumePDF and PublicResumeView canonical-only | Complete | 72acb7c1 |
| 3 | Add integration tests for cross-surface consistency | Complete | 69b82d69 |

## Changes Made

### Bug Fix: Canonical-Only PDF Rendering

**Issue:** ResumePDF was receiving bulletOverrides from ResumePdfPreviewPane, causing draft text to appear in PDF exports before global save.

**Fix:**
- Removed `bulletOverrides` prop from ResumePDF interface
- Removed bulletOverrides from ResumePdfPreviewPane (no longer accepts or passes)
- Removed bulletOverrides from BuildResumeWorkflow usage

### Tests Added

Added 7 new integration tests verifying cross-surface consistency:

1. **ResumePreview tests:**
   - Renders canonical text when no overrides provided
   - Renders override text when overrides prop provided (builder context)
   - Filters missing bullet IDs consistently

2. **ResumePDF tests:**
   - Renders canonical text only (no draft overrides)
   - Filters missing bullet IDs consistently

3. **PublicResumeView tests:**
   - Renders canonical text only (verifies no override injection possible)
   - Filters missing bullet IDs consistently

## Verification

- All 604 tests pass
- No TypeScript errors
- Lint shows only pre-existing warnings (not from changes)

## Commits

- `72acb7c1` - fix(81-02): enforce canonical-only rendering for ResumePDF
- `69b82d69` - test(81-02): add cross-surface consistency tests
- `6ed5a580` - fix(81-02): remove bulletOverrides prop from BuildResumeWorkflow
- `2837b70f` - fix(81-02): remove unused variable in ResumePDF test

## Deviations from Plan

None - plan executed exactly as written.

## Self-Check

- [x] ResumePreview correctly uses overrides only in builder context
- [x] ResumePDF renders only canonical bullets (never draft overrides)
- [x] PublicResumeView renders only canonical bullets (never draft overrides)
- [x] Missing bullet IDs filtered consistently across all surfaces
- [x] Test coverage proves the parity contract
