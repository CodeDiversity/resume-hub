# Requirements: Resume Hub

**Defined:** 2026-03-23
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Auto-Pilot (APLT-01 through APLT-08)

- [x] **APLT-01**: User can trigger full cover letter auto-generation with a single click/toggle after selecting a job
- [x] **APLT-02**: AI generates all blocks (salutation, opening, body paragraphs, closing, signature) in a single call
- [x] **APLT-03**: Resume bullets are passed to the AI generation endpoint for personalized content
- [x] **APLT-04**: When AI feature flag is ON, bullet selection is LLM-assisted (ranked by job relevance); when OFF, keyword-based matching
- [x] **APLT-05**: Per-block review UI shows generated content before committing to editor
- [x] **APLT-06**: Block-level confidence indicator is displayed for each generated block
- [x] **APLT-07**: User can regenerate individual blocks without regenerating the full letter
- [x] **APLT-08**: Auto-generation is blocked if user has manually edited cover letter content (edit-lock)

### Review UX (APLT-09 through APLT-13)

- [x] **APLT-09**: User can Accept All — applies entire AI draft to cover letter blocks at once
- [x] **APLT-10**: User can Reject All — discards entire AI draft and returns to previous state
- [x] **APLT-11**: Diff visibility shows what AI changed from the original template for each block
- [x] **APLT-12**: Fabrication warnings highlight specific facts (names, numbers, dates) that AI generated and are not in resume input
- [x] **APLT-13**: Accept All is blocked when any block has low confidence — user must review low-confidence blocks individually

### Error Handling (APLT-14 through APLT-15)

- [x] **APLT-14**: Ollama failures (timeout, unavailable, parse error) are shown as explicit errors, not silent fallback content
- [x] **APLT-15**: Error states prevent Accept All until the error is resolved or draft is manually edited

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Escape Hatches

- **APLT-16**: Regenerate button clears AI draft and re-generates fresh content
- **APLT-17**: 30-second undo window after Accept All allows user to revert to previous draft state

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| A/B generation (two versions to compare) | High complexity, low immediate value |
| Voice/tone controls for AI output | Defer to user research after v4.5 |
| Historical drafts gallery | v2+ feature, not core to auto-pilot MVP |
| Learning signal logging (track accept/reject patterns) | Requires separate data pipeline, defer |
| Auto-pilot firing automatically without explicit trigger | Breaks consent model; opt-in only |
| Full auto-pilot without review step | Trust requires explicit user acceptance |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| APLT-01 | Phase 131 | Complete |
| APLT-02 | Phase 131 | Complete |
| APLT-03 | Phase 132 | Complete |
| APLT-04 | Phase 132 | Complete |
| APLT-05 | Phase 133 | Complete |
| APLT-06 | Phase 133 | Complete |
| APLT-07 | Phase 133 | Complete |
| APLT-08 | Phase 131 | Complete |
| APLT-09 | Phase 134 | Complete |
| APLT-10 | Phase 134 | Complete |
| APLT-11 | Phase 134 | Complete |
| APLT-12 | Phase 134 | Complete |
| APLT-13 | Phase 134 | Complete |
| APLT-14 | Phase 135 | Complete |
| APLT-15 | Phase 135 | Complete |

**Coverage:**
- v1 requirements: 15 total
- Mapped to phases: 15
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-23*
*Last updated: 2026-03-23 after v4.5 requirements definition*
