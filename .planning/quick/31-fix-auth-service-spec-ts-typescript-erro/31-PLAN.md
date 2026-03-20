---
phase: quick
plan: 31
type: execute
wave: 1
depends_on: []
files_modified:
  - /Users/michaelrobert/Documents/GitHub/resume-hub/server/src/auth/__tests__/auth.service.spec.ts
autonomous: true
requirements: []
must_haves:
  truths:
    - "auth.service.spec.ts has no TypeScript errors"
    - "register test calls include confirmPassword field"
  artifacts:
    - path: /Users/michaelrobert/Documents/GitHub/resume-hub/server/src/auth/__tests__/auth.service.spec.ts
      contains: confirmPassword
  key_links:
    - from: auth.service.spec.ts
      to: shared/src/forms/auth.schema.ts
      via: RegisterDto type
      pattern: confirmPassword.*password123
---

<objective>
Fix TypeScript errors in auth.service.spec.ts caused by missing confirmPassword field in register test calls.

Purpose: The RegisterSchema requires confirmPassword, but test calls only pass email and password.
Output: Fixed test file with confirmPassword added to register calls.
</objective>

<tasks>

<task type="auto">
  <name>Task 1: Add confirmPassword to register test calls</name>
  <files>/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/auth/__tests__/auth.service.spec.ts</files>
  <action>
Add confirmPassword field to both register test calls (lines 67-70 and 80-84) to match RegisterSchema. The confirmPassword value should match the password: 'password123'.

- Line 67-70: First register test - add confirmPassword: 'password123'
- Line 80-84: ConflictException test - add confirmPassword: 'password123'
  </action>
  <verify>
    <automated>npx tsc --noEmit server/src/auth/__tests__/auth.service.spec.ts 2>&1 | head -20</automated>
  </verify>
  <done>Both register test calls include confirmPassword field matching the password</done>
</task>

</tasks>

<verification>
TypeScript compilation passes with no errors related to missing confirmPassword field.
</verification>

<success_criteria>
auth.service.spec.ts compiles without TypeScript errors.
</success_criteria>

<output>
After completion, create .planning/quick/31-fix-auth-service-spec-ts-typescript-erro/31-SUMMARY.md
</output>
