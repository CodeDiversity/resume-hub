---
phase: 90-shared-validation-infrastructure
verified: 2026-03-16T20:00:00Z
status: gaps_found
score: 2/5 must-haves verified
gaps:
  - truth: "Form errors clear when user starts typing in the field (FVAL-03)"
    status: failed
    reason: "Forms use mode: 'onBlur' which validates on blur, NOT on typing. Errors are NOT cleared when user starts typing - they are only cleared when field is blurred again."
    artifacts:
      - path: "client/src/features/auth/components/LoginForm.tsx"
        issue: "Uses mode: 'onBlur' - should be mode: 'onChange' or 'all' for FVAL-03"
      - path: "client/src/features/auth/components/RegisterForm.tsx"
        issue: "Uses mode: 'onBlur' - should be mode: 'onChange' or 'all' for FVAL-03"
    missing:
      - "Change mode to 'onChange' or 'all' to clear errors when user starts typing"
  - truth: "Form shows all validation errors on submit (FVAL-04)"
    status: failed
    reason: "With mode: 'onBlur', only fields that have been blurred will show errors on submit. Fields that haven't been touched won't show their validation errors."
    artifacts:
      - path: "client/src/features/auth/components/LoginForm.tsx"
        issue: "Uses mode: 'onBlur' - should use mode: 'all' to capture all errors on submit"
      - path: "client/src/features/auth/components/RegisterForm.tsx"
        issue: "Uses mode: 'onBlur' - should use mode: 'all' to capture all errors on submit"
    missing:
      - "Change mode to 'all' to show ALL validation errors on submit"
  - truth: "Client uses shared Zod schemas from @resume-hub/shared"
    status: failed
    reason: "Forms use local client/src/features/auth/schemas/auth.schema.ts instead of @shared/forms/auth.schema. This breaks the key link from plan and duplicates schema definitions."
    artifacts:
      - path: "client/src/features/auth/components/LoginForm.tsx"
        issue: "Imports from @/features/auth/schemas/auth.schema (local) instead of @shared/forms/auth.schema"
      - path: "client/src/features/auth/components/RegisterForm.tsx"
        issue: "Imports from @/features/auth/schemas/auth.schema (local) instead of @shared/forms/auth.schema"
    missing:
      - "Update imports to use @shared/forms/auth.schema"
      - "Remove duplicate local auth.schema.ts"
human_verification:
  - test: "Open LoginForm, enter invalid email, submit to see errors, then type in the email field"
    expected: "Errors should clear as user types (FVAL-03)"
    why_human: "Need to visually verify UI behavior - can't programmatically verify error clearing timing"
  - test: "Open RegisterForm with multiple invalid fields, submit without touching any fields"
    expected: "All validation errors should display (FVAL-04)"
    why_human: "Need to visually verify that ALL errors appear on submit, not just first error"
---

# Phase 90: Shared Validation Infrastructure Verification Report

**Phase Goal:** Shared validation infrastructure using Zod schemas
**Verified:** 2026-03-16
**Status:** gaps_found
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| #   | Truth   | Status     | Evidence       |
| --- | ------- | ---------- | -------------- |
| 1   | Zod validation schemas exist in @resume-hub/shared for all auth forms | VERIFIED | shared/src/forms/auth.schema.ts exports LoginSchema, RegisterSchema with type inference |
| 2   | Server uses shared Zod schemas for API validation | VERIFIED | auth.controller.ts imports LoginDto, RegisterDto from @shared/forms/auth.schema and uses ZodValidationPipe |
| 3   | Form errors clear when user starts typing in the field (FVAL-03) | FAILED | Forms use mode: 'onBlur' - errors NOT cleared on typing |
| 4   | Form shows all validation errors on submit (FVAL-04) | FAILED | mode: 'onBlur' only validates touched fields, not all fields |
| 5   | Server returns structured validation errors that map to form fields (FVAL-05) | VERIFIED | nestjs-zod ZodValidationPipe returns structured errors |

**Score:** 2/5 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| shared/src/forms/auth.schema.ts | LoginSchema, RegisterSchema exports | VERIFIED | Full Zod schemas with type inference |
| shared/src/forms/index.ts | Barrel export | VERIFIED | Re-exports auth schemas |
| client/package.json | react-hook-form, @hookform/resolvers | VERIFIED | Both dependencies installed |
| client/src/features/auth/components/LoginForm.tsx | React Hook Form + zodResolver | VERIFIED | Uses RHF but with wrong mode |
| client/src/features/auth/components/RegisterForm.tsx | React Hook Form + zodResolver | VERIFIED | Uses RHF but with wrong mode |
| client/src/features/auth/schemas/auth.schema.ts | Local Zod schemas | VERIFIED | Local copy - deviates from plan |
| server/src/auth/auth.controller.ts | ZodValidationPipe | VERIFIED | Uses ZodValidationPipe with shared DTOs |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| LoginForm.tsx | client/src/features/auth/schemas/auth.schema.ts | zodResolver(LoginSchema) | PARTIAL | Uses LOCAL schema instead of SHARED - breaks intended architecture |
| RegisterForm.tsx | client/src/features/auth/schemas/auth.schema.ts | zodResolver(RegisterSchema) | PARTIAL | Uses LOCAL schema instead of SHARED |
| auth.controller.ts | shared/src/forms/auth.schema.ts | ZodValidationPipe | WIRED | Correctly imports from @shared/forms/auth.schema |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| FVAL-01 | 90-01 | Zod validation schemas exist in @resume-hub/shared | VERIFIED | shared/src/forms/auth.schema.ts |
| FVAL-02 | 90-01, 90-02 | Server uses shared Zod schemas for API validation | VERIFIED | auth.controller.ts uses ZodValidationPipe |
| FVAL-03 | 90-03 | Form errors clear when user starts typing | FAILED | Uses mode: 'onBlur' - needs mode: 'onChange' |
| FVAL-04 | 90-03 | Form shows all validation errors on submit | FAILED | Uses mode: 'onBlur' - needs mode: 'all' |
| FVAL-05 | 90-02 | Server returns structured validation errors | VERIFIED | nestjs-zod ZodValidationPipe |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| None | - | - | - | No anti-patterns detected |

### Human Verification Required

1. **FVAL-03 - Error clearing on typing**
   - **Test:** Open LoginForm, enter invalid email, submit to see errors, then type in the email field
   - **Expected:** Errors should clear as user types
   - **Why human:** Need to visually verify UI behavior - can't programmatically verify error clearing timing

2. **FVAL-04 - Show all errors on submit**
   - **Test:** Open RegisterForm with multiple invalid fields, submit without touching any fields
   - **Expected:** All validation errors should display
   - **Why human:** Need to visually verify that ALL errors appear on submit

### Gaps Summary

**3 gaps blocking goal achievement:**

1. **FVAL-03 Not Implemented** - Forms use `mode: 'onBlur'` instead of `mode: 'onChange'` or `mode: 'all'`. Errors do NOT clear when user starts typing.

2. **FVAL-04 Not Properly Implemented** - Forms use `mode: 'onBlur'` instead of `mode: 'all'`. Not all validation errors show on submit - only touched fields show errors.

3. **Key Link Broken** - Client forms use local `client/src/features/auth/schemas/auth.schema.ts` instead of `@shared/forms/auth.schema`. This:
   - Breaks the plan's key link (LoginForm.tsx -> shared/src/forms/auth.schema.ts)
   - Creates duplicate schema definitions
   - Undermines the "shared validation infrastructure" goal

**Root cause:** The 90-03 plan chose `mode: 'onBlur'` for user experience (validate on blur = less intrusive), but this mode doesn't satisfy FVAL-03 and FVAL-04 requirements.

---

_Verified: 2026-03-16_
_Verifier: Claude (gsd-verifier)_
