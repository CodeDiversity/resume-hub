# Requirements: Resume Hub

**Defined:** 2026-03-21
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

Requirements for the current cover-letter roadmap. Each maps to roadmap phases.

### Cover Letter Library (CL)

- [x] **CL-01**: User can create a cover letter template with title, content (structured sections), and category
- [x] **CL-02**: User can view a list of all their cover letter templates
- [x] **CL-03**: User can edit an existing cover letter template
- [x] **CL-04**: User can delete a cover letter template
- [x] **CL-05**: User can clone/duplicate an existing cover letter template as a starting point for a new one
- [x] **CL-06**: Cover letter templates support categories: Technical, Management, Creative

### Application Integration (APP)

- [x] **APP-01**: Application model includes optional coverLetterId reference
- [x] **APP-02**: User can select a cover letter template when creating or editing an application
- [x] **APP-03**: User can view which cover letter is linked to an application from the application detail view
- [x] **APP-04**: User can remove a cover letter from an application (unlink)

### Personalization (PER)

- [x] **PER-01**: Cover letter templates support {{company}} placeholder
- [x] **PER-02**: Cover letter templates support {{jobTitle}} placeholder
- [x] **PER-03**: Cover letter templates support {{hiringManager}} placeholder
- [x] **PER-04**: User can preview a cover letter with substituted values before PDF generation
- [x] **PER-05**: System validates all placeholders are filled before PDF generation

### PDF Output (PDF)

- [x] **PDF-01**: User can download a cover letter as PDF
- [x] **PDF-02**: Cover letter PDF uses same design tokens (font, theme color) as the paired resume
- [x] **PDF-03**: Cover letter PDF is ATS-friendly (readable by applicant tracking systems)

### Build Resume Workflow (BRW)

- **BRW-01**: User can include or skip cover-letter authoring inside Build Resume via an explicit checkbox without blocking resume completion
- **BRW-02**: User can start from an existing cover letter template inside Build Resume and edit the structured block content before review/export
- **BRW-03**: Build Resume cover-letter authoring shows job-linked prompts/examples without auto-generating the letter body

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Cover Letter Library (CL)

- **CL-07**: Keyword highlighting in cover letter preview (needs keyword extraction integration)
- **CL-08**: AI-generated cover letter drafts from job description (explicitly deferred)

### Personalization (PER)

- **PER-06**: Additional placeholder types ({{senderName}}, {{date}}, {{companyAddress}})

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| AI-generated cover letters | Quality poor, feels impersonal; user trust requires authentic voice |
| Custom cover letter templates (user-designed layouts) | Single letter format sufficient for v1 |
| Per-application cover letter snapshots | Templates linked, not snapshots — reduces storage, increases reuse |
| Cover letter public sharing (like resumes) | Defer until core library workflow is validated |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CL-01 | Phase 120 | Complete |
| CL-02 | Phase 121 | Complete |
| CL-03 | Phase 121 | Complete |
| CL-04 | Phase 121 | Complete |
| CL-05 | Phase 123 | Complete |
| CL-06 | Phase 120 | Complete |
| APP-01 | Phase 120 | Complete |
| APP-02 | Phase 122 | Complete |
| APP-03 | Phase 122 | Complete |
| APP-04 | Phase 122 | Complete |
| PER-01 | Phase 124 | Complete |
| PER-02 | Phase 124 | Complete |
| PER-03 | Phase 124 | Complete |
| PER-04 | Phase 125 | Complete |
| PER-05 | Phase 125 | Complete |
| PDF-01 | Phase 126 | Complete |
| PDF-02 | Phase 126 | Complete |
| PDF-03 | Phase 126 | Complete |
| BRW-01 | Phase 128 | Complete |
| BRW-02 | Phase 128 | Complete |
| BRW-03 | Phase 128 | Complete |

**Coverage:**
- v1 requirements: 21 total
- Mapped to phases: 21
- Unmapped: 0

---
*Requirements defined: 2026-03-21*
*Last updated: 2026-03-22 after completing Phase 128 build-resume cover-letter integration*
