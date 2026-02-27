---
phase: quick
plan: 1
subsystem: server
tags: [bugfix, applications, validation]
dependency_graph:
  requires: []
  provides: [application-creation-validation]
  affects: [kanban-board]
tech_stack:
  added: []
  patterns: [ownership-validation]
key_files:
  created: []
  modified:
    - server/src/applications/applications.service.ts
decisions:
  - Used prisma.job.findFirst for ownership validation to handle both non-existent jobs and jobs owned by other users with a single query
metrics:
  duration_minutes: 1
  completed_date: "2026-02-26"
---

# Quick Task 1: Job Ownership Validation Summary

## Overview

Fixed 500 error when creating an application on the kanban board by adding job ownership validation to the application creation endpoint.

## What Was Done

Added ownership validation to the `create` method in ApplicationsService:

1. **Validation Query:** Added `prisma.job.findFirst({ where: { id: jobId, userId } })` to verify the job exists and belongs to the authenticated user
2. **Error Handling:** Throws `BadRequestException` with message "Job not found or does not belong to user" if validation fails
3. **Existing Behavior Preserved:** Maintained the `include: { job: true }` to return job data in the response

## Changes Made

| File | Change |
|------|--------|
| `server/src/applications/applications.service.ts` | Added job ownership validation in create() method |

## Verification

Manual testing required:
1. Start server: `cd server && npm run start:dev`
2. Create application with valid jobId owned by user - should return 201
3. Create application with non-existent jobId - should return 400
4. Create application with jobId owned by different user - should return 400

## Deviations from Plan

None - plan executed exactly as written.

## Commit

**b3c84c2f** - fix(quick-1): add job ownership validation to application creation
