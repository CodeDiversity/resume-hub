# Requirements: Resume Hub v3.12

**Defined:** 2026-03-16
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Shared Validation

- [x] **FVAL-01**: Zod validation schemas exist in @resume-hub/shared for all validated forms
- [x] **FVAL-02**: Server uses shared Zod schemas for API validation instead of class-validator DTOs

### Authentication Forms

- [ ] **AUTHV-01**: Login form validates required fields (email, password) before submission
- [ ] **AUTHV-02**: Login form validates email format
- [ ] **AUTHV-03**: Login form displays inline errors via MUI helperText
- [ ] **AUTHV-04**: Register form validates required fields before submission
- [ ] **AUTHV-05**: Register form validates email format
- [ ] **AUTHV-06**: Register form validates password strength (min length)
- [ ] **AUTHV-07**: Register form displays inline errors via MUI helperText

### Resume Builder Forms

- [ ] **RESMV-01**: WorkHistoryForm validates required fields (company, title, startDate)
- [ ] **RESMV-02**: WorkHistoryForm validates date format and logical range (end >= start)
- [ ] **RESMV-03**: WorkHistoryForm displays inline errors via MUI helperText
- [ ] **RESMV-04**: ProjectForm validates required fields (name, description)
- [ ] **RESMV-05**: ProjectForm validates date format and logical range
- [ ] **RESMV-06**: ProjectForm displays inline errors via MUI helperText
- [ ] **RESMV-07**: EducationForm validates required fields (institution, degree, fieldOfStudy)
- [ ] **RESMV-08**: EducationForm validates date format and logical range
- [ ] **RESMV-09**: EducationForm displays inline errors via MUI helperText
- [ ] **RESMV-10**: TrainingForm validates required fields (name, provider)
- [ ] **RESMV-11**: TrainingForm validates date format
- [ ] **RESMV-12**: TrainingForm displays inline errors via MUI helperText

### Application Tracking Forms

- [x] **APPV-01**: JobForm validates required fields (company, title, applicationDate)
- [x] **APPV-02**: JobForm validates URL format for job posting link
- [x] **APPV-03**: JobForm displays inline errors via MUI helperText
- [x] **APPV-04**: ApplicationForm validates required fields (jobId, resumeId, stage)
- [x] **APPV-05**: ApplicationForm validates date format
- [x] **APPV-06**: ApplicationForm displays inline errors via MUI helperText
- [x] **APPV-07**: InterviewForm validates required fields (applicationId, date, type)
- [ ] **APPV-08**: InterviewForm validates date format
- [x] **APPV-09**: InterviewForm displays inline errors via MUI helperText

### Bullet Forms

- [ ] **BLTV-01**: BulletForm validates required fields (content)
- [ ] **BLTV-02**: BulletForm validates content length limits
- [ ] **BLTV-03**: BulletForm displays inline errors via MUI helperText

### Profile Forms

- [ ] **PROFV-01**: ProfilePage validates required fields (displayName)
- [ ] **PROFV-02**: ProfilePage validates email format
- [ ] **PROFV-03**: ProfilePage validates URL formats (LinkedIn, website)
- [ ] **PROFV-04**: ProfilePage displays inline errors via MUI helperText

### Cross-Cutting

- [x] **FVAL-03**: Form errors clear when user starts typing in the field
- [x] **FVAL-04**: Form shows all validation errors on submit (not just first error)
- [x] **FVAL-05**: Server returns structured validation errors that map to form fields

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Advanced Validation

- **FVAL-06**: Real-time validation with debounce (300-500ms delay)
- **FVAL-07**: Cross-field validation (date ranges, conditional requirements)
- **FVAL-08**: Custom per-field error messages

### Additional Forms

- **SETTV-01**: SettingsPage validation
- **QTNV-01**: QuestionsForm validation
- **EMAILV-01**: EmailForm validation
- **TMPLV-01**: BulletTemplateForm validation

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Auto-save with validation | Complex UX, defer to v2+ |
| Green checkmark valid indicators | Visual polish, not functional |
| Real-time validation without debounce | Causes UX issues |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FVAL-01 | Phase 90 | Complete |
| FVAL-02 | Phase 90 | Complete |
| FVAL-03 | Phase 90 | Complete |
| FVAL-04 | Phase 90 | Complete |
| FVAL-05 | Phase 90 | Complete |
| AUTHV-01 | Phase 95 (Gap Closure) | Pending |
| AUTHV-02 | Phase 95 (Gap Closure) | Pending |
| AUTHV-03 | Phase 95 (Gap Closure) | Pending |
| AUTHV-04 | Phase 95 (Gap Closure) | Pending |
| AUTHV-05 | Phase 95 (Gap Closure) | Pending |
| AUTHV-06 | Phase 95 (Gap Closure) | Pending |
| AUTHV-07 | Phase 95 (Gap Closure) | Pending |
| RESMV-01 | Phase 92 | Pending |
| RESMV-02 | Phase 92 | Pending |
| RESMV-03 | Phase 92 | Pending |
| RESMV-04 | Phase 92 | Pending |
| RESMV-05 | Phase 92 | Pending |
| RESMV-06 | Phase 92 | Pending |
| RESMV-07 | Phase 92 | Pending |
| RESMV-08 | Phase 92 | Pending |
| RESMV-09 | Phase 92 | Pending |
| RESMV-10 | Phase 92 | Pending |
| RESMV-11 | Phase 92 | Pending |
| RESMV-12 | Phase 92 | Pending |
| APPV-01 | Phase 93 | Complete |
| APPV-02 | Phase 93 | Complete |
| APPV-03 | Phase 93 | Complete |
| APPV-04 | Phase 93 | Complete |
| APPV-05 | Phase 93 | Complete |
| APPV-06 | Phase 93 | Complete |
| APPV-07 | Phase 93 | Complete |
| APPV-08 | Phase 96 (Gap Closure) | Pending |
| APPV-09 | Phase 93 | Complete |
| BLTV-01 | Phase 94 | Pending |
| BLTV-02 | Phase 94 | Pending |
| BLTV-03 | Phase 94 | Pending |
| PROFV-01 | Phase 94 | Pending |
| PROFV-02 | Phase 94 | Pending |
| PROFV-03 | Phase 94 | Pending |
| PROFV-04 | Phase 94 | Pending |

**Coverage:**
- v1 requirements: 41 total
- Mapped to phases: 41
- Unmapped: 0

---
*Requirements defined: 2026-03-16*
*Last updated: 2026-03-16 after v3.12 roadmap created*
