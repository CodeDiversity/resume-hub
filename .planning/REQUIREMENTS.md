# Requirements: Resume Hub

**Defined:** 2026-03-13
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

### Accepted Rewrite Persistence

- [ ] **AI-07**: User can accept an AI rewrite for a selected resume bullet and save that accepted replacement on the current resume.
- [ ] **AI-08**: User can reopen a saved resume and still see the accepted AI replacement applied to that bullet in the builder.
- [ ] **AI-09**: User can see the accepted AI replacement reflected consistently in resume preview and export output after it is saved.

### Trust and Control

- [ ] **AI-10**: User can review and edit the AI rewrite before accepting the saved replacement.
- [ ] **AI-11**: User can trust that accepting an AI rewrite changes only the current resume representation and does not overwrite the shared source bullet in their library.
- [ ] **AI-12**: User gets clear feedback that the accepted AI rewrite has been persisted successfully instead of only applied to local draft state.

## v2 Requirements

### Future AI Rewrite Enhancements

- **AI-13**: User can revert a previously persisted AI replacement back to the original bullet after saving.
- **AI-14**: User can view prior accepted and rejected rewrite versions for a bullet.
- **AI-15**: User can promote an accepted AI rewrite into the shared bullet library as a new reusable bullet.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Persist every generated AI suggestion attempt | This milestone only stores the rewrite the user explicitly accepts |
| Automatically overwrite bullets without acceptance | Conflicts with the trust-preserving review model |
| Mutate the shared `Bullet` record when a rewrite is accepted | The feature is resume-local persistence, not global bullet-library editing |
| Batch rewrite and save multiple bullets at once | Increases workflow and validation complexity beyond the single-bullet persistence goal |
| Rewrite history or audit timeline UI | Valuable later, but not required to validate persisted accepted replacements |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AI-07 | Unmapped | Pending |
| AI-08 | Unmapped | Pending |
| AI-09 | Unmapped | Pending |
| AI-10 | Unmapped | Pending |
| AI-11 | Unmapped | Pending |
| AI-12 | Unmapped | Pending |

**Coverage:**
- v1 requirements: 6 total
- Mapped to phases: 0
- Unmapped: 6 ⚠️

---
*Requirements defined: 2026-03-13*
*Last updated: 2026-03-13 after starting v3.9 milestone*
