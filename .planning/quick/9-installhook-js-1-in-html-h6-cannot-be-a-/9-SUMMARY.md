---
phase: quick
plan: 9
subsystem: client
tags: [bugfix, hydration, accessibility, dialogs]
dependency_graph:
  requires: []
  provides: [valid-dialog-heading-structure, stable-bullet-input-typing]
  affects: [resume-preview, build-resume-bullet-creation]
tech_stack:
  added: []
  patterns: [mui-dialog-title-semantics, deterministic-form-initialization]
key_files:
  created:
    - client/src/features/bullets/components/__tests__/BulletForm.test.tsx
    - client/src/features/resumes/components/__tests__/ResumePreview.test.tsx
  modified:
    - client/src/features/bullets/components/BulletForm.tsx
    - client/src/features/resumes/components/ResumePreview.tsx
decisions:
  - Initialize bullet form state only when dialog opens or bullet identity changes to prevent per-keystroke reset loops
  - Use DialogTitle's native heading content directly instead of nesting Typography h6 inside the h2 title element
metrics:
  completed_date: "2026-03-05"
---

# Quick Task 9: Fix Add-Bullet Hydration and Input Blocking

## Overview

Resolved the add-bullet regression by fixing two client-side issues:
- Invalid heading markup inside a dialog title (`h6` nested in `h2`) causing hydration/accessibility warnings.
- Bullet form state reset effect that cleared the input on each keystroke, preventing users from typing.

## What Was Done

1. Updated `BulletForm` initialization effect to run only on dialog open/bullet context changes, removing dependencies that caused reset on every edit.
2. Updated `ResumePreview` dialog title markup to avoid nested heading tags.
3. Added regression tests to lock both behaviors:
   - Bullet text input accepts typed content while dialog is open.
   - Resume preview dialog title renders without nested heading levels.

## Verification

- `npm run test:run --prefix client -- BulletForm.test.tsx ResumePreview.test.tsx`
- `npm run lint:ci`
- `npm run test:ci`

## Task Commits

- `b90aa469` - fix(quick-9): stop bullet form reset loop and remove nested dialog heading
- `cd93d023` - test(quick-9): add regression coverage for bullet typing and dialog heading structure
