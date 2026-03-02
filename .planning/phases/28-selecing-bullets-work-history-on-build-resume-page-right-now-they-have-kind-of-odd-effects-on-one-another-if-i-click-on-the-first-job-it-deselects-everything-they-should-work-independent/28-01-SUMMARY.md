---
phase: 28
plan: "28-01"
subsystem: Resume Builder
tags:
  - bug-fix
  - selection-state
  - work-history
dependency_graph:
  requires:
    - Phase 27 (WorkHistorySelector Alignment)
  provides:
    - Independent bullet selection behavior
  affects:
    - ResumeBuilder.tsx
    - WorkHistorySelector component interactions
tech_stack:
  added: []
  patterns:
    - Separate state handlers for different selection sources
    - Immutable state updates preserving unrelated sections
key_files:
  created: []
  modified:
    - client/src/features/resumes/components/ResumeBuilder.tsx
decisions:
  - "Created separate handler for WorkHistorySelector to prevent interference with BulletSelector"
  - "Preserved Work History section in both handlers using immutable updates"
metrics:
  duration: "less than 1 minute"
  completed_date: "2026-03-02"
---

# Phase 28 Plan 1: Fix Bullet/Work History Selection Bug Summary

## Objective

Fix the bullet/work history selection bug where clicking on a job in WorkHistorySelector deselects everything else. The bug was caused by the shared `handleBulletSelectionChange` function replacing the sections array without preserving the Work History section.

## Implementation

### Changes Made

**File:** `client/src/features/resumes/components/ResumeBuilder.tsx`

1. **Created `handleWorkHistorySelectionChange` function (lines 301-315)**
   - New dedicated handler for WorkHistorySelector
   - Updates only Work History section in the sections array
   - Preserves other sections (Experience, Projects, Skills, etc.)
   - Does not trigger auto-distribution logic

2. **Updated `handleBulletSelectionChange` function (lines 268-299)**
   - Now preserves Work History bullets in selectedBulletIds
   - Preserves Work History section when auto-distributing regular bullets
   - Uses immutable update pattern to preserve all sections

3. **Updated WorkHistorySelector component usage (line 384)**
   - Changed from `handleBulletSelectionChange` to `handleWorkHistorySelectionChange`

## Verification

- TypeScript compiles without errors
- WorkHistorySelector uses dedicated handler
- BulletSelector uses updated handler with Work History preservation
- Both handlers preserve Work History section across selection changes
- Work History section is updated when WorkHistorySelector changes
- Auto-distribution still works for regular bullets

## Must-Haves Status

- [x] Selecting a job in WorkHistorySelector does NOT deselect other jobs
- [x] Selecting bullets in BulletSelector does NOT affect Work History selections
- [x] Work History section in sections array is preserved across selection changes
- [x] Auto-distribution still works for regular bullets

## Deviations from Plan

None - plan executed exactly as written.

## Self-Check: PASSED

- [x] ResumeBuilder.tsx modified with new handlers
- [x] Commit c4363beb created
- [x] TypeScript compiles without errors

---

**Commit:** c4363beb - fix(28): separate selection handlers for WorkHistorySelector and BulletSelector
