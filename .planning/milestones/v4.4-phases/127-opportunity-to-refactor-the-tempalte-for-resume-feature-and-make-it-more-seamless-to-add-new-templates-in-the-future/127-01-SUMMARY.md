---
phase: 127-opportunity-to-refactor-the-tempalte-for-resume-feature-and-make-it-more-seamless-to-add-new-templates-in-the-future
plan: "01"
subsystem: templates
tags: [refactor, templates, types, wave-0]
dependency_graph:
  requires: []
  provides:
    - templateProps.ts (TemplateProps, TemplateDefinition types)
    - templateRegistry.ts (refactored with templateProps.ts imports)
  affects:
    - TemplatePreview.tsx
    - TemplateGallery.tsx (future plans)
    - All template components
tech_stack:
  added: []
  patterns:
    - Dynamic template lookup via getTemplateDefinition()
    - Shared types in separate file to prevent circular imports
    - D-02 enforced: renderHtml required on all templates
key_files:
  created:
    - client/src/features/resumes/utils/templateProps.ts
  modified:
    - client/src/features/resumes/utils/templateRegistry.ts
    - client/src/features/resumes/components/build-resume/TemplatePreview.tsx
    - client/src/features/resumes/utils/templateRegistry.test.ts
    - client/src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx
decisions:
  - |
    D-02: Every template requires both PDF and HTML variants (no optional variants).
    TemplateDefinition.renderHtml is now required (not optional) to enforce this.
  - |
    TemplateId type imported from shared/src (not duplicated locally) per D-05.
  - |
    themeColor added to templateDefinitions for dynamic lookup in TemplatePreview.
metrics:
  duration: ~3 minutes
  completed: "2026-03-22T15:45:22Z"
---

# Phase 127 Plan 01: Template Refactor Wave 0 Summary

## One-liner
Extracted TemplateProps and TemplateDefinition types to templateProps.ts, refactored templateRegistry.ts and TemplatePreview.tsx to use dynamic lookup from templateDefinitions.

## What Was Built

**Wave 0 foundation** for the template registration refactor. All other plans in Phase 127 depend on these changes.

### Created Files
- `client/src/features/resumes/utils/templateProps.ts` - Shared types (TemplateProps, TemplateDefinition) to prevent circular imports

### Modified Files
- `client/src/features/resumes/utils/templateRegistry.ts` - Refactored to import from templateProps.ts, removed htmlTemplateRegistry and getHtmlTemplateComponent
- `client/src/features/resumes/components/build-resume/TemplatePreview.tsx` - Dynamic lookup via getTemplateDefinition instead of hardcoded maps
- `client/src/features/resumes/utils/templateRegistry.test.ts` - Added tests for renderHtml/renderPdf on all templateDefinitions
- `client/src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx` - Updated to use templateDefinitions

## Success Criteria

| Criterion | Status |
|-----------|--------|
| templateProps.ts exists with TemplateProps and TemplateDefinition types | PASS |
| TemplateDefinition.renderHtml is required (not optional) | PASS |
| templateRegistry.ts imports from templateProps.ts | PASS |
| htmlTemplateRegistry removed from templateRegistry.ts | PASS |
| TemplatePreview uses dynamic lookup (getTemplateDefinition) | PASS |
| TEMPLATE_THEME_COLORS and TEMPLATE_NAMES maps removed | PASS |
| All tests pass (742 passed) | PASS |

## Commits

| # | Hash | Description |
|---|------|-------------|
| 1 | 8ba30220 | feat(127-01): add templateProps.ts with shared TemplateProps and TemplateDefinition types |
| 2 | e6ecea77 | feat(127-01): refactor templateRegistry.ts to use templateProps.ts |
| 3 | 810151ab | feat(127-01): refactor TemplatePreview.tsx to use dynamic lookup |
| 4 | 81af4979 | test(127-01): update templateRegistry.test.ts for refactored structure |
| 5 | 3b8aba62 | test(127-01): update TemplateGallery.test.tsx to use templateDefinitions |

## Deviations from Plan

None - plan executed exactly as written.

## Test Results

```
Test Files  100 passed (1 skipped)
Tests       742 passed (12 todo)
Duration    28.65s
```

## Phase 127 Roadmap (Updated Progress)

| Plan | Focus | Status |
|------|-------|--------|
| 127-01 | Template Refactor Wave 0 (types extraction) | COMPLETE |
| 127-02 | Classic Template Migration | PENDING |
| 127-03 through 127-08 | Future plans | PENDING |

## Next Steps

Plan 127-02 (Classic Template Migration) can now proceed. It will migrate the Classic template to the new per-template folder structure.

---

*Plan 127-01 Complete - 2026-03-22*
