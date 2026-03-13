# Feature Research

**Domain:** Persisting accepted AI bullet rewrites in an existing resume builder
**Researched:** 2026-03-13
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Replace the targeted bullet, not add a duplicate | Users interpret "rewrite this bullet" as editing the chosen bullet in place | MEDIUM | Requires a stable mapping from source bullet to accepted replacement across save and reload. |
| Persist accepted rewrites across refresh and resume reopen | Draft-only AI help feels broken if accepted changes disappear | MEDIUM | Must survive builder close/reopen and feed preview/export consistently. |
| Preserve explicit accept/reject control | Resume users need confidence they are not silently saving AI text | LOW | Existing compare/edit/accept flow should remain the trust boundary. |
| Clear saved-state feedback after persistence | Users need to know when an accepted rewrite is only local versus actually saved | LOW | Reuse existing snackbar/save status patterns in the builder. |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Resume-specific rewrites that do not mutate the global bullet library | Lets a user tailor the same base bullet differently per resume/job | MEDIUM | Strong fit for Resume Hub's per-application tailoring workflow. |
| Editable accepted rewrite before save | Keeps AI assistive instead of authoritative | LOW | Already shipped locally; persistence should preserve this capability. |
| Reversible persistence-aware replacement | Users can restore the source bullet without re-running AI | MEDIUM | Valuable if the persisted format preserves source bullet identity and original text context. |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Persist every generated AI suggestion attempt | Feels like useful history/audit | Adds storage noise and contradicts the scoped user decision for accepted rewrites only | Keep generated suggestions ephemeral until the user accepts one |
| Automatically overwrite the source bullet on generation | Feels faster and more magical | Breaks trust, makes AI changes feel unsafe, and complicates undo | Preserve explicit review and accept before any save |
| Mutate the master bullet library for every accepted rewrite | Seems simpler than resume-specific state | Can unintentionally affect other resumes and future tailoring workflows | Persist replacement at the resume layer first |

## Feature Dependencies

```text
[Persist accepted rewrite]
    └──requires──> [Stable source bullet identity]
                       └──requires──> [Deterministic save payload]

[Saved-state feedback] ──enhances──> [Persist accepted rewrite]

[Resume-specific replacement] ──conflicts──> [Global bullet mutation]
```

### Dependency Notes

- **Persist accepted rewrite requires stable source bullet identity:** The system must know which original bullet is being replaced after reload, reorder, and export.
- **Stable source bullet identity requires deterministic save payload:** Array-index writes are too brittle once sections, ordering, and selection change.
- **Saved-state feedback enhances persist accepted rewrite:** Users need visible confirmation that accepted AI text moved from draft to stored resume data.
- **Resume-specific replacement conflicts with global bullet mutation:** The same library bullet may be reused differently across resumes, so persisting at the wrong layer can leak changes. 

## MVP Definition

### Launch With (v1)

- [ ] Persist accepted rewrite as the replacement for a specific selected bullet in a saved resume
- [ ] Reload the resume builder and preview/export surfaces with the persisted replacement still applied
- [ ] Preserve clear accept/reject and saved-state messaging so AI changes remain user-controlled

### Add After Validation (v1.x)

- [ ] Revert a previously persisted rewrite back to the original bullet without re-generating AI output
- [ ] Show a compact "rewritten by AI" marker or history detail only if users need better traceability

### Future Consideration (v2+)

- [ ] Suggest and persist multiple rewrite options per bullet
- [ ] Maintain a saved rewrite history across resumes/jobs
- [ ] Offer library-wide promotion of a resume-specific accepted rewrite

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Persist accepted replacement for a targeted bullet | HIGH | MEDIUM | P1 |
| Reload/export with persisted replacement intact | HIGH | MEDIUM | P1 |
| Clear persisted save feedback | MEDIUM | LOW | P1 |
| Revert a persisted replacement | MEDIUM | MEDIUM | P2 |
| Saved rewrite history | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Competitor A | Competitor B | Our Approach |
|---------|--------------|--------------|--------------|
| AI rewrite acceptance | Usually presented as "replace text" in the editor | Usually presented as "apply suggestion" inline | Keep Resume Hub's compare/edit/accept model and make acceptance persist reliably |
| Persistence scope | Often opaque whether change is draft-only or saved | Often tied directly to document editor state | Be explicit: accepted rewrite becomes part of the saved resume, unaccepted suggestions do not |
| Reusability | Some tools treat AI output as document-specific | Some tools treat AI output as generic suggestion history | Favor resume-specific persistence because tailoring per application is core product behavior |

## Sources

- `.planning/PROJECT.md` — milestone goal and scope boundaries
- `.planning/MILESTONES.md` — shipped AI rewrite capabilities in v3.8
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` — current accept/edit/revert flow
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` — current "applied to draft" behavior

---
*Feature research for: Persisting accepted AI bullet rewrites in an existing resume builder*
*Researched: 2026-03-13*
