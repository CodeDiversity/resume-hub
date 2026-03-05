---
phase: quick
plan: 14
subsystem: client
tags: [ux, resume-builder, skills, projects]
dependency_graph:
  requires: []
  provides: [in-flow-navigation-to-skills-projects]
  affects: [resume-builder-projects-step, resume-builder-skills-step]
tech_stack:
  added: []
  patterns: [in-context-management-links]
key_files:
  created: []
  modified:
    - client/src/features/resumes/components/build-resume/steps/ProjectsStep.tsx
    - client/src/features/resumes/components/build-resume/steps/SkillsStep.tsx
    - client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx
decisions:
  - Added direct management links in Projects and Skills resume-builder steps so users can add missing content without hunting through navigation
  - Opened links in a new tab to preserve in-progress builder context
  - Added workflow regression assertions for link presence and target href values
metrics:
  completed_date: "2026-03-05"
---

# Quick Task 14: Add Projects/Skills Entry Points in Resume Builder

## Overview

Users can now access Projects and Skills management directly from the corresponding Resume Builder steps.

## What Was Done

1. Added `Manage Projects` link button in the Projects step (`/projects`).
2. Added `Manage Skills` link button in the Skills step (`/skills`).
3. Set both links to open in a new tab to avoid losing builder progress.
4. Extended `BuildResumeWorkflow` test coverage to verify both links appear in the correct steps.

## Verification

- `npm run test:run --prefix client -- BuildResumeWorkflow.test.tsx`
- `npm run lint:ci`
- `npm run test:ci`
