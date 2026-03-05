---
phase: 43-account-settings
plan: 04
subsystem: account-settings
tags:
  - settings
  - password
  - auth
  - frontend
dependency_graph:
  requires:
    - 43-02
    - 43-03
  provides:
    - SETTINGS-02
  affects:
    - client/src/services/settings.ts
    - client/src/pages/SettingsPage.tsx
    - client/src/features/auth/authSlice.ts
tech_stack:
  added:
    - updatePassword service function
    - PasswordFormState/PasswordFormErrors types
    - password card component in SettingsPage
    - forced logout + redirect to /login on success
  patterns:
    - TDD approach: service tests first, then implementation
    - Field-level validation with inline error display
    - Client-side password policy enforcement
    - Backend error mapping to form fields
    - Explicit logout boundary with navigation
key_files:
  created:
    - client/src/pages/__tests__/SettingsPage.test.tsx (expanded)
  modified:
    - client/src/services/settings.ts
    - client/src/services/__tests__/settings.test.ts
    - client/src/pages/SettingsPage.tsx
decisions:
  - Used client-side password policy validation matching backend DTO requirements (uppercase, lowercase, number, special char)
  - Implemented forced logout + redirect to /login after password change success
  - Used duplicate label handling in tests (getAllByLabelText) for both email and password cards
  - Extended dirty-form detection to include password form fields
metrics:
  duration: ~14 minutes
  completed_date: "2026-03-05"
  tasks: 2
  files: 4
  commits: 2
  tests: 41
---

# Phase 43 Plan 04: Password Card UX with Forced Logout Summary

## Objective
Complete SETTINGS-02 frontend behavior on top of existing settings route/email card. Finish password-card UX with deterministic field-level validation/error handling and mandatory logout+redirect boundary after success.

## Implementation

### Task 1: Password Service (TDD)
- Added `updatePassword` function to `client/src/services/settings.ts`
- Implemented typed request/response contract matching backend DTO
- Added 5 service tests covering success, validation errors, and auth failures

### Task 2: Password Card UX
- Implemented password card with current/new/confirm password fields
- Added client-side validation for:
  - Empty fields (required validation)
  - Password mismatch (confirmation validation)
  - Password policy (8+ chars, uppercase, lowercase, number, special char)
- Backend errors mapped to field-level UI errors for retry-friendly UX
- Successful password change triggers:
  - Form clear
  - Success message display
  - Logout dispatch
  - Navigate to /login

## Test Coverage
- Service tests: 10 passing
- Page tests: 21 passing (password card + email regression)
- Auth slice tests: 10 passing
- Total: 41 tests passing

## Verification
Run: `cd client && npm run test:run -- src/services/__tests__/settings.test.ts src/pages/__tests__/SettingsPage.test.tsx src/features/auth/authSlice.test.ts`

## Deviations from Plan
None - plan executed exactly as written.

## Auth Gates
None encountered during execution.

## Self-Check: PASSED
- Files created/modified exist as claimed
- Commits exist and are valid
- All tests pass
