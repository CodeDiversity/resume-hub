# Requirements: Resume Hub v2.0

**Defined:** 2026-02-27
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v2.0 Requirements

Requirements for Resume Builder Enhancement milestone - work history and resume sections.

### Work History

- [x] **WORK-01**: User can create work history entry with company name, job title, start date, end date (or "Present"), location
- [x] **WORK-02**: User can edit existing work history entries
- [x] **WORK-03**: User can delete work history entries
- [x] **WORK-04**: User can view list of all work history entries
- [x] **WORK-05**: System validates that work history dates don't overlap (error if overlap detected)
- [ ] **WORK-06**: User can import work history from LinkedIn profile URL
- [ ] **WORK-07**: User can paste text and parse into work history entries

### Job-Bullet Association

- [x] **JBA-01**: User can link a bullet to a specific work history entry
- [x] **JBA-02**: User can view bullets filtered by work history entry
- [x] **JBA-03**: User can unlink a bullet from a work history entry
- [x] **JBA-04**: When editing a bullet, user can select which work history to associate it with

### Resume Sections

- [ ] **PROJ-01**: User can add projects section to resume with project name, description, dates, URL, highlights
- [ ] **PROJ-02**: User can edit project entries
- [ ] **PROJ-03**: User can delete project entries
- [ ] **SKIL-01**: User can add skills section with skill name and category (Technical, Soft, Language, Tool)
- [ ] **SKIL-02**: User can edit skills
- [ ] **SKIL-03**: User can delete skills
- [ ] **EDUC-01**: User can add education section with institution, degree, field of study, dates, GPA
- [ ] **EDUC-02**: User can edit education entries
- [ ] **EDUC-03**: User can delete education entries
- [ ] **TRAN-01**: User can add training section with course name, provider, date, credential/certificate
- [ ] **TRAN-02**: User can edit training entries
- [ ] **TRAN-03**: User can delete training entries
- [x] **SECT-01**: Resume sections appear in PDF export
- [x] **SECT-02**: User can reorder resume sections via drag-drop
- [ ] **SECT-03**: User can show/hide sections per resume (visibility toggle)

## v3 Requirements (Deferred)

### Skills Gap Analysis

- **SGAP-01**: User sees skills from JD compared to their skill list
- **SGAP-02**: User gets suggestions for missing skills

## Out of Scope

| Feature | Reason |
|---------|--------|
| AI-generated bullets | Core value is user-authored content |
| ATS integration | Phase 2+ |
| Work history import from PDF | Complexity too high for v2.0 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| WORK-01 | Phase 13 | Complete |
| WORK-02 | Phase 13 | Complete |
| WORK-03 | Phase 13 | Complete |
| WORK-04 | Phase 13 | Complete |
| WORK-05 | Phase 13 | Complete |
| WORK-06 | Phase 15 | Pending |
| WORK-07 | Phase 15 | Pending |
| JBA-01 | Phase 13 | Complete |
| JBA-02 | Phase 13 | Complete |
| JBA-03 | Phase 13 | Complete |
| JBA-04 | Phase 13 | Complete |
| PROJ-01 | Phase 16 | Pending |
| PROJ-02 | Phase 16 | Pending |
| PROJ-03 | Phase 16 | Pending |
| SKIL-01 | Phase 17 | Pending |
| SKIL-02 | Phase 17 | Pending |
| SKIL-03 | Phase 17 | Pending |
| EDUC-01 | Phase 18 | Pending |
| EDUC-02 | Phase 18 | Pending |
| EDUC-03 | Phase 18 | Pending |
| TRAN-01 | Phase 19 | Pending |
| TRAN-02 | Phase 19 | Pending |
| TRAN-03 | Phase 19 | Pending |
| SECT-01 | Phase 20 | Complete |
| SECT-02 | Phase 20 | Complete |
| SECT-03 | Phase 20 | Pending |

**Coverage:**
- v2.0 requirements: 26 total
- Mapped to phases: 26
- Unmapped: 0

---

*Requirements defined: 2026-02-27*
*Last updated: 2026-02-27 - roadmap created*
