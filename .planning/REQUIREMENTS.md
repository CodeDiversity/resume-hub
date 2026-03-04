# Requirements: Resume Hub v2.3

**Defined:** 2026-03-03
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

### Analysis & Extraction

- [ ] **ANALYSIS-01**: User can extract tech/soft skills from a JD (pasted or saved) using non-LLM, deterministic matching.
- [ ] **ANALYSIS-02**: User can see a Matched vs Missing list comparing the JD to their resume content.
- [ ] **ANALYSIS-03**: User can view a keyword coverage match score.
- [ ] **ANALYSIS-04**: User can see keywords highlighted inline within the JD text.

### Suggestions & Integration

- [ ] **SUGGEST-01**: User sees existing bullets from their library that match missing JD keywords.
- [ ] **SUGGEST-02**: User sees existing skills from their library that match missing JD keywords.
- [ ] **SUGGEST-03**: Match score is weighted to prioritize keywords in work history over raw skill lists.
- [ ] **SUGGEST-04**: User receives an actionable step-by-step checklist to close keyword gaps.
- [ ] **SUGGEST-05**: User can one-click add suggested bullets/skills to their active resume build.

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Job Source Expansion
- **SOURCE-01**: Automatically scrape JD from URL instead of pasting.
- **SOURCE-02**: Integrate with LinkedIn via browser extension.

## Out of Scope

| Feature | Reason |
|---------|--------|
| LLM-based Keyword Extraction | Too costly and black-box; requirement is deterministic matching. |
| AI Bullet Generation | Project constraint: "No AI writing." Credibility relies on user-authored content. |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| ANALYSIS-01 | | Pending |
| ANALYSIS-02 | | Pending |
| ANALYSIS-03 | | Pending |
| ANALYSIS-04 | | Pending |
| SUGGEST-01 | | Pending |
| SUGGEST-02 | | Pending |
| SUGGEST-03 | | Pending |
| SUGGEST-04 | | Pending |
| SUGGEST-05 | | Pending |

**Coverage:**
- v1 requirements: 9 total
- Mapped to phases: 0
- Unmapped: 9 ⚠️

---
*Requirements defined: 2026-03-03*
*Last updated: 2026-03-03 after milestone v2.3 initialization*
