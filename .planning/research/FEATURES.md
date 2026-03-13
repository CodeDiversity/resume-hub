# Feature Research

**Domain:** Persisted accepted AI bullet rewrites in an existing resume builder
**Researched:** 2026-03-13
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Replace one existing bullet with an AI suggestion after explicit accept | Users expect “accept” to change the underlying resume content, not just the preview | MEDIUM | Current flow only updates draft preview state; persistence must make acceptance durable. |
| Save and reload preserved accepted rewrite | Users expect refresh, revisit, and export to show the same accepted wording | MEDIUM | Must survive page reload and builder re-entry through database-backed data. |
| Clear distinction between generated draft and saved content | Users need trust that AI is assistive, not silently destructive | LOW | Keep preview/review before save and visible success feedback after persistence. |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Reversible compare/edit flow before persistence | Preserves credibility and control versus one-click opaque rewriting | LOW | Already built; v3.9 should preserve it while extending save behavior. |
| Resume-aware persistence rather than raw copy/paste | Lets users stay inside one flow from rewrite to durable resume update | MEDIUM | Biggest user-visible gain in this milestone. |
| Consistent preview/PDF/export parity after save | Builds confidence that what users accepted is what they send out | MEDIUM | Requires query invalidation and saved-state consistency, not new AI behavior. |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Auto-save every AI generation | Feels convenient | Pollutes data with unreviewed model output and violates accepted-only scope | Keep generations transient until user accepts and saves |
| Rewrite whole section or entire resume in the same milestone | Sounds higher impact | Multiplies UX, validation, and persistence complexity before single-bullet path is hardened | Prove single-bullet replacement first |
| Suggestion history/version timeline | Seems useful for auditing | Requires extra schema, UI, and retention rules | Keep only current accepted result in v3.9; revisit if users ask for history |

## Feature Dependencies

```text
[Accepted rewrite persistence]
    └──requires──> [Explicit accept action]
                       └──requires──> [Existing AI rewrite dialog]

[Saved-state feedback] ──enhances──> [Accepted rewrite persistence]

[Per-resume vs shared-bullet rule]
    └──requires──> [Data model decision before implementation]
```

### Dependency Notes

- **Accepted rewrite persistence requires explicit accept action:** persistence should happen only after user confirmation.
- **Explicit accept action requires existing AI rewrite dialog:** v3.8 already provides the review/edit entry point.
- **Saved-state feedback enhances accepted rewrite persistence:** users need confirmation that the accepted change is now durable.
- **Per-resume vs shared-bullet rule requires a data model decision:** roadmap work must settle whether changing one bullet should affect all resumes referencing it.

## MVP Definition

### Launch With (v1)

- [ ] Persist accepted replacement for a single rewritten bullet
- [ ] Reload builder and preview with the persisted accepted text
- [ ] Preserve explicit accept/reject behavior and visible save feedback

### Add After Validation (v1.x)

- [ ] Resume-scoped undo after persistence — add if users need a durable post-save rollback path
- [ ] “Updated by AI” indicator on saved bullets — add if saved provenance becomes important in UX testing

### Future Consideration (v2+)

- [ ] Rewrite history/version timeline — defer until audit needs are real
- [ ] Multi-bullet or section-level AI rewrites — defer until the single-bullet persistence flow is stable

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Persist accepted bullet replacement | HIGH | MEDIUM | P1 |
| Refresh/re-entry parity after save | HIGH | MEDIUM | P1 |
| Clear save/accept feedback | HIGH | LOW | P1 |
| Durable undo/history after persistence | MEDIUM | MEDIUM | P2 |
| Section-wide AI rewrite | MEDIUM | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Competitor A | Competitor B | Our Approach |
|---------|--------------|--------------|--------------|
| AI rewrite review before apply | Many AI writing tools use one-click replacement | Some use side-by-side comparison before apply | Keep the compare/edit/revert flow already shipped in v3.8 |
| Persistence after apply | Mature editors usually persist accepted text immediately | Lightweight tools often leave it as temporary text until manual copy | Persist accepted rewrite directly in app data so no copy/paste step is required |
| Suggestion history | Some editors expose version history | Many do not | Defer history and focus on reliable accepted-state persistence |

## Sources

- Local milestone history: `.planning/MILESTONES.md`
- Local product context: `.planning/PROJECT.md`
- Local UI behavior: `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`
- Local builder workflow: `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`

---
*Feature research for: persisted accepted AI bullet rewrites*
*Researched: 2026-03-13*
