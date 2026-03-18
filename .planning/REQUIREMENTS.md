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

**Coverage:**
- v4.1 requirements: 4 total
- Mapped to phases: 4
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-18*
*Last updated: 2026-03-18 after v4.1 requirements defined*
