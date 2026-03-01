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
- [x] **WORK-06**: User can import work history from LinkedIn profile URL
- [x] **WORK-07**: User can paste text and parse into work history entries

### Job-Bullet Association

- [x] **JBA-01**: User can link a bullet to a specific work history entry
- [x] **JBA-02**: User can view bullets filtered by work history entry
- [x] **JBA-03**: User can unlink a bullet from a work history entry
- [x] **JBA-04**: When editing a bullet, user can select which work history to associate it with

### Resume Sections

- [x] **PROJ-01**: User can add projects section to resume with project name, description, dates, URL, highlights
- [x] **PROJ-02**: User can edit project entries
- [x] **PROJ-03**: User can delete project entries
- [x] **SKIL-01**: User can add skills section with skill name and category (Technical, Soft, Language, Tool)
- [x] **SKIL-02**: User can edit skills
- [x] **SKIL-03**: User can delete skills
- [x] **EDUC-01**: User can add education section with institution, degree, field of study, dates, GPA
- [x] **EDUC-02**: User can edit education entries
- [x] **EDUC-03**: User can delete education entries
- [x] **TRAN-01**: User can add training section with course name, provider, date, credential/certificate
- [x] **TRAN-02**: User can edit training entries
- [x] **TRAN-03**: User can delete training entries
- [x] **SECT-01**: Resume sections appear in PDF export
- [x] **SECT-02**: User can reorder resume sections via drag-drop
- [x] **SECT-03**: User can show/hide sections per resume (visibility toggle)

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
| JBA-01 | Phase 21 | Pending (gap closure) |
| JBA-02 | Phase 21 | Pending (gap closure) |
| JBA-03 | Phase 21 | Pending (gap closure) |
| JBA-04 | Phase 21 | Pending (gap closure) |
| PROJ-01 | Phase 16 | Complete |
| PROJ-02 | Phase 16 | Complete |
| PROJ-03 | Phase 16 | Complete |
| SKIL-01 | Phase 17 | Complete |
| SKIL-02 | Phase 17 | Complete |
| SKIL-03 | Phase 17 | Complete |
| EDUC-01 | Phase 18 | Complete |
| EDUC-02 | Phase 18 | Complete |
| EDUC-03 | Phase 18 | Complete |
| TRAN-01 | Phase 19 | Complete |
| TRAN-02 | Phase 19 | Complete |
| TRAN-03 | Phase 19 | Complete |
| SECT-01 | Phase 22 | Pending (gap closure) |
| SECT-02 | Phase 20 | Complete |
| SECT-03 | Phase 22 | Pending (gap closure) |

**Coverage:**
- v2.0 requirements: 26 total
- Mapped to phases: 26
- Verified complete: 22
- Pending gap closure: 4 (JBA-01-04, SECT-01, SECT-03)

---

*Requirements defined: 2026-02-27*
*Last updated: 2026-03-01 - gap closure phases added*
