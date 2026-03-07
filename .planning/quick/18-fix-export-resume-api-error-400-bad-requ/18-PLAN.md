---
phase: quick
plan: 18
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/hooks/useResumeBuilder.ts
  - client/src/features/resumes/utils/sectionMapping.ts
  - shared/src/resumes.schema.ts
autonomous: true
requirements:
  - BUGFIX-018
---

<objective>
Fix `POST /resumes` or `PUT /resumes/:id` 400 validation failure (`property name should not exist`) during resume export/save flow.

Purpose: Identify and fix the payload mismatch between client and backend validation.
Output: Resume save/export succeeds without 400 validation error.
</objective>

<tasks>

<task type="auto">
  <name>Task 1: Identify the exact payload causing the 400 error</name>
  <files>client/src/features/resumes/utils/sectionMapping.ts, client/src/features/resumes/hooks/useResumeBuilder.ts</files>
  <action>
    1. Review the mapDraftToResumePayload function to verify exact payload structure being sent
    2. Add temporary console.log in saveDraft to inspect the actual payload at runtime
    3. Compare payload properties against CreateResumeSchema and UpdateResumeSchema from shared/src/resumes.schema.ts
    4. Check if any extra/unexpected properties are being included (look for spread operators, optional chaining, etc.)
  </action>
  <verify>
    <automated>Run the resume builder flow and capture the actual API request payload being sent</automated>
  </verify>
  <done>Exact payload structure identified and mismatch found (if any)</done>
</task>

<task type="auto">
  <name>Task 2: Fix the payload or schema mismatch</name>
  <files>client/src/features/resumes/utils/sectionMapping.ts OR shared/src/resumes.schema.ts</files>
  <action>
    Based on Task 1 findings, either:
    - Remove unexpected properties from client payload in mapDraftToResumePayload
    - OR update the Zod schema to accept the property if it's a valid business requirement
    - Ensure payload matches schema exactly (no extra properties for .strict() schemas)
  </action>
  <verify>
    <automated>Retry resume save/export and verify 400 error is resolved</automated>
  </verify>
  <done>API returns success instead of 400 validation error</done>
</task>

<task type="auto">
  <name>Task 3: Full repository validation</name>
  <files>root</files>
  <action>Run mandatory project validation to ensure no lint or test regressions after fix.</action>
  <verify>
    <automated>npm run lint:ci</automated>
    <automated>npm run test:ci</automated>
  </verify>
  <done>Both CI-equivalent lint and test suites pass.</done>
</task>

</tasks>

<success_criteria>
- Resume save/export does not fail with 400 "property name should not exist"
- `npm run lint:ci` and `npm run test:ci` pass from repository root
</success_criteria>

<output>
After completion, create `.planning/quick/18-fix-export-resume-api-error-400-bad-requ/18-SUMMARY.md`
</output>
