# Feature Research

**Domain:** Resume-builder accepted AI bullet replacement persistence
**Researched:** 2026-03-13
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Accepted rewrite replaces the selected bullet in-context | If the user accepts an AI rewrite, they expect the resume preview/export to reflect that exact replacement for that bullet. | MEDIUM | Current builder already supports local override display; this milestone adds persistence so the replacement survives reload and return visits. |
| Accepted rewrite survives refresh and reopen | "Accept" implies saved progress, not a temporary draft that disappears on navigation. | MEDIUM | Requires hydrating saved replacement data back into builder state when loading a resume. |
| Original bullet remains user-controlled until acceptance | Resume builders must preserve trust; users expect review before content changes become saved output. | LOW | Existing dialog already has compare/edit/accept/revert behavior and should remain the gate before persistence. |
| Saved-state feedback after acceptance | Users need confirmation that the accepted rewrite is now durable, not just previewed. | LOW | Should reuse the existing resume save/update feedback patterns rather than invent a new status model. |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Resume-local replacement instead of global bullet mutation | Lets the same source bullet stay reusable while one resume gets a tailored AI-enhanced version. | MEDIUM | This preserves the bullet library as source evidence while supporting per-resume tailoring. |
| Editable accepted rewrite before persistence | Users get AI speed without losing authorial control. | LOW | Already present in `AiRewriteDialog`; milestone should preserve it end-to-end into saved state. |
| Reversible post-save behavior in builder | Users can trust AI help more when they can undo or swap out accepted text later. | MEDIUM | Strong v1.1 candidate if not fully included now; depends on how persisted overrides are modeled and exposed back to the builder. |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Auto-save every generated rewrite | Feels convenient and "AI-native" | Persists unreviewed model output, weakens trust, and creates noisy saved state that users did not approve. | Save only on explicit accept. |
| Global bullet library overwrite | Seems simpler because there is only one bullet text to update | Breaks reuse semantics across resumes and work-history references, and can destroy original evidence wording. | Keep accepted rewrite resume-local. |
| Rewrite history for every generation in v1 | Sounds useful for experimentation | Adds storage, UI, and recovery complexity before the core persistence path is validated. | Start with one accepted replacement per bullet per resume. |

## Feature Dependencies

```text
[Persisted accepted rewrite]
    └──requires──> [Resume-local storage shape]
                       └──requires──> [Resume update DTO/service support]

[Builder hydration]
    └──requires──> [Persisted accepted rewrite]

[Saved-state feedback] ──enhances──> [Persisted accepted rewrite]

[Global bullet mutation] ──conflicts──> [Resume-local storage shape]
```

### Dependency Notes

- **Persisted accepted rewrite requires resume-local storage shape:** The app needs a place on `Resume` to store accepted replacement text without mutating shared bullet records.
- **Resume-local storage shape requires resume update DTO/service support:** The current resume save path only persists sections and selected bullet IDs, so accepted rewrite data needs explicit DTO/service handling.
- **Builder hydration requires persisted accepted rewrite:** Saved replacements only matter if reopening the resume reconstructs the accepted state in preview/export.
- **Saved-state feedback enhances persisted accepted rewrite:** Users need durable confirmation after acceptance to trust that the replacement actually stuck.
- **Global bullet mutation conflicts with resume-local storage shape:** The two models encode different ownership rules and should not be mixed in one milestone.

## MVP Definition

### Launch With (v1)

- [x] Accepted AI rewrite can replace one selected bullet for the current resume only — core user outcome
- [x] Accepted replacement persists in the database and reloads back into the builder/preview/export flow — validates durability
- [x] User must explicitly accept before persistence — preserves trust and content control
- [x] Saved replacement can still be edited before acceptance — preserves the current human-in-the-loop flow

### Add After Validation (v1.x)

- [ ] Revert a previously persisted accepted rewrite back to the original bullet — add after the saved model is stable
- [ ] Visual indicator that a bullet is using a persisted AI-assisted replacement — add once save/hydration works cleanly

### Future Consideration (v2+)

- [ ] Full rewrite history per bullet per resume — defer until there is evidence users need audit/history
- [ ] Promote accepted rewrite into the shared bullet library — defer until product semantics for global evidence editing are explicit
- [ ] Batch multi-bullet rewrite acceptance — defer because it increases risk of accidental low-trust content changes

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Persist accepted replacement on resume | HIGH | MEDIUM | P1 |
| Hydrate saved replacement back into builder/preview/export | HIGH | MEDIUM | P1 |
| Explicit accept gate before save | HIGH | LOW | P1 |
| Revert persisted accepted rewrite | MEDIUM | MEDIUM | P2 |
| AI-assisted badge/history UI | LOW | MEDIUM | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Competitor A | Competitor B | Our Approach |
|---------|--------------|--------------|--------------|
| AI rewrite review before save | Typical AI resume tools show compare-and-accept before applying | Lightweight assistants often inject text directly into editor | Keep explicit compare/edit/accept because it matches the project's trust-preserving AI stance |
| Persisted per-document rewrite | Document editors usually save accepted AI edits into the current document, not a global snippet library | Generic writing tools often only preserve final document text | Save accepted rewrite at the resume level, not on the shared bullet entity |
| AI generation history | Some editors expose version history | Many tools omit structured AI history entirely | Defer history until the core persisted replacement path proves valuable |

## Sources

- `.planning/PROJECT.md` — milestone goal and out-of-scope decisions
- `.planning/MILESTONES.md` — shipped AI rewrite capabilities from v3.8
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` — current accept/edit/revert behavior
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` — current draft-only acceptance flow
- `client/src/features/resumes/redux/builderSlice.ts` — current local `bulletOverrides` model

---
*Feature research for: Resume-builder accepted AI bullet replacement persistence*
*Researched: 2026-03-13*
