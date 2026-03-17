# Requirements: Resume Hub v3.14

**Defined:** 2026-03-16
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

### Infrastructure (E2E)

- [x] **E2E-01**: Playwright E2E config file (`playwright.e2e.config.ts`) with webServer for client and backend
- [x] **E2E-02**: Test fixtures for authentication (storageState helper)
- [x] **E2E-03**: Test fixtures for database setup/teardown
- [x] **E2E-04**: npm scripts added: `test:e2e`, `test:e2e:ui`, `test:e2e:headed`
- [x] **E2E-05**: TEST_DATABASE_URL environment variable documented in `.env.example`

### Authentication (AUTH)

- [x] **AUTH-01**: User can register with email and password
- [x] **AUTH-02**: User receives confirmation after successful registration
- [x] **AUTH-03**: User can login with valid credentials
- [x] **AUTH-04**: User sees error message with invalid credentials
- [x] **AUTH-05**: User can logout and session is terminated

### Resume (RES)

- [x] **RES-01**: User can create a new resume through the builder wizard
- [x] **RES-02**: Created resume appears in user's resume list

### Export (EXP)

- [x] **EXP-01**: User can export resume as PDF
- [x] **EXP-02**: PDF download is triggered successfully

## v2 Requirements

### Resume (RES)

- **RES-03**: User can edit an existing resume
- **RES-04**: User can delete a resume with confirmation

### CI Integration

- **CI-01**: GitHub Actions workflow runs E2E tests on PRs
- **CI-02**: Test database service configured in CI

## Out of Scope

| Feature | Reason |
|---------|--------|
| CI Integration | Deferred to v3.15 - user requested skip |
| Edit Resume flow | Lower priority, core flows covered |
| Delete Resume flow | Lower priority, core flows covered |
| Multi-browser testing | Chrome-only for v3.14 |
| Visual regression testing | Already exists in `tests/visual/` |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| E2E-01 | Phase 99 | Complete |
| E2E-02 | Phase 99 | Complete |
| E2E-03 | Phase 99 | Complete |
| E2E-04 | Phase 99 | Complete |
| E2E-05 | Phase 99 | Complete |
| AUTH-01 | Phase 100 | Complete |
| AUTH-02 | Phase 100 | Complete |
| AUTH-03 | Phase 100 | Complete |
| AUTH-04 | Phase 100 | Complete |
| AUTH-05 | Phase 100 | Complete |
| RES-01 | Phase 101 | Complete |
| RES-02 | Phase 101 | Complete |
| EXP-01 | Phase 101 | Complete |
| EXP-02 | Phase 101 | Complete |

**Coverage:**
- v1 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0 ✓

---

*Requirements defined: 2026-03-16*
*Last updated: 2026-03-16 after roadmap created*
