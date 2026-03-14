# Requirements: Resume Hub

**Defined:** 2026-03-13
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

### Global Bullet Rewrite Persistence

- [ ] **AI-07**: User can accept an AI rewrite for a specific bullet and have that accepted text become the canonical saved text for that bullet.
- [x] **AI-08**: User can persist an accepted AI rewrite to the database by updating the shared bullet record they own.
- [x] **AI-09**: User can reopen any resume that uses that bullet and see the accepted AI rewrite everywhere that bullet is referenced.

### Trust and Feedback

- [x] **AI-10**: User can distinguish generated draft rewrites from the explicit save action that updates the shared bullet everywhere it is used.
- [ ] **AI-11**: User can accept a rewrite only for a bullet they own, and the resulting global update does not modify bullets owned by another user.

### Cross-Surface Consistency

- [x] **AI-12**: User sees the same accepted persisted bullet text in builder, preview, export, and any other resume surfaces that read the bullet library.

## v2 Requirements

### Future AI Rewrite Enhancements

- **AI-13**: User can revert a previously persisted AI rewrite back to the prior bullet text after reopening the app.
- **AI-14**: User can review previously generated AI rewrite history for a bullet.
- **AI-15**: User can apply an accepted AI rewrite to only one resume instead of mutating the shared bullet library.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Persisting every generated AI suggestion attempt | Milestone scope is limited to accepted rewrites only |
| Automatically saving AI output on generation | User trust requires explicit review and acceptance |
| Resume-specific AI override behavior | This milestone intentionally updates the canonical bullet everywhere it is used |
| Multi-bullet or section-wide AI rewrites | Keep scope focused on one bullet rewrite acceptance at a time |
| New AI providers or model-routing infrastructure | Existing Ollama-backed rewrite service already covers generation |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AI-07 | Phase 79 | Pending |
| AI-08 | Phase 80 | Complete |
| AI-09 | Phase 81 | Complete |
| AI-10 | Phase 80 | Complete |
| AI-11 | Phase 79 | Pending |
| AI-12 | Phase 81 | Complete |

**Coverage:**
- v1 requirements: 6 total
- Mapped to phases: 6
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-13*
*Last updated: 2026-03-13 after revising v3.9 roadmap scope*
