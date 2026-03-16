# Roadmap: Resume Hub

## Milestones

- [v3.12: Form Validation](#) (Planning)
- [v3.11: Resume Contact Header](milestones/v3.11-ROADMAP.md) (2026-03-16)
- [v3.10: AI Feature Flag](milestones/v3.10-ROADMAP.md) (2026-03-15)
- [v3.9: Global AI Bullet Rewrites](milestones/3.9-ROADMAP.md) (2026-03-14)
- [v3.8: AI & Resume Enhancement](milestones/v3.8-ROADMAP.md) (2026-03-13)
- [v3.7: Profile UX Refresh](milestones/v3.7-ROADMAP.md) (2026-03-13)
- [v3.6: Multiple Resume Templates](milestones/v3.6-ROADMAP.md) (2026-03-12)

## Phases

- [x] **Phase 90: Shared Validation Infrastructure** - Foundation for Zod schemas and cross-cutting validation
- [x] **Phase 91: Authentication Forms Validation** - Login and register form validation (completed 2026-03-16)
- [x] **Phase 92: Resume Builder Forms Validation** - Work history, project, education, training forms (completed 2026-03-16)
- [x] **Phase 93: Application Tracking Forms Validation** - Job, application, interview forms
- [x] **Phase 94: Bullet & Profile Forms Validation** - Bullet and profile page validation
- [x] **Phase 95: Phase 91 Verification** - Verify auth form validation (gap closure) (completed 2026-03-16)
- [x] **Phase 96: InterviewForm ApplicationId Wiring** - Wire applicationId to form (gap closure)
- [x] **Phase 97: Phone Format Validation** - Phone number validation with libphonenumber-js (completed 2026-03-16)

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 90 - Shared Validation Infrastructure | 3/3 + 1 gap | Complete | 2026-03-16 |
| 91 - Authentication Forms | 0/1 | Complete    | 2026-03-16 |
| 92 - Resume Builder Forms | 1/1 | Complete    | 2026-03-16 |
| 93 - Application Tracking Forms | 1/1 | Complete | 2026-03-16 |
| 94 - Bullet & Profile Forms | 1/1 | Complete    | 2026-03-16 |
| 95 - Phase 91 Verification | 1/1 | Complete    | 2026-03-16 |
| 96 - InterviewForm ApplicationId Wiring | 1/1 | Complete    | 2026-03-16 |
| 97 - Phone Format Validation | 1/1 | Complete    | 2026-03-16 |

---

## Phase Details

### Phase 90: Shared Validation Infrastructure
**Goal:** Create shared Zod validation schemas and infrastructure for all forms

**Depends on:** Nothing (first phase)

**Requirements:** FVAL-01, FVAL-02, FVAL-03, FVAL-04, FVAL-05

**Success Criteria** (what must be TRUE):
1. Zod validation schemas exist in @resume-hub/shared for all validated forms
2. Server uses shared Zod schemas for API validation instead of class-validator DTOs
3. Form errors clear when user starts typing in the field
4. Form shows all validation errors on submit (not just first error)
5. Server returns structured validation errors that map to form fields

**Plans:** 3/3 plans executed + 1 gap closure plan

Plans:
- [x] 90-01-PLAN.md — Create shared auth Zod schemas and install client dependencies
- [x] 90-02-PLAN.md — Migrate server auth endpoints to use ZodValidationPipe
- [x] 90-03-PLAN.md — Implement React Hook Form in Login/Register forms
- [ ] 90-04-PLAN.md — GAP CLOSURE: Fix validation mode and use shared schemas

---

### Phase 91: Authentication Forms Validation
**Goal:** Users see inline validation errors on login and register forms

**Depends on:** Phase 90

**Requirements:** AUTHV-01, AUTHV-02, AUTHV-03, AUTHV-04, AUTHV-05, AUTHV-06, AUTHV-07

**Success Criteria** (what must be TRUE):
1. Login form validates required fields (email, password) before submission
2. Login form validates email format
3. Login form displays inline errors via MUI helperText
4. Register form validates required fields before submission
5. Register form validates email format
6. Register form validates password strength (min length)
7. Register form displays inline errors via MUI helperText

**Plans:** 0/1 plans complete

---

### Phase 92: Resume Builder Forms Validation
**Goal:** Users see inline validation errors on all resume builder forms

**Depends on:** Phase 90

**Requirements:** RESMV-01, RESMV-02, RESMV-03, RESMV-04, RESMV-05, RESMV-06, RESMV-07, RESMV-08, RESMV-09, RESMV-10, RESMV-11, RESMV-12

**Success Criteria** (what must be TRUE):
1. WorkHistoryForm validates required fields (company, title, startDate) before submission
2. WorkHistoryForm validates date format and logical range (end >= start)
3. WorkHistoryForm displays inline errors via MUI helperText
4. ProjectForm validates required fields (name, description) before submission
5. ProjectForm validates date format and logical range
6. ProjectForm displays inline errors via MUI helperText
7. EducationForm validates required fields (institution, degree, fieldOfStudy) before submission
8. EducationForm validates date format and logical range
9. EducationForm displays inline errors via MUI helperText
10. TrainingForm validates required fields (name, provider) before submission
11. TrainingForm validates date format
12. TrainingForm displays inline errors via MUI helperText

**Plans:** 1/1 plans complete

Plans:
- [x] 92-01-PLAN.md — Add React Hook Form + zod validation to resume builder forms

---

### Phase 93: Application Tracking Forms Validation
**Goal:** Users see inline validation errors on job, application, and interview forms

**Depends on:** Phase 90

**Requirements:** APPV-01, APPV-02, APPV-03, APPV-04, APPV-05, APPV-06, APPV-07, APPV-08, APPV-09

**Success Criteria** (what must be TRUE):
1. JobForm validates required fields (company, title, applicationDate) before submission
2. JobForm validates URL format for job posting link
3. JobForm displays inline errors via MUI helperText
4. ApplicationForm validates required fields (jobId, resumeId, stage) before submission
5. ApplicationForm validates date format
6. ApplicationForm displays inline errors via MUI helperText
7. InterviewForm validates required fields (applicationId, date, type) before submission
8. InterviewForm validates date format
9. InterviewForm displays inline errors via MUI helperText

**Plans:** TBD

---

### Phase 94: Bullet & Profile Forms Validation
**Goal:** Users see inline validation errors on bullet and profile forms

**Depends on:** Phase 90

**Requirements:** BLTV-01, BLTV-02, BLTV-03, PROFV-01, PROFV-02, PROFV-03, PROFV-04

**Success Criteria** (what must be TRUE):
1. BulletForm validates required fields (content) before submission
2. BulletForm validates content length limits
3. BulletForm displays inline errors via MUI helperText
4. ProfilePage validates required fields (displayName) before submission
5. ProfilePage validates email format
6. ProfilePage validates URL formats (LinkedIn, website)
7. ProfilePage displays inline errors via MUI helperText

**Plans:** 1/1 plans complete

Plans:
- [x] 94-01-PLAN.md — Add React Hook Form + zod validation to BulletForm and ProfilePage

---

### Phase 95: Phase 91 Verification
**Goal:** Verify Phase 91 auth form validation works correctly

**Depends on:** Phase 91

**Requirements:** AUTHV-01, AUTHV-02, AUTHV-03, AUTHV-04, AUTHV-05, AUTHV-06, AUTHV-07

**Gap Closure:** Closes gaps from v3.12 audit
- AUTHV-01 to AUTHV-07: orphaned requirements (no VERIFICATION.md)
- Integration: Phase 91 → Phase 90

**Success Criteria** (what must be TRUE):
1. Login form validates required fields (email, password) before submission
2. Login form validates email format
3. Login form displays inline errors via MUI helperText
4. Register form validates required fields before submission
5. Register form validates email format
6. Register form validates password strength (min length)
7. Register form displays inline errors via MUI helperText

**Plans:** 1/1 plans complete

Plans:
- [x] 95-01-PLAN.md — Verify auth form validation (run tests, add missing tests, create VERIFICATION.md)

---

### Phase 96: InterviewForm ApplicationId Wiring
**Goal:** Wire applicationId prop to InterviewForm defaultValues

**Depends on:** Phase 93

**Requirements:** APPV-08

**Gap Closure:** Closes gaps from v3.12 audit
- APPV-08: unsatisfied requirement (form doesn't use applicationId prop)
- Flow: "Create Interview" broken at form submission

**Success Criteria** (what must be TRUE):
1. InterviewForm accepts applicationId prop
2. applicationId is used in form defaultValues when creating new interview
3. Form submits with correct applicationId value

**Plans:** 1/1 plans complete
- [x] 96-01-PLAN.md — Wire applicationId to InterviewForm defaultValues

### Phase 97: Phone Format Validation

**Goal:** Add phone format validation to ProfileSchema using libphonenumber-js
**Requirements:** PROFV-05
**Depends on:** Phase 96
**Plans:** 1/1 plans complete

Plans:
- [x] 97-01-PLAN.md — Add phone validation to ProfileSchema and tests

---

*Generated: 2026-03-16*
*Next: `/gsd:execute-phase 97`*
