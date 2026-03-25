---
phase: 128-cover-letter-integration-into-build-resume-flow
plan: "03"
subsystem: resume-builder
tags: [cover-letter-step, guidance, preview, save-flow]
dependency_graph:
  requires:
    - 128-01
    - 128-02
  provides:
    - builder-native CoverLetterStep
    - checkbox-driven include/skip flow
    - job-linked guidance and live preview
    - save-as-new template flow from builder
  affects:
    - BuildResumeWorkflow
    - cover-letter template library reuse
tech_stack:
  added: []
  patterns:
    - Builder step composes shared cover-letter primitives instead of reusing library dialog chrome
    - Save action creates a new template rather than mutating the source template in place
key_files:
  created:
    - client/src/features/resumes/components/build-resume/steps/__tests__/CoverLetterStep.test.tsx
  modified:
    - client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx
    - client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx
    - client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx
    - client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.a11y.test.tsx
decisions:
  - "Guidance is job-linked and non-generative; the step suggests themes and keywords but does not auto-write content"
  - "Saving from the builder creates a new template, preserving the source library template"
metrics:
  completed: "2026-03-22"
---

# Phase 128 Plan 03 Summary

## One-liner
Replaced the placeholder with a real builder-native `CoverLetterStep` that uses the shared editor and preview primitives, adds job-linked guidance, and saves the working copy as a new template.

## What Was Built

- The builder now has an explicit checkbox to include or skip cover-letter authoring.
- Users can start from an existing template, edit the structured letter blocks, and preview the personalized result inline.
- The step surfaces job-linked prompts from the selected job and shows static example guidance by category.
- Saving from the step creates a new template instead of silently overwriting the selected source template.

## Validation

- `cd client && npm run test:run -- CoverLetterStep --reporter=dot`
- `cd client && npm run test:run -- BuildResumeWorkflow BuildResumeWorkflow.a11y --reporter=dot`
- `cd client && npm run test:run -- TemplateFormDialog CoverLetterPreviewModal --reporter=dot`
- `cd client && npx eslint src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx src/features/resumes/components/build-resume/steps/__tests__/CoverLetterStep.test.tsx`

## Notes

- The step gracefully degrades when no job is selected by keeping authoring available but warning that prompts and preview personalization are reduced.
- Automatic application-linking remains out of scope for Phase 128.
