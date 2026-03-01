# Roadmap: Resume Hub v2.0

## Milestones

- ✅ **v1.0 MVP** — Phases 0-1.4 (shipped 2026-02-25)
- ✅ **v1.1 V1 Completion** — Phases 6-11 (shipped 2026-02-26)
- ✅ **v1.2 Navigation** — Phase 12 (shipped 2026-02-27)
- 🚧 **v2.0 Resume Builder Enhancement** — Phases 13-20 (in progress)

---

## Phases

- [x] **Phase 13: Database Foundation** - Prisma schema, backend CRUD, bullet associations (1/1 plans complete)
- [x] **Phase 14: Work History UI** - Frontend work history management (1/1 plans complete)
- [x] **Phase 15: Work History Import** - LinkedIn import and text parsing (1/1 plans complete)
- [x] **Phase 16: Projects Section** - Project entries CRUD (1/1 plans complete)
- [x] **Phase 17: Skills Section** - Skills management (completed 2026-02-28)
- [x] **Phase 18: Education Section** - Education entries CRUD (completed 2026-03-01)
- [x] **Phase 19: Training Section** - Training entries CRUD (completed 2026-03-01)
- [x] **Phase 20: Section Management** - PDF export, reordering, visibility toggles (1/1 plans complete)

---

## Phase Details

### Phase 13: Database Foundation

**Goal:** Establish data models and backend APIs for work history and bullet associations

**Depends on:** Phase 12 (previous milestone)

**Requirements:** WORK-01, WORK-02, WORK-03, WORK-04, WORK-05, JBA-01, JBA-02, JBA-03, JBA-04

**Success Criteria** (what must be TRUE):

1. User can create work history entries via API (company, title, start date, end date, location)
2. User can retrieve all work history entries via API
3. User can update existing work history entries via API
4. User can delete work history entries via API
5. System rejects overlapping work history dates with error message
6. User can link bullets to work history entries via API
7. User can retrieve bullets filtered by work history entry via API
8. User can unlink bullets from work history entries via API
9. User can update bullet work history association via API

**Plans:** 1/1 plans complete

---

### Phase 14: Work History UI

**Goal:** Users can manage work history entries through the frontend interface

**Depends on:** Phase 13 (Database Foundation)

**Requirements:** (Frontend UI for WORK-01, WORK-02, WORK-03, WORK-04)

**Success Criteria** (what must be TRUE):

1. User can view a list of all work history entries on a dedicated page
2. User can create new work history entries with all required fields
3. User can edit existing work history entries
4. User can delete work history entries
5. User sees validation error when dates overlap with existing entries

**Plans:** 1/1 plans complete

---

### Phase 15: Work History Import

**Goal:** Users can import work history from external sources

**Depends on:** Phase 14 (Work History UI)

**Requirements:** WORK-06, WORK-07

**Success Criteria** (what must be TRUE):

1. User can enter LinkedIn profile URL and system extracts work history
2. User can paste resume text and system parses into work history entries

**Plans:** 1/1 plans complete

Plans:
- [ ] 15-01-PLAN.md — Work history import (parser + API + UI)

---

### Phase 16: Projects Section

**Goal:** Users can add, edit, and delete project entries on their resumes

**Depends on:** Phase 13 (Database Foundation)

**Requirements:** PROJ-01, PROJ-02, PROJ-03

**Success Criteria** (what must be TRUE):

1. User can add project entry with name, description, dates, URL, highlights
2. User can edit existing project entries
3. User can delete project entries

**Plans:** 1/1 plans complete

---

### Phase 17: Skills Section

**Goal:** Users can manage skills on their resumes with categorization

**Depends on:** Phase 13 (Database Foundation)

**Requirements:** SKIL-01, SKIL-02, SKIL-03

**Success Criteria** (what must be TRUE):

1. User can add skill with name and category (Technical, Soft, Language, Tool)
2. User can edit existing skills
3. User can delete skills

**Plans:** 1/1 plans complete

---

### Phase 18: Education Section

**Goal:** Users can add, edit, and delete education entries on their resumes

**Depends on:** Phase 13 (Database Foundation)

**Requirements:** EDUC-01, EDUC-02, EDUC-03

**Success Criteria** (what must be TRUE):

1. User can add education entry with institution, degree, field of study, dates, GPA
2. User can edit existing education entries
3. User can delete education entries

**Plans:** 2/2 plans complete

---

### Phase 19: Training Section

**Goal:** Users can add, edit, and delete training/certification entries on their resumes

**Depends on:** Phase 13 (Database Foundation)

**Requirements:** TRAN-01, TRAN-02, TRAN-03

**Success Criteria** (what must be TRUE):

1. User can add training entry with course name, provider, date, credential/certificate
2. User can edit existing training entries
3. User can delete training entries

**Plans:** 1/1 plans complete

---

### Phase 20: Section Management

**Goal:** Users can control how resume sections appear in exports and customize layout

**Depends on:** Phases 16, 17, 18, 19 (all section types implemented)

**Requirements:** SECT-01, SECT-02, SECT-03

**Success Criteria** (what must be TRUE):

1. All resume sections (Projects, Skills, Education, Training) appear in PDF export
2. User can reorder resume sections via drag-drop
3. User can show/hide sections per resume using visibility toggle

**Plans:** 1/1 plans complete

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 13 - Database Foundation | 1/1 | Complete    | 2026-02-27 |
| 14 - Work History UI | 1/1 | Complete    | 2026-02-27 |
| 15 - Work History Import | 1/1 | Complete    | 2026-02-27 |
| 16 - Projects Section | 1/1 | Complete    | 2026-02-27 |
| 17 - Skills Section | 1/1 | Complete    | 2026-02-28 |
| 18 - Education Section | 2/2 | Complete    | 2026-03-01 |
| 19 - Training Section | 1/1 | Complete    | 2026-03-01 |
| 20 - Section Management | 1/1 | Complete    | 2026-03-01 |

---

*Roadmap created: 2026-02-27*
*Last updated: 2026-03-01 - Plan 20-01 complete*
