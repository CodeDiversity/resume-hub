# Requirements: Resume Hub

**Defined:** 2026-03-08
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

Documentation requirements for this milestone.

### Server Documentation

- [x] **DOCS-01**: Parser architecture — Document how job descriptions flow through the parser, key services, and data transformations
- [x] **DOCS-02**: Scoring algorithm — Document how match scores are computed (weighted scoring, keyword matching, gap analysis)
- [x] **DOCS-03**: Priority algorithm — Document how recommendation priority scores are calculated and what factors influence rankings

### Client Documentation

- [x] **DOCS-04**: Analysis hooks — Document useSharedJobAnalysis hook, state management patterns, entry points
- [x] **DOCS-05**: State model — Document loading/empty/error/retry states, how analysis data flows through components

### API Documentation

- [x] **DOCS-06**: REST endpoints — Document key API routes (/jobs/:id/analysis, /parser/analyze), request/response contracts
- [x] **DOCS-07**: Integration flows — Document end-to-end flows (entry → analysis → tailoring)

## v2 Requirements

(Future documentation topics)

### Advanced Topics

- **DOCS-08**: Testing strategy — How to write tests for parser and analysis features
- **DOCS-09**: Deployment docs — How to run server/client, environment variables
- **DOCS-10**: Contributing guide — Code conventions, commit patterns

## Out of Scope

| Feature | Reason |
|---------|--------|
| Tutorial videos | Prefer written docs |
| External doc hosting | Keep in-repo for easy access |
| End-user guides | Focus on developer docs |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DOCS-01 | Phase 58 | Complete |
| DOCS-02 | Phase 58 | Complete |
| DOCS-03 | Phase 58 | Complete |
| DOCS-04 | Phase 59 | Complete |
| DOCS-05 | Phase 59 | Complete |
| DOCS-06 | Phase 60 | Complete |
| DOCS-07 | Phase 60 | Complete |

**Coverage:**
- v1 requirements: 7 total
- Mapped to phases: 7
- Unmapped: 0

---
*Requirements defined: 2026-03-08*
*Last updated: 2026-03-08 after v3.2 milestone definition*
