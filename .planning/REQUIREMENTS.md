# Requirements: Resume Hub

**Defined:** 2026-03-15
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v3.11 Requirements

Requirements for the Resume Contact Header milestone. Each maps to roadmap phases.

### Header Editing

- [ ] **HEAD-01**: User can edit a resume-owned contact header in the builder without changing their global profile.
- [ ] **HEAD-02**: User can save a display name for the rendered resume header.
- [ ] **HEAD-03**: User can save email, phone, LinkedIn, website, and location values for a specific resume.
- [x] **HEAD-04**: User can keep resume name and target job as internal metadata for organization without showing them in the rendered resume header.
- [ ] **HEAD-05**: User can save an optional professional title beneath their name in the rendered resume header.

### Validation and Formatting

- [x] **FMT-01**: User-entered email, phone, LinkedIn, and website values are validated and normalized before rendering.
- [x] **FMT-02**: User sees clickable contact links for supported header fields in rendered resume outputs.
- [x] **FMT-03**: User sees header values wrap cleanly without overlap or clipping in supported resume templates.

### Rendered Outputs

- [ ] **REND-01**: User sees the saved contact header in the builder preview instead of placeholder or internal metadata header content.
- [x] **REND-02**: User sees the same saved contact header in exported PDF resumes.
- [x] **REND-03**: User sees the same saved contact header in public/shared resume views.
- [x] **REND-04**: Public/shared resume views render resume-owned header data rather than live profile-derived contact data.

## vNext Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Header Enhancements

- **HEAD-06**: User can add custom extra profile links such as GitHub or Behance to the resume header.

### Privacy Controls

- **PRIV-01**: User can control which contact fields appear on public/shared resumes independently from PDF export.

## Out of Scope

Explicitly excluded to prevent scope creep during v3.11.

| Feature | Reason |
|---------|--------|
| Full street address in resume header | Modern resume guidance favors city/state or city/country and avoids extra PII |
| Profile-photo/avatar support in header | Not part of the requested scope and not standard for U.S.-style resumes |
| Live fallback from resume header to global profile data | Creates hidden coupling and inconsistent shared resume behavior |
| Generic social links beyond LinkedIn and website | Better treated as a later extensibility feature once the core header ships |
| Per-field public visibility controls | Valuable, but separate privacy scope beyond the first header milestone |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| HEAD-01 | Phase 87 | Pending |
| HEAD-02 | Phase 87 | Pending |
| HEAD-03 | Phase 87 | Pending |
| HEAD-04 | Phase 86 | Complete |
| HEAD-05 | Phase 87 | Pending |
| FMT-01 | Phase 86 | Complete |
| FMT-02 | Phase 88 | Complete |
| FMT-03 | Phase 89 | Complete |
| REND-01 | Phase 87 | Pending |
| REND-02 | Phase 88 | Complete |
| REND-03 | Phase 88 | Complete |
| REND-04 | Phase 88 | Complete |

**Coverage:**
- v3.11 requirements: 12 total
- Mapped to phases: 12
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-15*
*Last updated: 2026-03-15 after roadmap creation*
