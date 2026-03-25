---
phase: "127"
plan: "08"
subsystem: templates
tags:
  - cleanup
  - migration
  - templates
dependency_graph:
  requires: []
  provides:
    - Per-template folder structure complete
    - Old flat files removed
  affects:
    - templateRegistry.ts
    - Test files
tech_stack:
  added: []
  patterns:
    - Per-template folder structure with definition.ts co-located
key_files:
  created:
    - client/src/features/resumes/components/templates/BoldTemplate/definition.ts
  modified:
    - client/src/features/resumes/utils/templateRegistry.ts
    - client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate/ClassicPdf.tsx
    - client/src/features/resumes/components/resume-pdf/templates/__tests__/ModernTemplate.test.tsx
    - client/src/features/resumes/components/templates/__tests__/HtmlTemplates.test.tsx
    - client/src/features/resumes/components/templates/__tests__/Templates.test.tsx
  deleted:
    - client/src/features/resumes/components/templates/ClassicHtml.tsx
    - client/src/features/resumes/components/templates/ModernHtml.tsx
    - client/src/features/resumes/components/templates/MinimalHtml.tsx
    - client/src/features/resumes/components/templates/TwoColumnHtml.tsx
    - client/src/features/resumes/components/templates/ExecutiveHtml.tsx
    - client/src/features/resumes/components/templates/BoldHtml.tsx
    - client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate.tsx
    - client/src/features/resumes/components/resume-pdf/templates/ModernTemplate.tsx
    - client/src/features/resumes/components/resume-pdf/templates/MinimalTemplate.tsx
    - client/src/features/resumes/components/resume-pdf/templates/TwoColumnTemplate.tsx
    - client/src/features/resumes/components/resume-pdf/templates/ExecutiveTemplate.tsx
    - client/src/features/resumes/components/resume-pdf/templates/BoldTemplate.tsx
decisions:
  - "All 6 templates now use per-template folder structure with definition.ts co-located"
  - "templateRegistry.ts imports from per-template folder definition files"
  - "BoldTemplate missing definition.ts was created to complete migration"
  - "ClassicPdf.tsx had wrong export name (ClassicTemplate instead of ClassicPdf) - fixed"
metrics:
  duration: ~15 min
  completed: 2026-03-22
  tasks: 4
---

# Phase 127 Plan 08: Cleanup - Delete Legacy Template Files

## One-liner

Deleted 12 legacy flat file templates, updated templateRegistry imports, and fixed test files to use new per-template folder structure.

## What Was Done

### Task 1: Delete old flat file HTML templates
- Verified all 6 per-template folders exist (ClassicTemplate/, ModernTemplate/, MinimalTemplate/, TwoColumnTemplate/, ExecutiveTemplate/, BoldTemplate/)
- Deleted 6 old flat HTML template files from `client/src/features/resumes/components/templates/`
- Commit: `6ab9e455`

### Task 2: Delete old flat file PDF templates
- Verified all 6 PDF template folders exist
- Deleted 6 old flat PDF template files from `client/src/features/resumes/components/resume-pdf/templates/`
- Commit: `1c15ea4e`

### Task 3: Update templateRegistry.ts to import from new structure
- Changed templateRegistry.ts to import definitions from per-template folder `definition.ts` files
- Removed old flat file imports
- Now uses `definition.renderPdf` and `definition.renderHtml` directly
- Commit: `eaeb0d98`

### Task 4: Final verification
- Fixed test imports in Templates.test.tsx, HtmlTemplates.test.tsx, ModernTemplate.test.tsx
- Created missing BoldTemplate/definition.ts (was missing from previous migration)
- Fixed ClassicPdf.tsx export name (was `ClassicTemplate`, should be `ClassicPdf`)
- All 742 tests pass
- Commit: `696738f7`

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] BoldTemplate missing definition.ts**
- **Found during:** Task 4 verification
- **Issue:** BoldTemplate folder was missing its definition.ts file, causing templateRegistry imports to fail
- **Fix:** Created `client/src/features/resumes/components/templates/BoldTemplate/definition.ts` with `boldDefinition` export
- **Files modified:** `client/src/features/resumes/components/templates/BoldTemplate/definition.ts`
- **Commit:** `696738f7`

**2. [Rule 1 - Bug] ClassicPdf.tsx wrong export name**
- **Found during:** Task 4 verification
- **Issue:** `ClassicPdf.tsx` exported `ClassicTemplate` instead of `ClassicPdf`, causing classic template's `renderPdf` to be undefined
- **Fix:** Renamed export from `ClassicTemplate` to `ClassicPdf` in ClassicPdf.tsx
- **Files modified:** `client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate/ClassicPdf.tsx`
- **Commit:** `696738f7`

**3. [Rule 3 - Blocking] Test files imported from deleted flat files**
- **Found during:** Task 4 verification
- **Issue:** 3 test files still imported from old flat file paths
- **Fix:** Updated imports to use new per-template folder paths
- **Files modified:** `Templates.test.tsx`, `HtmlTemplates.test.tsx`, `ModernTemplate.test.tsx`
- **Commit:** `696738f7`

## Verification Results

| Check | Result |
|-------|--------|
| Old HTML flat files deleted | PASS |
| Old PDF flat files deleted | PASS |
| templateRegistry imports from folders | PASS |
| All tests pass (742) | PASS |
| Phase 127 complete | PASS |

## Commits

| Hash | Message |
|------|---------|
| `6ab9e455` | chore(127-08): delete old flat HTML template files |
| `1c15ea4e` | chore(127-08): delete old flat PDF template files |
| `eaeb0d98` | refactor(127-08): update templateRegistry to import from per-template folders |
| `696738f7` | fix(127-08): complete BoldTemplate migration and fix test imports |

## Self-Check: PASSED

- [x] Old flat files deleted (12 files)
- [x] Per-template folders verified (6 each for HTML and PDF)
- [x] templateRegistry.ts updated and committed
- [x] All 742 tests pass
- [x] Phase 127 complete
