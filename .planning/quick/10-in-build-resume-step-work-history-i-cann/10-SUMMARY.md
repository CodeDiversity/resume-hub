---
phase: quick
plan: 10
subsystem: client
tags: [bugfix, build-resume, work-history, interaction]
dependency_graph:
  requires: []
  provides: [reliable-work-history-bullet-selection]
  affects: [build-resume-experience-step]
tech_stack:
  added: []
  patterns: [dnd-sensor-activation-threshold, checkbox-interaction-guard]
key_files:
  created: []
  modified:
    - client/src/features/resumes/components/WorkHistorySelector.tsx
    - client/src/features/resumes/components/__tests__/WorkHistorySelector.test.tsx
decisions:
  - Added a PointerSensor activation distance to reduce drag-vs-click conflicts during checkbox interaction
  - Stopped pointer/click event propagation on bullet checkboxes to prevent parent drag/accordion handlers from stealing selection input
metrics:
  completed_date: "2026-03-05"
---

# Quick Task 10: Fix Work History Bullet Selection

## Overview

Fixed Build Resume Work History bullet selection reliability. Users can now select individual bullet checkboxes without drag behavior interfering.

## What Was Done

1. Updated `WorkHistorySelector` DnD pointer sensor with an activation threshold (`distance: 8`) so normal clicks are not interpreted as drag starts.
2. Added `onClick` and `onPointerDown` stop-propagation handlers on individual bullet checkboxes.
3. Added regression test coverage to verify individual bullet checkbox toggles call `onSelectionChange` correctly.

## Verification

- `npm run test:run --prefix client -- WorkHistorySelector.test.tsx`
- `npm run lint:ci`
- `npm run test:ci`
