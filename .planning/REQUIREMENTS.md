# Requirements: Resume Hub

**Defined:** 2026-02-22
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

**Testing Standards:**
- Client: Vitest + React Testing Library
- Server: Jest
- Avoid `any` type - use proper TypeScript types
- All phases require test coverage

## v1 Requirements

### Phase 0: Validation

- [ ] **VAL-01**: Landing page with value proposition displayed
- [ ] **VAL-02**: Email capture form on landing page
- [ ] **VAL-03**: 3 capture questions (role seeking, volume of applications, current tool)
- [ ] **VAL-04**: Store captured emails with metadata

### Phase 1.1: Auth & Bullet Library - Testing

- [ ] **TEST-111-UT**: Server auth service unit tests (register, login, validate)
- [ ] **TEST-112-UT**: Client useAuth hook unit tests
- [ ] **TEST-113-IT**: Auth integration tests (register → login → access protected)
- [ ] **TEST-114-UT**: Bullets service unit tests (CRUD)
- [ ] **TEST-115-IT**: Bullet library integration (create → read → update → delete)

### Phase 1.2: Job Capture & JD Parser - Testing

- [ ] **TEST-121-UT**: Jobs service unit tests
- [ ] **TEST-122-IT**: Job CRUD integration tests
- [ ] **TEST-123-UT**: JD Parser service unit tests
- [ ] **TEST-124-IT**: JD parsing integration (paste JD → extract → score)

### Phase 1.3: Resume & Tracker - Testing

- [ ] **TEST-131-UT**: Resume service unit tests
- [ ] **TEST-132-IT**: Resume assembly integration (select bullets → reorder → preview)
- [ ] **TEST-133-UT**: Application service unit tests
- [ ] **TEST-134-IT**: Tracker integration (create app → update stage → view kanban)

### Authentication

- [ ] **AUTH-01**: User can sign up with email and password
- [ ] **AUTH-02**: User can log in and stay logged in across sessions
- [ ] **AUTH-03**: User can log out from any page
- [ ] **AUTH-04**: User session persists across browser refresh

### Bullet Library

- [ ] **BULL-01**: User can create new bullet points with structured fields
- [ ] **BULL-02**: User can edit existing bullets
- [ ] **BULL-03**: User can delete bullets
- [ ] **BULL-04**: User can tag bullets with categories (tech, domain, impact, seniority)
- [ ] **BULL-05**: User can set strength rating on bullets (1-5 scale)
- [ ] **BULL-06**: User can view all bullets in library view
- [ ] **BULL-07**: User can filter bullets by tag

### Guided Bullet Intake

- [ ] **INTA-01**: User can create bullet from template
- [ ] **INTA-02**: User can enter structured fields (action, result, metrics)
- [ ] **INTA-03**: User can preview bullet before saving
- [ ] **INTA-04**: User can save completed bullet to library

### Job Capture

- [ ] **JOBC-01**: User can paste job description text
- [ ] **JOBC-02**: User can save job metadata (company, title, location)
- [ ] **JOBC-03**: User can save remote/hybrid/onsite status
- [ ] **JOBC-04**: User can save job link
- [ ] **JOBC-05**: User can save date found
- [ ] **JOBC-06**: User can view list of saved jobs

### JD Parser

- [ ] **JDP-01**: System extracts keywords from job description
- [ ] **JDP-02**: System identifies responsibilities from job description
- [ ] **JDP-03**: System shows coverage score against bullet/skills library
- [ ] **JDP-04**: System highlights missing keywords

### Resume Assembler

- [x] **RESM-01**: User can view list of recommended bullets for a job
- [x] **RESM-02**: User can select bullets for resume
- [x] **RESM-03**: User can reorder bullets via drag/drop
- [x] **RESM-04**: User can reorder sections (summary, experience, education, skills)
- [x] **RESM-05**: User can export resume to PDF
- [x] **RESM-06**: User can preview resume before export

### Application Tracker

- [ ] **TRACK-01**: User can add application with linked job and resume
- [ ] **TRACK-02**: User can set stage: applied → screened → round 1 → round 2 → final → offer/reject/ghost
- [ ] **TRACK-03**: User can add notes to application
- [ ] **TRACK-04**: User can add dates to track timeline
- [ ] **TRACK-05**: User can view applications by stage (kanban view)
- [ ] **TRACK-06**: User can view all applications (list view)

## v2 Requirements

### Resume Versioning

- **VER-01**: User can create multiple resume versions per application
- **VER-02**: User can view resume v1/v2 snapshots
- **VER-03**: User can see diff between resume versions

### Analytics

- **ANLY-01**: User can see screen rate (applications → screened)
- **ANLY-02**: User can see interview rate (screened → interview)
- **ANLY-03**: User can see response time (days to first response)
- **ANLY-04**: User can see ghost rate

### Nudges

- **NUDG-01**: System reminds user to follow up
- **NUDG-02**: System prompts user to update outcome

## Out of Scope

| Feature | Reason |
|---------|--------|
| DOCX export | PDF sufficient for v1, prioritize simpler implementation |
| AI-generated content | Credibility differentiator — user-authored only |
| Chrome extension | Defer to Phase 2+ |
| LinkedIn integration | API restrictions, manual entry with suggestions |
| ATS integration | Defer to Phase 2+ |
| Multi-client/coach mode | Separate pricing tier, not core to individual user value |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| VAL-01 | Phase 0 | Pending |
| VAL-02 | Phase 0 | Pending |
| VAL-03 | Phase 0 | Pending |
| VAL-04 | Phase 0 | Pending |
| AUTH-01 | Phase 1 | Pending |
| AUTH-02 | Phase 1 | Pending |
| AUTH-03 | Phase 1 | Pending |
| AUTH-04 | Phase 1 | Pending |
| BULL-01 | Phase 1 | Pending |
| BULL-02 | Phase 1 | Pending |
| BULL-03 | Phase 1 | Pending |
| BULL-04 | Phase 1 | Pending |
| BULL-05 | Phase 1 | Pending |
| BULL-06 | Phase 1 | Pending |
| BULL-07 | Phase 1 | Pending |
| INTA-01 | Phase 1 | Pending |
| INTA-02 | Phase 1 | Pending |
| INTA-03 | Phase 1 | Pending |
| INTA-04 | Phase 1 | Pending |
| JOBC-01 | Phase 1 | Pending |
| JOBC-02 | Phase 1 | Pending |
| JOBC-03 | Phase 1 | Pending |
| JOBC-04 | Phase 1 | Pending |
| JOBC-05 | Phase 1 | Pending |
| JOBC-06 | Phase 1 | Pending |
| JDP-01 | Phase 1 | Pending |
| JDP-02 | Phase 1 | Pending |
| JDP-03 | Phase 1 | Pending |
| JDP-04 | Phase 1 | Pending |
| RESM-01 | Phase 1 | Complete |
| RESM-02 | Phase 1 | Complete |
| RESM-03 | Phase 1 | Complete |
| RESM-04 | Phase 1 | Complete |
| RESM-05 | Phase 1 | Complete |
| RESM-06 | Phase 1 | Complete |
| TRACK-01 | Phase 1 | Pending |
| TRACK-02 | Phase 1 | Pending |
| TRACK-03 | Phase 1 | Pending |
| TRACK-04 | Phase 1 | Pending |
| TRACK-05 | Phase 1 | Pending |
| TRACK-06 | Phase 1 | Pending |

**Coverage:**
- v1 requirements: 45 total
- Mapped to phases: 45
- Unmapped: 0 ✓

---
*Requirements defined: 2026-02-22*
*Last updated: 2026-02-22 after initial definition*
