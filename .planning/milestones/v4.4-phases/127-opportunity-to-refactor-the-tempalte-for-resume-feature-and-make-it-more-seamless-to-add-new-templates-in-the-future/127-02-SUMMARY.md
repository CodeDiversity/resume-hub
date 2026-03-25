---
phase: 127-opportunity-to-refactor-the-tempalte-for-resume-feature-and-make-it-more-seamless-to-add-new-templates-in-the-future
plan: "02"
subsystem: ui
tags: [react, templates, refactoring, typescript]

# Dependency graph
requires:
  - phase: "127-01"
    provides: "TemplateProps and TemplateDefinition types in templateProps.ts, TemplatePreview refactored to use dynamic lookup"
provides:
  - "Classic template migrated to per-template folder structure"
  - "definition.ts with TemplateDefinition object for Classic"
  - "Index files for HTML and PDF template exports"
affects:
  - "127-03 (Modern template migration)"
  - "127-04 (Minimal template migration)"
  - "127-05 (Two-Column template migration)"
  - "127-06 (Executive template migration)"
  - "127-07 (Bold template migration)"

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Per-template folder structure: {TemplateName}/definition.ts, {TemplateName}/{TemplateName}Html.tsx"
    - "TemplateDefinition co-located with template components"
    - "Incremental migration: one template at a time, flat files preserved until all migrated"

key-files:
  created:
    - "client/src/features/resumes/components/templates/ClassicTemplate/definition.ts"
    - "client/src/features/resumes/components/templates/ClassicTemplate/ClassicHtml.tsx"
    - "client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate/ClassicPdf.tsx"
    - "client/src/features/resumes/components/templates/index.ts"
    - "client/src/features/resumes/components/resume-pdf/templates/index.ts"
  modified: []

key-decisions:
  - "D-01: TemplateDefinition objects co-located in each template folder"
  - "D-04: Per-template folders with co-located definition"
  - "D-06: Incremental one-by-one migration - Classic first, verify, repeat"

patterns-established:
  - "Pattern: Each template folder contains definition.ts + {TemplateName}Html.tsx + PDF in parallel resume-pdf folder"
  - "Pattern: definition.ts imports components using relative paths within the folder structure"

requirements-completed: []

# Metrics
duration: 5min
completed: 2026-03-22
---

# Phase 127-02: Classic Template Migration Summary

**Classic resume template migrated to per-template folder structure with definition.ts co-located**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-22T15:40:00Z
- **Completed:** 2026-03-22T15:45:12Z
- **Tasks:** 4
- **Files modified:** 5 created

## Accomplishments

- Created ClassicTemplate folder structure per D-01, D-04, D-06
- Migrated ClassicHtml.tsx with updated import (templateProps instead of templateRegistry)
- Copied ClassicPdf.tsx to parallel folder structure
- Created definition.ts with classicDefinition export (id, name, description, renderPdf, renderHtml, themeColor)
- Created index.ts files for future central exports
- All 742 tests pass - original flat files still work

## Task Commits

Each task was committed atomically:

1. **Task 1: Create ClassicTemplate folder structure and definition.ts** - `16d735d2` (feat)
2. **Task 2: Create ClassicHtml.tsx in new folder structure** - `0957df06` (feat)
3. **Task 3: Create index.ts files for HTML and PDF template definitions** - `d1cee8f6` (feat)
4. **Task 4: Verify Classic template migration works** - `81af4979` (test)

## Files Created/Modified

- `client/src/features/resumes/components/templates/ClassicTemplate/definition.ts` - TemplateDefinition object with classicDefinition export
- `client/src/features/resumes/components/templates/ClassicTemplate/ClassicHtml.tsx` - HTML template component (copied from flat file)
- `client/src/features/resumes/components/resume-pdf/templates/ClassicTemplate/ClassicPdf.tsx` - PDF template component (copied from flat file)
- `client/src/features/resumes/components/templates/index.ts` - Re-exports classicDefinition
- `client/src/features/resumes/components/resume-pdf/templates/index.ts` - Placeholder for future PDF exports

## Decisions Made

- D-01, D-04, D-06 followed as specified
- Original flat files preserved for backward compatibility during incremental migration
- ClassicHtml import updated from templateRegistry to templateProps (correct source)

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## Next Phase Readiness

- Classic template migration complete and verified
- Ready for 127-03 (Modern template migration)
- Pattern established: same folder structure and steps apply to remaining 5 templates

---
*Phase: 127-opportunity-to-refactor-the-tempalte-for-resume-feature-and-make-it-more-seamless-to-add-new-templates-in-the-future*
*Completed: 2026-03-22*
