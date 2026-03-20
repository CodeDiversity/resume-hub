---
phase: quick-45
plan: "01"
type: execute
subsystem: client
tags:
  - typescript
  - type-safety
  - client
dependency_graph:
  requires: []
  provides:
    - fix-type-errors-in-client
  affects:
    - client
tech_stack:
  added: []
  patterns:
    - TypeScript strict null checking
    - CSSProperties type assertions
key_files:
  created: []
  modified:
    - client/src/features/resumes/components/templates/ClassicHtml.tsx
    - client/src/features/resumes/components/templates/MinimalHtml.tsx
    - client/src/features/resumes/components/templates/ModernHtml.tsx
    - client/src/features/projects/ProjectForm.tsx
    - client/src/features/jobs/components/__tests__/JobCard.test.tsx
    - client/src/features/resumes/components/__tests__/ResumePreview.test.tsx
    - client/src/features/resumes/components/__tests__/WorkHistorySelector.no-ai.test.tsx
decisions: []
metrics:
  duration: null
  completed: "2026-03-20"
---

# Quick Task 45: Fix Type Errors in Client Project

## One-Liner

Fixed TypeScript type errors in 7 client files by adding null checks, type assertions, and correcting mock data to match current interfaces.

## Tasks Completed

| Task | Description | Status |
|------|-------------|--------|
| 1 | Fix CSS overflowWrap type errors in template files | Done |
| 2 | Fix ProjectForm highlights possibly undefined | Done |
| 3 | Fix test file type errors | Done |

## Changes Made

### Template Files (overflowWrap fix)
- **ClassicHtml.tsx**: Changed `overflowWrap: 'break-word'` to `overflowWrap: 'break-word' as const`
- **MinimalHtml.tsx**: Same fix for `contact` style object and title div
- **ModernHtml.tsx**: Same fix for `contact` style object

### ProjectForm.tsx (highlights null checks)
- Line 102: Added null coalescing `(highlights ?? []).length > 0 ? (highlights ?? []) : [""]`
- Line 107: Changed `highlights.filter` to `(highlights ?? []).filter`
- Line 112: Changed `[...highlights]` to `[...(highlights ?? [])]`
- Line 221: Same null coalescing pattern for conditional rendering
- Line 238: Changed `highlights.length > 1` to `(highlights ?? []).length > 1`

### JobCard.test.tsx (KeywordMatch fix)
- Removed `score` property from all KeywordMatch objects (KeywordMatch interface has `text, category, startIndex, length, canonicalId` only)

### ResumePreview.test.tsx (Section and BulletOverride fix)
- Removed `type: "experience"` from section objects (ResumePreview sections prop doesn't have type field)
- Fixed BulletOverrideMap to include required properties: `bulletId, originalText, rewrittenText, rationale, source, timestamp`

### WorkHistorySelector.no-ai.test.tsx (Bullet properties fix)
- Added missing Bullet properties to mock data: `userId, tags, createdAt, updatedAt`
- Fixed bulletOverrides object to match BulletOverrideMap type

## Deviations from Plan

None - plan executed exactly as written.

## Verification

TypeScript compilation now passes for all files listed in the plan. Remaining errors in `WorkHistorySelector.test.tsx`, `application-tracking.schema.ts`, and other unlisted files are pre-existing issues not in scope for this task.

## Commit

- `1d2f3a96`: fix(45): fix all type errors in client project
