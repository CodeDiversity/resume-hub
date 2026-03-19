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

- [ ] **PR-06**: POST /auth/forgot-password accepts email, generates token
- [ ] **PR-07**: POST /auth/reset-password validates token, updates password
- [ ] **PR-08**: Generic response returned to prevent email enumeration
- [ ] **PR-09**: Rate limit forgot-password endpoint (max 3 requests per hour per IP)

### Frontend

- [ ] **PR-10**: User can access /forgot-password page without authentication
- [ ] **PR-11**: User can access /reset-password/:token page with valid token
- [ ] **PR-12**: User can submit email to request password reset
- [ ] **PR-13**: User can set new password with valid token
- [ ] **PR-14**: Invalid/expired token shows appropriate error
- [ ] **PR-15**: "Forgot Password?" link on LoginForm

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
| PR-01 through PR-15 | Phase 1 | In Progress |

**Coverage:**
- v4.1 requirements: 4 total
- Mapped to phases: 4
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-18*
*Last updated: 2026-03-18 after v4.1 requirements defined*
