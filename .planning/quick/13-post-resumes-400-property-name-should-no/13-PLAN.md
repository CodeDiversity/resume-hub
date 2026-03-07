---
phase: quick
plan: 13
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/**
  - server/src/**
  - server/src/**/__tests__/**
autonomous: true
requirements:
  - BUGFIX-013
---

<objective>
Fix `POST /resumes` 400 validation failure (`property name should not exist`) triggered during resume export.

Purpose: ensure export/create resume payload matches the backend contract exactly (no unexpected `name` field).
Output: exporting a resume no longer returns 400 due to unknown `name` property.
</objective>

<tasks>
<task type="auto">
  <name>Task 1: Trace and normalize export payload sent to POST /resumes</name>
  <files>client/src/**, server/src/**</files>
  <action>Identify where export flow builds the create-resume request body, confirm backend DTO/schema accepted fields, and update mapping so only contract-approved properties are sent (remove/rename `name` as required by API contract).</action>
  <verify>
    <automated>Targeted unit/integration test covering export/create request payload</automated>
  </verify>
  <done>Export request payload aligns with `POST /resumes` validation rules and does not include forbidden `name`.</done>
</task>

<task type="auto">
  <name>Task 2: Add regression coverage for the 400 "property name should not exist" path</name>
  <files>client/src/**/__tests__/** or server/src/**/__tests__/**</files>
  <action>Add/extend automated test(s) to exercise resume export/create flow and assert request succeeds without validation error when using the corrected payload shape.</action>
  <verify>
    <automated>Run affected test file(s)</automated>
  </verify>
  <done>Automated coverage fails if `name` is reintroduced into create-resume payload.</done>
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
- Exporting a resume does not fail with `POST /resumes` 400 "property name should not exist".
- Regression tests cover payload contract compliance for export/create flow.
- `npm run lint:ci` and `npm run test:ci` pass from repository root.
</success_criteria>

<output>
After completion, create `.planning/quick/13-post-resumes-400-property-name-should-no/13-SUMMARY.md`
</output>
