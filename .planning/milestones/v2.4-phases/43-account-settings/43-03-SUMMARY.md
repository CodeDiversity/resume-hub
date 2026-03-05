---
phase: 43-account-settings
plan: "03"
subsystem: backend
tags:
  - users
  - password-change
  - settings
  - security
dependency_graph:
  requires:
    - JWT authentication
    - bcrypt password hashing
    - Prisma ORM
    - PATCH /users/me endpoint (from 43-01)
  provides:
    - PATCH /users/me/password endpoint
    - UpdatePasswordDto validation
    - updatePassword service method
    - Credential redaction in logs
  affects:
    - frontend password change UI (future)
    - forced-logout UX (future)
tech_stack:
  added:
    - bcryptjs (existing usage)
  patterns:
    - DTO validation with class-validator
    - Password verification via bcrypt.compare
    - Password hashing via bcrypt.hash
    - Sensitive field redaction in logging
key_files:
  created:
    - server/src/users/dto/update-password.dto.ts
  modified:
    - server/src/users/users.controller.ts
    - server/src/users/users.service.ts
    - server/src/users/__tests__/users.controller.spec.ts
    - server/src/users/__tests__/users.service.spec.ts
    - server/src/common/logging.interceptor.ts
decisions:
  - Used same password policy as email change for currentPassword
  - Enforced stricter policy for newPassword requiring special character
  - Reused BadRequestException for password confirmation mismatch
  - Created reusable sanitizeBody method in logging interceptor for sensitive field redaction
metrics:
  duration: 2m
  completed_date: "2026-03-05"
---

# Phase 43 Plan 03: Password Change Backend Summary

## Objective

Deliver SETTINGS-02 backend contract and security hardening.

Purpose: provide secure server-side password-change semantics and log redaction before frontend forced-logout UX wiring.
Output: authenticated `PATCH /users/me/password` endpoint with DTO policy enforcement, bcrypt verification/hash update, and backend tests.

## What Was Built

### Task 1: Password-Change DTO and Controller Endpoint

- Created `UpdatePasswordDto` with validation for:
  - `currentPassword`: 8+ chars, mixed case, number (same as email change)
  - `newPassword`: 8+ chars, mixed case, number, special character (@$!%*?&)
  - `newPasswordConfirmation`: must match newPassword
- Added `PATCH /users/me/password` route in users controller with JwtAuthGuard
- Extended controller tests with success and validation error cases

### Task 2: Secure Password Mutation Service

- Implemented `updatePassword` method in UsersService with:
  - bcrypt password verification against persisted hash
  - UnauthorizedException for incorrect current password
  - BadRequestException for password confirmation mismatch
  - Hashes and persists new password on success
  - Returns success message without exposing sensitive data
- Added service tests for success, wrong-password, confirmation-mismatch, and missing-user scenarios
- Updated logging interceptor with:
  - `sensitiveFields` array containing password-change fields
  - `sanitizeBody` method for consistent redaction
  - Now redacts: password, currentPassword, newPassword, newPasswordConfirmation

## Verification

All tests pass:
```
cd server && npm run test -- --runInBand users/__tests__/users.service.spec.ts users/__tests__/users.controller.spec.ts
```
- 19 tests passed (7 controller, 12 service)

## Success Criteria Met

- [x] Authenticated users can change password only by providing current password, new password, and confirm password
- [x] Minimum 8 + mixed-class password policy is enforced server-side
- [x] Wrong current password and validation failures are deterministic for UI mapping
- [x] Credential fields are redacted from server logs

## Deviation Documentation

**None** - Plan executed exactly as written.

## Self-Check

- [x] Created files exist: update-password.dto.ts
- [x] Commit exists: 2f01a72f
- [x] Tests pass
