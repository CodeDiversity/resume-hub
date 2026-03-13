# Pitfalls Research

**Domain:** Persisted accepted AI bullet rewrites in an existing resume builder
**Researched:** 2026-03-13
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Draft-save mismatch

**What goes wrong:**
The accepted rewrite appears in preview immediately, but save/reload restores the original bullet because only `bulletOverrides` changed.

**Why it happens:**
The current accept flow updates Redux draft state only, while persistence uses a separate resume payload mapping path.

**How to avoid:**
Add an explicit transform from accepted override state into the canonical persisted model and verify it through save, refetch, and reload tests.

**Warning signs:**
Preview looks correct before save, but refresh or reopening the builder shows old text.

**Phase to address:**
Phase 79 foundation/data-model decision

---

### Pitfall 2: Wrong ownership model for bullets

**What goes wrong:**
Persisting the accepted rewrite mutates a shared bullet and unintentionally changes other resumes, or the team duplicates bullet text in resume JSON without a clear contract.

**Why it happens:**
Bullets are reusable entities today, but tailored resume output is resume-specific; persistence can target either layer.

**How to avoid:**
Make ownership explicit in requirements and roadmap success criteria before implementation. Test cross-resume behavior.

**Warning signs:**
One accepted rewrite changes multiple resumes, or server/client code starts storing the same bullet content in two places without one source of truth.

**Phase to address:**
Phase 79 foundation/data-model decision

---

### Pitfall 3: Incomplete cache invalidation

**What goes wrong:**
The database updates correctly, but builder panels, preview, dashboard, or exported PDF continue showing stale bullet text.

**Why it happens:**
Resume and bullet data are cached in multiple client paths; a single mutation can leave one surface stale if tags are incomplete.

**How to avoid:**
Define which queries must invalidate after persistence and verify parity across builder, preview, and any resume lists.

**Warning signs:**
Saved snackbar appears, but one surface still shows pre-rewrite content until a hard reload.

**Phase to address:**
Phase 80 integration and UX feedback

---

### Pitfall 4: Silent AI overwrite

**What goes wrong:**
Users lose trust because accepting or saving AI output overwrites content without a clear review boundary or post-save confirmation.

**Why it happens:**
It is tempting to collapse “generate”, “accept”, and “save” into one action to simplify implementation.

**How to avoid:**
Keep generate, accept, and save as explicit states with visible messaging about when content is draft-only versus persisted.

**Warning signs:**
Users cannot tell whether a change is local, accepted, or saved; bug reports mention “AI changed my resume.”

**Phase to address:**
Phase 80 integration and UX feedback

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Reusing `bulletOverrides` as permanent persisted state | Fastest implementation | Refresh/state divergence and hidden coupling | Never |
| Duplicating accepted text into resume JSON and bullet rows without a contract | Avoids up-front ownership decision | Conflicting data sources and hard-to-debug rendering bugs | Never |
| Skipping reload/refetch tests because preview already updates | Faster merge | High risk of stale or lossy persistence bugs | Never |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Builder accept flow | Treat `onAccept` as equivalent to persistence | Keep it as draft acceptance until save or explicit persistence completes |
| RTK Query resume caching | Invalidate only `Resume` or only `Bullet` queries | Invalidate every surface that can render the changed text |
| Prisma resume update | Update resume JSON without reconciling bullet ownership | Encode one canonical persistence rule and test it end-to-end |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Excessive refetching after every dialog interaction | UI flicker and unnecessary network churn | Persist only on explicit save/confirmation, not on every generation/edit keystroke | Immediately noticeable in normal use |
| Writing whole resume payload for tiny bullet changes without guardrails | More conflict risk and larger mutation surface | Keep update payload deterministic and scoped to necessary persisted fields | Breaks as builder complexity grows |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Persisting raw prompt/response logs unnecessarily | Stores more AI-derived content than product requires | Store only accepted text changes in v3.9 |
| Skipping ownership/user checks on any new persistence endpoint | Cross-user or cross-resume mutation risk | Reuse authenticated resume/bullet service boundaries and tests |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| “Applied” message when change is still draft-only | Users think work is saved when it is not | Differentiate draft-applied versus persisted-saved feedback |
| Hidden multi-resume impact of a saved rewrite | Users may accidentally change content used elsewhere | Make bullet ownership behavior explicit in copy and product rules |
| No post-save visibility of the accepted rewrite | Users doubt whether the save worked | Refetch and render the persisted text immediately after save |

## "Looks Done But Isn't" Checklist

- [ ] **Accepted rewrite persistence:** Verify refresh and builder re-entry keep the new text
- [ ] **Ownership rule:** Verify whether changing one bullet affects other resumes and that behavior matches requirements
- [ ] **Preview parity:** Verify on-screen preview and PDF/export use persisted text after save
- [ ] **Feedback copy:** Verify users can distinguish draft acceptance from durable save

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Draft-save mismatch | MEDIUM | Fix save transform, invalidate caches, and backfill tests around reload parity |
| Wrong ownership model | HIGH | Pause rollout, clarify contract, migrate data or revert conflicting writes |
| Incomplete cache invalidation | LOW | Add missing invalidation/refetch paths and regression tests |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Draft-save mismatch | Phase 79 | Save, refresh, and reopen show persisted replacement |
| Wrong ownership model | Phase 79 | Cross-resume behavior matches requirement contract |
| Incomplete cache invalidation | Phase 80 | Builder, preview, and lists all reflect saved text |
| Silent AI overwrite | Phase 80 | UI copy and flow clearly separate generate, accept, and save |

## Sources

- Local codebase behavior in `AiRewriteDialog`, `BuildResumeWorkflow`, and `useResumeBuilder`
- Existing resume persistence model in `server/src/resumes/resumes.service.ts`
- Existing data model in `server/prisma/schema.prisma`
- Existing codebase concern notes in `.planning/codebase/CONCERNS.md`

---
*Pitfalls research for: persisted accepted AI bullet rewrites*
*Researched: 2026-03-13*
