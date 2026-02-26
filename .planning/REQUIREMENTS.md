# Requirements: Resume Hub v1.1

**Defined:** 2026-02-25
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

Requirements for v1.1 - V1 Completion. Each maps to roadmap phases.

### Navigation

- [ ] **NAV-01**: User can see breadcrumbs on job detail page (/jobs/:id)
- [ ] **NAV-02**: User can see breadcrumbs on resume builder page (/resumes/build)
- [ ] **NAV-03**: User can see breadcrumbs on bullet edit page (/bullets/:id)
- [ ] **NAV-04**: User can navigate back using breadcrumb links

### Loading States

- [x] **LOAD-01**: User sees skeleton loaders on Bullet Library page while loading
- [x] **LOAD-02**: User sees skeleton loaders on Jobs list page while loading
- [x] **LOAD-03**: User sees skeleton loaders on Applications page while loading
- [x] **LOAD-04**: User sees skeleton loaders on Resume Builder while loading

### Form Validation

- [x] **VAL-01**: User receives inline validation errors on login form (email format, password required)
- [x] **VAL-02**: User receives inline validation errors on registration form (email format, password match)
- [x] **VAL-03**: User receives inline validation errors on bullet creation form (content required, max length)
- [x] **VAL-04**: User receives inline validation errors on job creation form (company required, title required)
- [x] **VAL-05**: Validation errors display below field using MUI helperText

### Success Feedback

- [x] **SNACK-01**: User sees success snackbar after successful login
- [x] **SNACK-02**: User sees success snackbar after successful registration
- [x] **SNACK-03**: User sees success snackbar after bullet creation
- [x] **SNACK-04**: User sees success snackbar after job creation
- [x] **SNACK-05**: User sees success snackbar after resume save
- [x] **SNACK-06**: Snackbar auto-dismisses after 4 seconds

### Onboarding

- [x] **ONBOARD-01**: New user sees welcome screen after first login
- [x] **ONBOARD-02**: User can progress through 3-step onboarding (Welcome → Add Bullet → Add Job)
- [x] **ONBOARD-03**: User can skip onboarding at any time
- [x] **ONBOARD-04**: Onboarding stepper guides user to create first bullet
- [x] **ONBOARD-05**: Onboarding stepper guides user to add first job
- [x] **ONBOARD-06**: User is directed to dashboard after completing onboarding

### Error Handling

- [x] **ERR-01**: User sees error boundary UI when component crashes (not white screen)
- [x] **ERR-02**: User can retry from error boundary
- [x] **ERR-03**: Error boundary logs error details for debugging

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Navigation

- **NAV-05**: Persistent AppBar navigation shell with Dashboard, Bullets, Jobs, Applications, Resume links
- **NAV-06**: Mobile-responsive navigation with drawer

### Loading States

- **LOAD-05**: Inline loading indicators during form submissions

### Onboarding

- **ONBOARD-07**: Feature tour with tooltips highlighting key features
- **ONBOARD-08**: Onboarding analytics to track completion rates
- **ONBOARD-09**: Personalized recommendations based on user behavior

### Error Handling

- **ERR-04**: Global error boundary catching all uncaught errors

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| AppBar navigation shell | Defer to v2 - breadcrumbs sufficient for v1.1 |
| Mobile responsive drawer | Not needed for MVP - responsive layouts later |
| Keyboard shortcuts | Power user feature - add after user feedback |
| Auto-save drafts | Performance overhead - explicit save sufficient |
| Undo/delete with recovery | Complexity - hard delete acceptable for v1 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| NAV-01 | Phase 7 | Pending |
| NAV-02 | Phase 7 | Pending |
| NAV-03 | Phase 7 | Pending |
| NAV-04 | Phase 7 | Pending |
| LOAD-01 | Phase 6 | Complete |
| LOAD-02 | Phase 6 | Complete |
| LOAD-03 | Phase 6 | Complete |
| LOAD-04 | Phase 6 | Complete |
| VAL-01 | Phase 8 | Complete |
| VAL-02 | Phase 8 | Complete |
| VAL-03 | Phase 8 | Complete |
| VAL-04 | Phase 8 | Complete |
| VAL-05 | Phase 8 | Complete |
| SNACK-01 | Phase 10 | Complete |
| SNACK-02 | Phase 10 | Complete |
| SNACK-03 | Phase 10 | Complete |
| SNACK-04 | Phase 10 | Complete |
| SNACK-05 | Phase 10 | Complete |
| SNACK-06 | Phase 10 | Complete |
| ONBOARD-01 | Phase 9 | Complete |
| ONBOARD-02 | Phase 9 | Complete |
| ONBOARD-03 | Phase 9 | Complete |
| ONBOARD-04 | Phase 9 | Complete |
| ONBOARD-05 | Phase 9 | Complete |
| ONBOARD-06 | Phase 9 | Complete |
| ERR-01 | Phase 6 | Complete |
| ERR-02 | Phase 6 | Complete |
| ERR-03 | Phase 6 | Complete |

### Architecture

- [x] **ARCH-01**: Components organized by feature where each feature has its own directory with state + UI
- [x] **ARCH-02**: No duplicate feature presence - each feature exists in only one location
- [x] **ARCH-03**: Shared components (common/, forms/, ui/) clearly distinguished from feature components

**Traceability:**

| Requirement | Phase | Status |
|-------------|-------|--------|
| ARCH-01 | Phase 09.1.1 | Complete |
| ARCH-02 | Phase 09.1.1 | Complete |
| ARCH-03 | Phase 09.1.1 | Complete |

**Coverage:**
- v1 requirements: 27 total
- Architecture requirements: 3 total
- Mapped to phases: 30
- Unmapped: 0

---

*Requirements defined: 2026-02-25*
*Last updated: 2026-02-25 after v1.1 roadmap created*
