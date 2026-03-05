---
phase: 43-account-settings
plan: "01"
subsystem: backend
tags:
  - users
  - email-change
  - settings
  - security
dependency_graph:
  requires:
    - JWT authentication
    - bcrypt password hashing
    - Prisma ORM
  provides:
    - PATCH /users/me/email endpoint
    - UpdateEmailDto validation
    - updateEmail service method
  affects:
    - frontend email change UI (future)
    - auth state refresh (future)
tech_stack:
  added:
    - bcryptjs (existing usage)
  patterns:
    - DTO validation with class-validator
    - Password verification via bcrypt.compare
    - Conflict-based duplicate email handling
key_files:
  created:
    - server/src/users/dto/update-email.dto.ts
  modified:
    - server/src/users/users.controller.ts
    - server/src/users/users.service.ts
    - server/src/users/__tests__/users.controller.spec.ts
    - server/src/users/__tests__/users.service.spec.ts
decisions:
  - Used bcrypt.compare for currentPassword verification (consistent with auth service)
  - Throws ConflictException on duplicate email (Prisma constraint)
  - Returns safe user payload without password fields
metrics:
  duration: 2m
  completed_date: "2026-03-04"
---

# Phase 43 Plan 01: Email Change Backend Summary

## Objective
Deliver SETTINGS-01 backend contract only: secure server-side semantics for the email-change flow.

## What Was Built

### Task 1: Email-Change DTO and Controller Endpoint
- Created `UpdateEmailDto` with validation for `newEmail` (email format) and `currentPassword` (8+ chars, mixed case, number)
- Added `PATCH /users/me/email` route in users controller with JwtAuthGuard
- Extended controller tests with success and validation error cases

### Task 2: Secure Email Mutation Service
- Implemented `updateEmail` method in UsersService with:
  - bcrypt password verification against persisted hash
  - UnauthorizedException for incorrect current password
  - ConflictException for duplicate email (excluding current user)
  - Atomic email update returning safe user payload
- Added service tests for success, wrong-password, duplicate-email, and missing-user scenarios

## Verification

All tests pass:
```
cd server && npm run test -- --runInBand users/__tests__/users.service.spec.ts users/__tests__/users.controller.spec.ts
```
- 13 tests passed (5 controller, 8 service)

## Success Criteria Met

- [x] Email update endpoint requires current-password confirmation for each save action
- [x] Wrong current password produces deterministic unauthorized response
- [x] Duplicate email produces deterministic conflict response
- [x] Successful email update persists and returns safe updated user data
- [x] Backend tests passing

## Deviation Documentation

**None** - Plan executed exactly as written.

## Self-Check

- [x] Created files exist: update-email.dto.ts
- [x] Commit exists: da84013b
- [x] Tests pass
