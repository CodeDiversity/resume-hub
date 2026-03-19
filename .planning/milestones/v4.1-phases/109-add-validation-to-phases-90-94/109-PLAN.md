---
phase: 109
plan: 01
slug: add-validation-to-phases-90-94
status: draft
type: execute
wave: 1
depends_on: []
files_modified:
  - .planning/phases/91-auth-forms-validation/91-VALIDATION.md
  - .planning/phases/92-resume-builder-forms-validation/92-VALIDATION.md
  - .planning/phases/93-application-tracking-forms-validation/93-VALIDATION.md
  - .planning/phases/94-bullet-profile-forms-validation/94-VALIDATION.md
autonomous: true
requirements:
  - Tech debt from v3.12 audit
must_haves:
  truths:
    - "Phase 91 has Nyquist-compliant VALIDATION.md with AUTHV-01 through AUTHV-07 mapped"
    - "Phase 92 has Nyquist-compliant VALIDATION.md with RESMV-01 through RESMV-12 mapped"
    - "Phase 93 has Nyquist-compliant VALIDATION.md with APPV-01 through APPV-09 mapped"
    - "Phase 94 has Nyquist-compliant VALIDATION.md with BLTV-01 through BLTV-03 and PROFV-01 through PROFV-04 mapped"
  artifacts:
    - path: ".planning/phases/91-auth-forms-validation/91-VALIDATION.md"
      provides: "Validation strategy for auth forms (AUTHV-01 to AUTHV-07)"
    - path: ".planning/phases/92-resume-builder-forms-validation/92-VALIDATION.md"
      provides: "Validation strategy for resume builder forms (RESMV-01 to RESMV-12)"
    - path: ".planning/phases/93-application-tracking-forms-validation/93-VALIDATION.md"
      provides: "Validation strategy for application tracking forms (APPV-01 to APPV-09)"
    - path: ".planning/phases/94-bullet-profile-forms-validation/94-VALIDATION.md"
      provides: "Validation strategy for bullet/profile forms (BLTV-01 to BLTV-03, PROFV-01 to PROFV-04)"
  key_links:
    - from: "91-VALIDATION.md"
      to: "shared/src/forms/auth.schema.ts"
      via: "AUTHV-01 through AUTHV-07"
    - from: "92-VALIDATION.md"
      to: "shared/src/forms/resume.schema.ts"
      via: "RESMV-01 through RESMV-12"
    - from: "93-VALIDATION.md"
      to: "shared/src/forms/application-tracking.schema.ts"
      via: "APPV-01 through APPV-09"
    - from: "94-VALIDATION.md"
      to: "shared/src/forms/bullet.schema.ts, profile.schema.ts"
      via: "BLTV-01 through BLTV-03, PROFV-01 through PROFV-04"
---

<objective>
Create VALIDATION.md files for phases 91, 92, 93, and 94 using the template from phase 90. Each VALIDATION.md maps existing requirements (AUTHV-*, RESMV-*, APPV-*, BLTV-*, PROFV-*) to test tasks using Jest 29.x (server/shared) and Vitest 4.x (client) infrastructure.
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
@/Users/michaelrobert/.claude/get-shit-done/templates/VALIDATION.md
</execution_context>

<context>
@.planning/phases/90-shared-validation-infrastructure/90-VALIDATION.md
@.planning/phases/91-auth-forms-validation/91-PLAN.md
@.planning/phases/92-resume-builder-forms-validation/92-VERIFICATION.md
@.planning/phases/93-application-tracking-forms-validation/93-VERIFICATION.md
@.planning/phases/94-bullet-profile-forms-validation/94-VERIFICATION.md
@.planning/REQUIREMENTS.md
</context>

<interfaces>
From shared/src/forms/auth.schema.ts (referenced by Phase 91):
```typescript
export const LoginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
}).strict();

export const RegisterSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).strict().refine(...);
```

From shared/src/forms/resume.schema.ts (referenced by Phase 92):
```typescript
export const WorkHistorySchema = z.object({ ... }); // dateRangeRefinement
export const ProjectSchema = z.object({ ... });
export const EducationSchema = z.object({ ... });
export const TrainingSchema = z.object({ ... });
```

From shared/src/forms/application-tracking.schema.ts (referenced by Phase 93):
```typescript
export const JobSchema = z.object({ company, title, jobUrl, dateFound });
export const ApplicationSchema = z.object({ jobId, resumeId, stage, appliedDate });
export const InterviewSchema = z.object({ applicationId, type, scheduledDate });
```

From shared/src/forms/bullet.schema.ts and profile.schema.ts (referenced by Phase 94):
```typescript
export const BulletSchema = z.object({ text: z.string().min(1).max(500), strength: z.number().min(1).max(5) });
export const ProfileSchema = z.object({ fullName, email, linkedInUrl, portfolioUrl });
```

Test Infrastructure (from Phase 90):
- Jest 29.x: server, shared packages
- Vitest 4.x: client package
- Config files: server/jest.config.js, shared/jest.config.js, client/vitest.config.ts
- Quick run: `npm run test -- --passWithNoTests` (server), `npm run test` (client)
- Full suite: `npm run test:ci` (root)
</interfaces>

<tasks>

<task type="auto">
  <name>Task 1: Create 91-VALIDATION.md for Auth Forms</name>
  <files>.planning/phases/91-auth-forms-validation/91-VALIDATION.md</files>
  <action>
Create 91-VALIDATION.md following the exact template format from 90-VALIDATION.md.

Use test infrastructure from phase 90 (Jest 29.x server/shared, Vitest 4.x client).

Map AUTHV-01 through AUTHV-07 to test tasks:
- AUTHV-01: Login validates required fields
- AUTHV-02: Login validates email format
- AUTHV-03: Login displays inline errors via MUI helperText
- AUTHV-04: Register validates required fields
- AUTHV-05: Register validates email format
- AUTHV-06: Register validates password strength (min 6 chars)
- AUTHV-07: Register displays inline errors via MUI helperText

Since forms are already implemented (per 91-PLAN.md), Wave 0 requirements should document existing test coverage or state "Existing infrastructure covers all phase requirements" if tests already exist.

Set nyquist_compliant: false initially in frontmatter.

Example Per-Task Verification Map entries:
| 91-01-01 | 01 | 1 | AUTHV-01 | unit | `npm test` shared | ✅ | ⬜ pending |
| 91-01-02 | 01 | 1 | AUTHV-02 | unit | `npm test` shared | ✅ | ⬜ pending |
| (etc. for all 7 requirements)
</action>
  <verify>File exists at .planning/phases/91-auth-forms-validation/91-VALIDATION.md with valid frontmatter (phase: 91, nyquist_compliant: false) and all AUTHV requirements mapped in Per-Task Verification Map</verify>
  <done>91-VALIDATION.md created with AUTHV-01 through AUTHV-07 mapped to test tasks</done>
</task>

<task type="auto">
  <name>Task 2: Create 92-VALIDATION.md for Resume Builder Forms</name>
  <files>.planning/phases/92-resume-builder-forms-validation/92-VALIDATION.md</files>
  <action>
Create 92-VALIDATION.md following the exact template format from 90-VALIDATION.md.

Use test infrastructure from phase 90 (Jest 29.x server/shared, Vitest 4.x client).

Map RESMV-01 through RESMV-12 to test tasks:
- RESMV-01: WorkHistoryForm validates required fields
- RESMV-02: WorkHistoryForm date range validation
- RESMV-03: WorkHistoryForm MUI helperText displays errors
- RESMV-04: ProjectForm validates required fields
- RESMV-05: ProjectForm date range validation
- RESMV-06: ProjectForm MUI helperText displays errors
- RESMV-07: EducationForm validates required fields
- RESMV-08: EducationForm date range validation
- RESMV-09: EducationForm MUI helperText displays errors
- RESMV-10: TrainingForm validates required fields
- RESMV-11: TrainingForm date format validation
- RESMV-12: TrainingForm MUI helperText displays errors

Since forms are already implemented and verified (per 92-VERIFICATION.md), Wave 0 should document existing test coverage or state "Existing infrastructure covers all phase requirements".

Set nyquist_compliant: false initially in frontmatter.
</action>
  <verify>File exists at .planning/phases/92-resume-builder-forms-validation/92-VALIDATION.md with valid frontmatter and all RESMV requirements mapped</verify>
  <done>92-VALIDATION.md created with RESMV-01 through RESMV-12 mapped to test tasks</done>
</task>

<task type="auto">
  <name>Task 3: Create 93-VALIDATION.md for Application Tracking Forms</name>
  <files>.planning/phases/93-application-tracking-forms-validation/93-VALIDATION.md</files>
  <action>
Create 93-VALIDATION.md following the exact template format from 90-VALIDATION.md.

Use test infrastructure from phase 90 (Jest 29.x server/shared, Vitest 4.x client).

Map APPV-01 through APPV-09 to test tasks:
- APPV-01: JobForm company required
- APPV-02: JobForm title required
- APPV-03: JobForm dateFound required
- APPV-04: JobForm URL format validation
- APPV-05: ApplicationForm jobId required
- APPV-06: ApplicationForm resumeId optional
- APPV-07: ApplicationForm stage required enum
- APPV-08: InterviewForm applicationId required (NOTE: gap found in verification - not wired)
- APPV-09: InterviewForm date format validation

Note from 93-VERIFICATION.md: Gap found - InterviewForm applicationId not wired to form, and validation mode uses 'onBlur' instead of 'all'. Document these as Wave 0 requirements or note in gaps.

Set nyquist_compliant: false initially in frontmatter.
</action>
  <verify>File exists at .planning/phases/93-application-tracking-forms-validation/93-VALIDATION.md with valid frontmatter and all APPV requirements mapped</verify>
  <done>93-VALIDATION.md created with APPV-01 through APPV-09 mapped to test tasks</done>
</task>

<task type="auto">
  <name>Task 4: Create 94-VALIDATION.md for Bullet/Profile Forms</name>
  <files>.planning/phases/94-bullet-profile-forms-validation/94-VALIDATION.md</files>
  <action>
Create 94-VALIDATION.md following the exact template format from 90-VALIDATION.md.

Use test infrastructure from phase 90 (Jest 29.x server/shared, Vitest 4.x client).

Map BLTV-01 through BLTV-03 and PROFV-01 through PROFV-04 to test tasks:
- BLTV-01: Bullet text required (max 500 chars, strength 1-5)
- BLTV-02: Bullet text max 500 chars
- BLTV-03: Bullet strength 1-5
- PROFV-01: Profile fullName required
- PROFV-02: Profile email format validation
- PROFV-03: Profile linkedInUrl URL validation
- PROFV-04: Profile portfolioUrl URL validation

Since forms are already implemented and verified (per 94-VERIFICATION.md with 8/8 must-haves), Wave 0 should document existing test coverage or state "Existing infrastructure covers all phase requirements".

Set nyquist_compliant: false initially in frontmatter.
</action>
  <verify>File exists at .planning/phases/94-bullet-profile-forms-validation/94-VALIDATION.md with valid frontmatter and all BLTV/PROFV requirements mapped</verify>
  <done>94-VALIDATION.md created with BLTV-01 through BLTV-03 and PROFV-01 through PROFV-04 mapped to test tasks</done>
</task>

</tasks>

<verification>
- All 4 VALIDATION.md files exist at correct paths
- Each has valid frontmatter (phase number, nyquist_compliant: false, status: draft)
- Each Per-Task Verification Map has all requirements listed
- Each uses correct test infrastructure (Jest 29.x server/shared, Vitest 4.x client)
</verification>

<success_criteria>
- 91-VALIDATION.md created with AUTHV-01 through AUTHV-07 mapped
- 92-VALIDATION.md created with RESMV-01 through RESMV-12 mapped
- 93-VALIDATION.md created with APPV-01 through APPV-09 mapped
- 94-VALIDATION.md created with BLTV-01 through BLTV-03 and PROFV-01 through PROFV-04 mapped
- All files follow the exact template format from phase 90
</success_criteria>

<output>
After completion, create `.planning/phases/109-add-validation-to-phases-90-94/109-SUMMARY.md`
</output>
