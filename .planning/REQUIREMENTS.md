# Requirements: Resume Hub

**Defined:** 2026-03-06
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

### Analysis Convergence

- [ ] **ANLY-01**: User can open the same explainable analysis experience from every supported job-analysis entry point.
- [ ] **ANLY-02**: User receives one canonical analysis result for a saved job regardless of whether they start from job detail or the legacy parse route.
- [ ] **ANLY-03**: User sees consistent analysis terminology, score semantics, and recommendation language across entry points.

### Explainability & Evidence

- [ ] **EVID-01**: User can see their job match summarized with layered explanation that separates matched, missing, partial, and advisory findings.
- [ ] **EVID-02**: User can inspect highlighted job-description evidence that agrees with the score and breakdown sections.
- [ ] **EVID-03**: User can understand which factors most influenced the current score and why a recommendation appeared.

### Actionable Tailoring

- [ ] **ACTN-01**: User can act on important analysis gaps directly from the unified analysis experience using existing content suggestions or creation flows.
- [ ] **ACTN-02**: User can move from analysis into resume tailoring without losing the current job context or recommended next actions.

### Analysis Quality

- [ ] **QUAL-01**: User receives recommendations prioritized by actionability rather than an undifferentiated missing-keyword list.
- [ ] **QUAL-02**: User sees phrase partials and other recoverable gaps surfaced distinctly from exact matches and advisory-only suggestions.

### Reliability

- [ ] **RELY-01**: User gets reliable loading, empty, error, and retry states in the unified analysis experience.
- [ ] **RELY-02**: User sees stable analysis results for the same saved job across navigation, refresh, and route transitions.

## v2 Requirements

Deferred beyond v3.1. Tracked but not in the current roadmap.

### Sharing Follow-ups

- **SHARE-05**: User can define a custom public resume slug.
- **SHARE-06**: User can view analytics for public resume visits.
- **SHARE-07**: User can protect a public resume with a password.

### Analysis Expansion

- **ANLY-04**: User can compare multiple resume variants against the same job analysis.
- **ANLY-05**: User can track analysis changes over time for a job or resume.

## Out of Scope

Explicitly excluded to keep v3.1 focused on convergence and a bounded upgrade.

| Feature | Reason |
|---------|--------|
| AI-written resume bullets or summaries | Changes the trust model from explainable analysis to generated authorship. |
| New analysis infrastructure (queues, microservices, external AI APIs) | Not justified by current milestone needs; convergence should happen on the existing stack. |
| Parallel long-term legacy parser UI | Preserves the exact product drift this milestone is meant to remove. |
| Broad sharing expansion | Custom slugs, analytics, and password protection are valuable but not part of the analysis milestone. |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| ANLY-01 | Phase TBD | Pending |
| ANLY-02 | Phase TBD | Pending |
| ANLY-03 | Phase TBD | Pending |
| EVID-01 | Phase TBD | Pending |
| EVID-02 | Phase TBD | Pending |
| EVID-03 | Phase TBD | Pending |
| ACTN-01 | Phase TBD | Pending |
| ACTN-02 | Phase TBD | Pending |
| QUAL-01 | Phase TBD | Pending |
| QUAL-02 | Phase TBD | Pending |
| RELY-01 | Phase TBD | Pending |
| RELY-02 | Phase TBD | Pending |

**Coverage:**
- v1 requirements: 12 total
- Mapped to phases: 0
- Unmapped: 12 ⚠️

---
*Requirements defined: 2026-03-06*
*Last updated: 2026-03-06 after v3.1 research synthesis*
