---
phase: quick
plan: 15
subsystem: client+server
tags: [bugfix, public-resume, export-parity, rendering]
dependency_graph:
  requires: []
  provides: [public-resume-content-parity]
  affects: [public-link-view, public-pdf-download]
tech_stack:
  added: []
  patterns: [shared-render-model-reuse, public-payload-expansion]
key_files:
  created: []
  modified:
    - server/src/resumes/public-resumes.controller.ts
    - server/src/resumes/public-resumes.controller.spec.ts
    - client/src/features/resumes/components/PublicResumeView.tsx
    - client/src/features/resumes/components/PublicResumeView.test.tsx
decisions:
  - Expanded public resume API payload to include non-PII content datasets needed for rendering selected sections
  - Switched public PDF generation to use `ResumePDF` with the same content model as builder export
  - Switched public page rendering to `buildResumeRenderModel` so selected bullets/work history/projects/skills match export behavior
  - Aligned public page typography, spacing, and section structure with shared `RESUME_STYLES` to reduce visual drift from preview/export
  - Preserved privacy defaults (public endpoint still omits user email/phone/city/state)
metrics:
  completed_date: "2026-03-05"
---

# Quick Task 15: Fix Public Resume Content/Formatting Mismatch

## Overview

Fixed public resume link and download output so they render actual selected resume content instead of only section titles.

## What Was Done

1. Updated `GET /public/resumes/:slug` to return public-safe content sets:
   - bullets, workHistory (with bullets), projects, skills, education, training
   - existing resume metadata/sections and `user.fullName`
2. Updated `PublicResumeView` page rendering to use `buildResumeRenderModel` and display section content (bullets, work history, projects, skills, education, training).
3. Updated public PDF download to use `ResumePDF` so download output follows the same render path as export.
4. Added regression tests for controller payload selection and public section content rendering.

## Verification

- `npm test --prefix server -- --runInBand server/src/resumes/public-resumes.controller.spec.ts`
- `npm run test:run --prefix client -- PublicResumeView.test.tsx`
- `npm run lint:ci`
- `npm run test:ci`
