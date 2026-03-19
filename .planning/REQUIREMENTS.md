# Requirements: Resume Hub

**Defined:** 2026-03-18
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v4.1 Requirements

Requirements for v4.1 Legal Pages milestone.

### Legal

- [x] **LEG-01**: Privacy Policy page renders at /privacy with appropriate content
- [x] **LEG-02**: Terms of Service page renders at /terms with appropriate content

### Integration

- [x] **LEG-03**: Both pages are linked from the app footer
- [x] **LEG-04**: Pages are accessible without authentication (public routes)

## v3.12 Requirements (Complete)

Requirements from v3.12 Form Validation milestone (shipped 2026-03-16).

### Resume Builder Forms

- [x] **RESMV-01**: WorkHistoryForm validates required fields
- [x] **RESMV-02**: WorkHistoryForm date range validation
- [x] **RESMV-03**: WorkHistoryForm MUI helperText displays errors
- [x] **RESMV-04**: ProjectForm validates required fields
- [x] **RESMV-05**: ProjectForm date range validation
- [x] **RESMV-06**: ProjectForm MUI helperText displays errors
- [x] **RESMV-07**: EducationForm validates required fields
- [x] **RESMV-08**: EducationForm date range validation
- [x] **RESMV-09**: EducationForm MUI helperText displays errors
- [x] **RESMV-10**: TrainingForm validates required fields
- [x] **RESMV-11**: TrainingForm date format validation
- [x] **RESMV-12**: TrainingForm MUI helperText displays errors

### Bullet/Profile Forms

- [x] **BLTV-01**: Bullet text required (max 500 chars, strength 1-5)
- [x] **BLTV-02**: Bullet text max 500 chars
- [x] **BLTV-03**: Bullet strength 1-5
- [x] **PROFV-01**: Profile fullName required
- [x] **PROFV-02**: Profile email format validation
- [x] **PROFV-03**: Profile linkedInUrl URL validation
- [x] **PROFV-04**: Profile portfolioUrl URL validation

### Auth Forms

- [x] **AUTHV-01**: Login validates required fields
- [x] **AUTHV-02**: Login validates email format
- [x] **AUTHV-03**: Login displays inline errors
- [x] **AUTHV-04**: Register validates required fields
- [x] **AUTHV-05**: Register validates email format
- [x] **AUTHV-06**: Register validates password strength (min 6 chars)
- [x] **AUTHV-07**: Register displays inline errors

### Application Tracking

- [x] **APPV-01** through **APPV-07**: Application form validation
- [x] **APPV-08**: InterviewForm applicationId wired to form defaultValues
- [x] **APPV-09**: Application form proper error display

## v4.0 Requirements (Complete)

### Job Import

- [x] **JIMP-01**: User can paste job description into textarea — v4.0
- [x] **JIMP-02**: System extracts structured fields (title, company, location, remote) — v4.0
- [x] **JIMP-03**: Keywords extracted for resume tailoring — v4.0
- [x] **JIMP-04**: Review UI with confidence badges — v4.0
- [x] **JIMP-05**: User can edit extracted fields before saving — v4.0
- [x] **JIMP-06**: Original job description preserved in job record — v4.0
- [x] **JIMP-07**: AI-assisted extraction available when AI enabled — v4.0
- [x] **JIMP-08**: Works without AI features enabled — v4.0
- [x] **JIMP-09**: Import from Description option in Jobs page — v4.0

### Integration

- [x] **INT-01**: Imported job data pre-fills JobForm — v4.0
- [x] **INT-02**: Keywords visible on job cards for resume tailoring — v4.0

### Quality

- [x] **QUAL-01**: Input sanitized before parsing — v4.0
- [x] **QUAL-02**: Error messages for invalid input — v4.0
- [x] **QUAL-03**: Low-confidence fields default to empty — v4.0

## Password Reset (v4.2)

Requirements for Feature 95 - Password Reset Flow.

### Data Model

- [ ] **PR-01**: User can request password reset by entering email
- [ ] **PR-02**: PasswordResetToken stored in database with hashed token
- [ ] **PR-03**: Token expires after 1 hour
- [ ] **PR-04**: Token can only be used once
- [ ] **PR-05**: User password updated and passwordChangedAt recorded

### API

- [x] **PR-06**: POST /auth/forgot-password accepts email, generates token
- [x] **PR-07**: POST /auth/reset-password validates token, updates password
- [x] **PR-08**: Generic response returned to prevent email enumeration
- [x] **PR-09**: Rate limit forgot-password endpoint (max 3 requests per hour per IP)

### Frontend

- [x] **PR-10**: User can access /forgot-password page without authentication
- [x] **PR-11**: User can access /reset-password/:token page with valid token
- [x] **PR-12**: User can submit email to request password reset
- [x] **PR-13**: User can set new password with valid token
- [x] **PR-14**: Invalid/expired token shows appropriate error
- [x] **PR-15**: "Forgot Password?" link on LoginForm

## Out of Scope

| Feature | Reason |
|---------|--------|
| Password Reset Flow | Quality warning, not blocker for launch |
| Custom README | Documentation improvement |
| Deployment Config | Can be added later |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| LEG-01 | Phase 106 | Complete |
| LEG-02 | Phase 106 | Complete |
| LEG-03 | Phase 106 | Complete |
| LEG-04 | Phase 106 | Complete |
| RESMV-01 to RESMV-12 | Phase 92 | Complete |
| BLTV-01 to BLTV-03 | Phase 94 | Complete |
| PROFV-01 to PROFV-04 | Phase 94 | Complete |
| AUTHV-01 to AUTHV-07 | Phase 95 | Complete |
| APPV-01 to APPV-09 | Phase 93 | Complete |
| PR-01 | Phase 01-pm-feature-95 | In Progress |
| PR-02 | Phase 01-pm-feature-95 | In Progress |
| PR-03 | Phase 01-pm-feature-95 | In Progress |
| PR-04 | Phase 01-pm-feature-95 | In Progress |
| PR-05 | Phase 01-pm-feature-95 | In Progress |
| PR-06 | Phase 01-pm-feature-95 | Complete |
| PR-07 | Phase 01-pm-feature-95 | Complete |
| PR-08 | Phase 01-pm-feature-95 | Complete |
| PR-09 | Phase 01-pm-feature-95 | Complete |
| PR-10 | Phase 01-pm-feature-95 | In Progress |
| PR-11 | Phase 01-pm-feature-95 | In Progress |
| PR-12 | Phase 01-pm-feature-95 | In Progress |
| PR-13 | Phase 01-pm-feature-95 | In Progress |
| PR-14 | Phase 01-pm-feature-95 | In Progress |
| PR-15 | Phase 01-pm-feature-95 | Complete |

**Coverage:**
- v4.1 requirements: 4 total
- v3.12 requirements: 26 total
- Mapped to phases: 30
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-18*
*Last updated: 2026-03-19 after v3.12 gap closure phases added*
