---
phase: quick
plan: 13
subsystem: server
tags: [bugfix, resumes, validation, export]
dependency_graph:
  requires: []
  provides: [resume-create-validation-compatibility]
  affects: [resume-export-save-flow]
tech_stack:
  added: []
  patterns: [class-validator-dto-alignment, validation-pipe-regression-test]
key_files:
  created:
    - server/src/resumes/__tests__/resumes.validation-pipe.spec.ts
  modified:
    - server/src/resumes/resumes.dto.ts
decisions:
  - Replaced `createZodDto` resumes DTOs with explicit class-validator DTOs to align with global ValidationPipe `whitelist + forbidNonWhitelisted`
  - Preserved nullable update semantics (`jobId`, `publicSlug`) via `ValidateIf`
  - Aligned `UpdateResumeDto.isPublic` to required boolean typing (default `false`) to match shared DTO type expected by service signatures
  - Added a regression test that validates `name` is accepted while unknown properties are still rejected
  - Removed the unused global `ZodValidationPipe` so request validation is handled by a single deterministic pipe
metrics:
  completed_date: "2026-03-05"
---

# Quick Task 13: Fix `POST /resumes` 400 "property name should not exist"

## Overview

Fixed resume export/save failure where `POST /resumes` rejected a valid payload containing `name`.

## What Was Done

1. Updated `server/src/resumes/resumes.dto.ts` to class-validator DTO classes compatible with the global `ValidationPipe` settings.
2. Kept existing API contract semantics, including nested `sections` validation and nullable update fields.
3. Added `server/src/resumes/__tests__/resumes.validation-pipe.spec.ts` to cover:
   - valid create payload with `name` (accepted)
   - unknown fields (rejected)
4. Removed `ZodValidationPipe` from `server/src/main.ts` to avoid mixed global validation behavior.

## Verification

- `npm test --prefix server -- --runInBand server/src/resumes/__tests__/resumes.validation-pipe.spec.ts`
- `npm run lint:ci`
- `npm run test:ci`
