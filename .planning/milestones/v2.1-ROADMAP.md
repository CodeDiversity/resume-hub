# Roadmap: Resume Hub

## Milestones

- ✅ **v1.0 MVP** — Phases 0-1.4 (shipped 2026-02-25)
- ✅ **v1.1 V1 Completion** — Phases 6-11 (shipped 2026-02-26)
- ✅ **v1.2 Navigation** — Phase 12 (shipped 2026-02-27)
- ✅ **v2.0 Resume Builder Enhancement** — Phases 13-22 (shipped 2026-03-01)
- [x] **v2.1 Work History Integration** — Phases 23-25 (shipped 2026-03-02)

---

## Phases

- [x] **Phase 23: Work History Selection** - Integrate Work History into Resume Builder with selection UI
- [x] **Phase 24: Section Management** - Enable drag-drop reordering and visibility toggles
- [x] **Phase 25: PDF Rendering** - Render Work History section in PDF output
- [x] **Phase 26: Integration Fix** - Fix Work History not appearing in preview/PDF
- [x] **Phase 27: WorkHistorySelector Alignment Fix** - Fix visual alignment issues
- [x] **Phase 28: Bullet Selection Bug Fix** - Fix bullet/work history selection bug
- [x] **Phase 29: Wire ResumePreview to Work History** - Filter bullets in Preview (matches PDF)

---

### Phase 29: Wire ResumePreview to Work History

**Goal:** Fix ResumePreview to receive and display Work History data

**Gap Closure:** Closes INT-WH-01 (ResumePreview missing workHistory prop) and broken Resume Preview flow

**Requirements:** PDFR-01, PDFR-02, PDFR-03, PDFR-04 (from Phase 25)

**Success Criteria:**
1. Add workHistory prop to ResumePreviewProps interface
2. ResumePreview renders Work History section with job entries
3. Work History entries display correctly in Resume Preview modal

**Plans:** 1/1 plans complete

Plans:
- [x] 29-01: Fix bullet filtering in ResumePreview (COMPLETED)

---

## v2.1 Work History Integration

**Goal:** Connect Work History to Resume Builder so users can select which jobs and bullets to include in their resume.

### Phase 23: Work History Selection

**Goal:** Work History section appears as selectable option in Resume Builder, users can select which jobs and bullets to include

**Depends on:** Nothing (first phase)

**Requirements:** WHSE-01, WHSE-02, WHSE-03, WHSE-04, WHSE-05

**Success Criteria** (what must be TRUE):
1. Work History appears as a section option in the Resume Builder section selector
2. User sees a checkbox list of their existing Work History entries
3. User can expand a job entry to see linked bullets from Job-Bullet Association
4. User can select/deselect which bullets to include under each job
5. Selected work history entries persist when resume is saved

**Plans:** 1/1 plans complete

---

### Phase 24: Section Management

**Goal:** Users can reorder Work History entries and toggle visibility

**Depends on:** Phase 23

**Requirements:** SECT-01, SECT-02, SECT-03

**Success Criteria** (what must be TRUE):
1. User can drag-drop to reorder Work History entries
2. User can toggle visibility of individual job entries
3. Work History section respects global section visibility toggle

**Plans:** 1/1 plans complete

---

### Phase 25: PDF Rendering

**Goal:** Work History section renders correctly in PDF output

**Depends on:** Phase 24

**Requirements:** PDFR-01, PDFR-02, PDFR-03, PDFR-04

**Success Criteria** (what must be TRUE):
1. Work History section appears in the generated PDF output
2. Each job entry shows company name, job title, dates, and location
3. Selected bullets render under each job entry in the PDF
4. PDF output matches the Resume Preview layout

**Plans:** 1/1 plans complete

---

### Phase 26: Integration Fix

**Goal:** Fix Work History not appearing in resume preview or PDF output due to integration gaps

**Depends on:** Phase 25

**Requirements:** INT-01, INT-02

**Success Criteria** (what must be TRUE):
1. Work History section appears in Resume Preview with job entries
2. Work History section appears in PDF output
3. Selected jobs and bullets show correctly in both preview and PDF

---

## Progress

| Phase | Milestone | Plans | Status | Completed |
|-------|-----------|-------|--------|-----------|
| 0-1.4 | v1.0 | - | Complete | 2026-02-25 |
| 6-11 | v1.1 | - | Complete | 2026-02-26 |
| 12 | v1.2 | - | Complete | 2026-02-27 |
| 13-22 | v2.0 | 14 | Complete | 2026-03-01 |
| 23 | v2.1 | 1/1 | Complete | 2026-03-02 |
| 24 | v2.1 | 1/1 | Complete | 2026-03-02 |
| 25 | v2.1 | 1/1 | Complete | 2026-03-02 |
| 26 | v2.1 | 1/1 | Complete | 2026-03-02 |
| 27 | UI Polish | 1/1 | Complete    | 2026-03-02 |
| 28 | Bug Fix | Complete    | 2026-03-02 | 2026-03-02 |
| 29 | v2.1 Gap Fix | Complete    | 2026-03-03 | 2026-03-03 |

---

## Coverage

- v2.1 requirements: 12 total
- Mapped to phases: 12
- Unmapped: 0 ✓

### Phase 27: WorkHistorySelector Alignment Fix

**Goal:** Fix visual alignment issues in WorkHistorySelector component
**Depends on:** Phase 26
**Plans:** 1/1 plans complete

Plans:
- [x] 27-01: Fix alignment issues (COMPLETED)

### Phase 28: selecing bullets/work history on build resume page right now they have kind of odd effects on one another, if I click on the first job it deselects everything. They should work independent

**Goal:** Fix the bullet/work history selection bug where clicking on a job deselects everything else
**Depends on:** Phase 27
**Plans:** 1/1 plans complete

Plans:
- [x] 28-01: Fix bullet selection bug (COMPLETED)

### Phase 29: Wire ResumePreview to Work History

**Goal:** Fix ResumePreview to filter bullets using sections.bulletIds (matching ResumePDF pattern)
**Depends on:** Phase 28
**Plans:** 1/1 plans complete

Plans:
- [x] 29-01: Fix bullet filtering in ResumePreview (COMPLETED)

---

*Last updated: 2026-03-03 - Phase 29 completed*
