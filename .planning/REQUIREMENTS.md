# Requirements: Resume Hub — v4.0 One-Paste Job Import

**Defined:** 2026-03-17
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

Requirements for this milestone. Each maps to roadmap phases.

### Job Import

- [ ] **JIMP-01**: User can paste a full job description into a single textarea input
- [ ] **JIMP-02**: System extracts structured fields (job title, company name, location, remote status) from pasted text using deterministic parsing
- [x] **JIMP-03**: System extracts keywords and skills from pasted text for resume tailoring
- [ ] **JIMP-04**: Extracted fields are presented in a review UI before saving, with confidence-aware indicators
- [ ] **JIMP-05**: User can edit any extracted field before saving the job
- [x] **JIMP-06**: Original job description text is preserved in the job record
- [ ] **JIMP-07**: When AI features are enabled (AI_ENABLED=true), AI-assisted extraction is available as an option
- [ ] **JIMP-08**: When AI features are disabled, only deterministic parsing is available and works fully
- [ ] **JIMP-09**: Job import is accessible from the job creation flow via an "Import from Description" option

### Integration

- [ ] **INT-01**: Imported job data prefills the JobForm for review
- [ ] **INT-02**: Extracted keywords are available for resume tailoring after job is saved

### Quality

- [ ] **QUAL-01**: Input is sanitized (HTML/special characters stripped) before parsing
- [ ] **QUAL-02**: Empty or invalid input shows appropriate error message
- [ ] **QUAL-03**: Low-confidence fields (location, salary) default to empty rather than incorrect values

## v2 Requirements

Deferred to future release.

### Enhanced Import

- **JIMP-10**: URL import — fetch and parse job description from a URL
- **JIMP-11**: Combined "Import + Apply" flow — create job and application in one step
- **JIMP-12**: Duplicate job detection — warn if similar job already exists
- **JIMP-13**: Import history — track and re-use previously imported jobs

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Auto-submit after import | User must review extracted data — trust requirement |
| Broad regex patterns for salary | Salary formats vary too widely — flag as low confidence |
| Multi-job paste (bulk import) | Keep MVP simple — single job at a time |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| JIMP-01 | Phase 102 | Pending |
| JIMP-02 | Phase 102 | Pending |
| JIMP-03 | Phase 102 | Complete |
| JIMP-04 | Phase 102 | Pending |
| JIMP-05 | Phase 102 | Pending |
| JIMP-06 | Phase 102 | Complete |
| JIMP-07 | Phase 103 | Pending |
| JIMP-08 | Phase 102 | Pending |
| JIMP-09 | Phase 102 | Pending |
| INT-01 | Phase 104 | Pending |
| INT-02 | Phase 104 | Pending |
| QUAL-01 | Phase 102 | Pending |
| QUAL-02 | Phase 102 | Pending |
| QUAL-03 | Phase 102 | Pending |

**Coverage:**
- v1 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-17*
*Last updated: 2026-03-17 after research*
