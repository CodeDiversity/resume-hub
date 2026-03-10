---
phase: 70-resume-management
plan: 70
subsystem: dashboard
tags: [resume-management, dashboard, ui]
dependency_graph:
  requires:
    - 69-dashboard-metrics (context and data layer)
  provides:
    - RESM-01: Edit action navigates to builder with correct ID
    - RESM-02: Delete action has confirmation dialog with cooldown and impact warnings
    - RESM-03: Deleting a resume results in linked applications having resumeId set to null
  affects:
    - Dashboard.tsx
    - resumesApi.ts
    - schema.prisma
tech_stack:
  added: []
  patterns:
    - Cross-slice RTK Query invalidation
    - 1-second cooldown delete confirmation
    - Undo via recreate mutation
    - Relative time display with dayjs
key_files:
  created: []
  modified:
    - server/prisma/schema.prisma
    - client/src/features/resumes/resumesApi.ts
    - client/src/pages/Dashboard.tsx
decisions:
  - Use custom DeleteResumeDialog instead of MUI AlertDialog for more control
  - Store deleted resume data in state for undo functionality
  - Use IIFE pattern for dialog content to compute linked apps
---
# Phase 70 Plan 70-01: Resume Management Summary

Complete the resume management lifecycle on the dashboard. This includes adding Edit/Delete actions, showing resume usage in applications, and ensuring safe deletion via a confirmation dialog and database-level nullification of links.

## Completed Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Update Prisma Schema and Backend Relations | 8e26d3d2 | server/prisma/schema.prisma |
| 2 | Implement Cross-Slice RTK Query Invalidation | 25b9ca80 | client/src/features/resumes/resumesApi.ts |
| 3 | Overhaul Dashboard Resume Management UI | 4d637d2a | client/src/pages/Dashboard.tsx |

## Requirements Satisfied

- RESM-01: Edit action navigates to builder with correct ID (/resumes/build?resume={id})
- RESM-02: Delete action has confirmation dialog with 1s cooldown and impact warnings (INTERVIEW/OFFER stage alert)
- RESM-03: Deleting a resume results in linked applications having resumeId set to null (via Prisma onDelete: SetNull + cross-slice invalidation)

## Key Features Implemented

1. **Empty State**: Centered "Build Your First Resume" button when no resumes exist
2. **Header Action**: "+ Build New" button in Resume Management section header
3. **List Items**: Edit/Delete icons, Last modified (relative time), Targeting chip, Used in X apps badge
4. **Delete Dialog**: 1-second cooldown timer, linked companies list, warning Alert for critical stages
5. **Undo Snackbar**: 5-second snackbar with Undo action using createResume mutation
6. **Usage Popover**: Clickable badge showing company names in popover
7. **Cross-slice Invalidation**: Application tags invalidated when resume deleted

## Deviations from Plan

None - plan executed exactly as written.

## Auth Gates

None encountered.

## Duration

Approximately 6 minutes.

## Self-Check: PASSED

- Verified Prisma schema validates with `npx prisma validate`
- Verified Prisma client generates successfully
- Verified database schema pushed with `npx prisma db push`
- Verified cross-slice invalidation present in resumesApi.ts
- Verified lint passes with `npm run lint:ci`
- Verified tests pass with `npm run test:ci`
