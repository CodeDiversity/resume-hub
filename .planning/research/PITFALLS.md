# Pitfalls Research

**Domain:** Persisting accepted AI bullet rewrites in an existing resume builder
**Researched:** 2026-03-13
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Draft-Persisted Identity Drift

**What goes wrong:**
An accepted AI rewrite appears to replace the source bullet in the builder, but the saved resume writes to the wrong bullet, duplicates content, or loses the replacement after reload.

**Why it happens:**
Teams keep `bulletOverrides` as UI state without defining a canonical persisted mapping between source bullet identity and replacement text.

**How to avoid:**
Persist accepted rewrites through a stable `bulletId`-based replacement model and verify save/load/render paths all use the same source of truth.

**Warning signs:**
Replacement behavior depends on array position, reordered sections show the wrong text, or preview and saved resume disagree after refresh.

**Phase to address:**
Phase 79 foundation and data contract.

---

### Pitfall 2: Silent AI Overwrite

**What goes wrong:**
AI-generated text becomes saved content without a clear user acceptance boundary, and users lose confidence in what was changed.

**Why it happens:**
Persistence gets bolted onto the generation endpoint or accept action without preserving the current review flow.

**How to avoid:**
Keep generation ephemeral, require explicit accept before save, and show persisted-state confirmation only after resume mutation succeeds.

**Warning signs:**
The original bullet disappears before save, users cannot distinguish draft from persisted change, or undo/revert semantics become unclear.

**Phase to address:**
Phase 80 builder persistence UX.

---

### Pitfall 3: Wrong Ownership Layer

**What goes wrong:**
Accepting a rewrite in one resume unintentionally mutates the shared bullet library and changes other resumes.

**Why it happens:**
It seems simpler to update `Bullet.text` directly instead of persisting a resume-specific replacement.

**How to avoid:**
Treat accepted rewrites as resume-owned customization unless product scope explicitly changes to global bullet editing.

**Warning signs:**
Another resume shows unexpected rewritten text or restoring original content requires editing the master bullet.

**Phase to address:**
Phase 79 foundation and data contract.

---

### Pitfall 4: Partial Surface Persistence

**What goes wrong:**
The builder view shows the accepted replacement, but PDF export, public preview, or later builder hydration still render the old bullet.

**Why it happens:**
Only one render path is updated, while other consumers still rely on raw bullet text or old selection structures.

**How to avoid:**
Update preview, PDF, and hydration paths together and verify against a single persisted replacement representation.

**Warning signs:**
Export output differs from builder preview, or re-opening a resume loses only some rewrite behavior.

**Phase to address:**
Phase 81 cross-surface hydration and verification.

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Reusing array index instead of `bulletId` for replacement lookup | Faster implementation | Breaks as soon as order changes or sections are reorganized | Never |
| Keeping persisted rewrite metadata untyped in multiple ad hoc objects | Avoids DTO/schema cleanup | Hydration and test coverage become fragile | Only as a very short-lived internal step inside one phase |
| Adding a separate save endpoint just for accepted rewrites | Feels direct | Splits resume persistence semantics and creates duplicate authorization logic | Only if product requires immediate server-side persist on accept |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Builder draft ↔ save payload | Saving `bulletOverrides` nowhere or everywhere without translation | Add one explicit mapping step from accepted overrides into persisted resume data |
| Resume load ↔ builder hydration | Loading sections and selected bullets but forgetting persisted replacements | Rehydrate accepted rewrite state from the saved resume representation |
| Preview/PDF rendering | Applying overrides only in one render utility | Use the same replacement data in all resume render model consumers |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Persisting verbose AI history blobs per bullet | Save payloads grow quickly and reads become noisy | Store only the accepted replacement data needed for rendering and revert | Noticeable once users revise many bullets across many resumes |
| Recomputing replacement mapping separately in every view | Preview/export mismatch and unnecessary transform churn | Centralize replacement application in shared resume render/model utilities | Breaks first as surfaces multiply |
| Saving on every edit keystroke inside rewrite dialog | Excess server traffic and confusing save state | Keep editing local until explicit save | Breaks immediately in normal usage |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Trusting client-provided bullet ownership blindly | A user could try to replace a bullet they do not own | Reuse authenticated resume ownership checks and validate source bullet context on save |
| Persisting raw prompt/context history unnecessarily | Sensitive job-description or private content sprawl | Store only accepted replacement text and minimal provenance, not full AI conversation state |
| Bypassing existing resume authorization with a custom AI save route | Unauthorized writes or inconsistent auth behavior | Keep persistence inside the existing authenticated resume update boundary |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| "Applied to draft" copy after persistence exists | Users do not know whether the rewrite is really saved | Distinguish draft acceptance from persisted save success |
| No visible mapping to the source bullet | Users fear the wrong bullet changed | Use explicit replacement language tied to the targeted bullet |
| Revert only works before refresh | Users lose confidence in experimentation | Either persist enough data to restore the original or be explicit about the post-save behavior |

## "Looks Done But Isn't" Checklist

- [ ] **Accepted rewrite persistence:** Verify reload still shows the replacement in builder, preview, and export
- [ ] **Source bullet targeting:** Verify the correct bullet is replaced after section reorder or save/reopen
- [ ] **Trust boundary:** Verify generation alone does not modify saved resume data
- [ ] **Resume isolation:** Verify accepting a rewrite in one resume does not change another resume using the same bullet

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Draft-persisted identity drift | MEDIUM | Add explicit persisted mapping, migrate affected saved data if needed, and backfill tests around reload/render parity |
| Silent AI overwrite | LOW | Restore acceptance gate in UI, stop auto-save path, and clarify save messaging |
| Wrong ownership layer | HIGH | Reverse any unintended bullet-library mutations and move saved rewrite state to the resume boundary |
| Partial surface persistence | MEDIUM | Centralize replacement application in shared render/hydration utilities and regression-test all surfaces |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Draft-persisted identity drift | Phase 79 | Accepted replacement survives save/reload with correct bullet targeting |
| Silent AI overwrite | Phase 80 | Generation does not persist until explicit save and messaging reflects the distinction |
| Wrong ownership layer | Phase 79 | Another resume using the same base bullet remains unchanged |
| Partial surface persistence | Phase 81 | Builder preview, export, and re-opened resume render the same accepted replacement |

## Sources

- `client/src/features/resumes/redux/builderSlice.ts`
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- `client/src/features/resumes/utils/resumeRenderModel.ts`
- `server/src/resumes/resumes.service.ts`
- `server/prisma/schema.prisma`
- Existing v3.8 milestone notes in `.planning/MILESTONES.md`

---
*Pitfalls research for: Persisting accepted AI bullet rewrites in an existing resume builder*
*Researched: 2026-03-13*
