---
phase: quick
plan: 18
subsystem: server
tags: [bugfix, resumes, validation, export]
dependency_graph:
  requires: []
  provides: [resume-api-validation-fix]
  affects: [resume-export-save-flow]
tech_stack:
  added: [class-validator]
  patterns: [class-validator-dto, validation-pipe-integration]
key_files:
  modified:
    - server/src/resumes/resumes.dto.ts
    - server/src/resumes/__tests__/resumes.validation-pipe.spec.ts
decisions:
  - Converted resumes DTOs from Zod-based (createZodDto) to class-validator decorators for compatibility with NestJS ValidationPipe
  - Added nested ResumeSectionDto class for proper nested array validation
  - Simplified validation (removed array length constraints that were incorrectly using @Max decorator)
metrics:
  completed_date: "2026-03-06"
---

# Quick Task 18: Fix Resume Export API 400 Error

## Overview

Fixed the 400 validation failure (`property name should not exist`) that occurred during resume export/save flow when calling `POST /resumes` or `PUT /resumes/:id`.

## Root Cause

The resumes DTOs were using `createZodDto` from nestjs-zod to generate DTOs from Zod schemas. However, this approach was incompatible with NestJS's global `ValidationPipe` which has `whitelist: true` and `forbidNonWhitelisted: true` settings. The Zod-based DTOs didn't properly expose metadata that the ValidationPipe needs to determine which properties are whitelisted, causing spurious validation errors.

## Solution

Converted the resumes DTOs from Zod-based to class-validator decorators:

1. **CreateResumeDto**: Added class-validator decorators (@IsString, @MaxLength, @IsOptional, etc.)
2. **UpdateResumeDto**: Similar decorators with nullable support for jobId
3. **ResumeSectionDto**: New nested DTO for section validation with @ValidateNested
4. **TogglePublicVisibilityDto**: Simple boolean validation

## Verification

- `npm run lint:ci` passes
- `npm run test:ci` passes (194 tests)

## Files Modified

- `server/src/resumes/resumes.dto.ts` - Converted to class-validator
- `server/src/resumes/__tests__/resumes.validation-pipe.spec.ts` - Updated tests
