# Requirements: Resume Hub

**Defined:** 2026-03-13
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

### AI Rewrite Persistence

- [ ] **AI-07**: User can accept an AI rewrite for a specific resume bullet and have that rewrite treated as the replacement for that bullet in the current resume.
- [ ] **AI-08**: User can save a resume with an accepted AI bullet rewrite and have the replacement persisted in the database.
- [ ] **AI-09**: User can reopen a saved resume and still see the accepted AI replacement applied to the correct bullet in the builder.

### Trust and Feedback

- [ ] **AI-10**: User can distinguish generated draft rewrites from saved resume changes through explicit accept/reject behavior and persisted save feedback.
- [ ] **AI-11**: User can accept a rewrite in one resume without mutating the shared bullet library or changing other resumes that use the same source bullet.

### Cross-Surface Consistency

- [ ] **AI-12**: User sees the same accepted persisted rewrite in resume preview and export surfaces as in the builder.

## v2 Requirements

### Future AI Rewrite Enhancements

- **AI-13**: User can revert a previously persisted AI rewrite back to the original bullet after reopening the resume.
- **AI-14**: User can review previously generated AI rewrite history for a bullet.
- **AI-15**: User can promote a resume-specific accepted rewrite back into the shared bullet library intentionally.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Persisting every generated AI suggestion attempt | Milestone scope is limited to accepted replacements only |
| Automatically saving AI output on generation | User trust requires explicit review and acceptance |
| Global mutation of the shared bullet library | Accepted rewrites should remain resume-specific in this milestone |
| Multi-bullet or section-wide AI rewrites | Keep scope focused on single-bullet persistence first |
| New AI providers or model-routing infrastructure | Existing Ollama-backed rewrite service already covers generation |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AI-07 | Phase 79 | Pending |
| AI-08 | Phase 79 | Pending |
| AI-09 | Phase 81 | Pending |
| AI-10 | Phase 80 | Pending |
| AI-11 | Phase 79 | Pending |
| AI-12 | Phase 81 | Pending |

**Coverage:**
- v1 requirements: 6 total
- Mapped to phases: 6
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-13*
*Last updated: 2026-03-13 after defining v3.9 requirements draft*
