# Pitfalls Research

**Domain:** Resume-builder accepted AI bullet replacement persistence
**Researched:** 2026-03-13
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Global Bullet Mutation Instead of Resume-Local Persistence

**What goes wrong:**
Accepting a rewrite changes the shared bullet library entry, so the rewritten text leaks into other resumes or work-history contexts.

**Why it happens:**
The existing system already has a `Bullet` model, so it is tempting to overwrite the source row instead of modeling resume-local customization.

**How to avoid:**
Persist accepted replacement data on `Resume`, keyed to the bullet ID, and keep the original bullet record unchanged.

**Warning signs:**
One accepted rewrite changes multiple resumes, or the bullet library starts showing AI-tailored text that was meant for only one job context.

**Phase to address:**
Phase 79 foundation and data modeling.

---

### Pitfall 2: Accept Appears Saved But Vanishes After Reload

**What goes wrong:**
The builder preview updates immediately, but reopening the resume loses the accepted rewrite because it was only stored in Redux draft state.

**Why it happens:**
Current `bulletOverrides` already powers preview/PDF locally, which can create a false sense that the normal resume save path already persists the accepted text.

**How to avoid:**
Add explicit resume DTO/service/schema support and hydrate persisted accepted rewrite data back into `bulletOverrides` on resume load.

**Warning signs:**
Preview looks correct before save, but the original bullet returns after refresh, export from another session, or reopening the resume later.

**Phase to address:**
Phase 79 foundation and data modeling.

---

### Pitfall 3: Persisting Unreviewed Model Output

**What goes wrong:**
Generated text is stored before the user explicitly accepts it, reducing trust and creating saved content the user never approved.

**Why it happens:**
Developers optimize for fewer clicks and treat AI output as equivalent to a user edit.

**How to avoid:**
Keep persistence behind the explicit accept action only. Generated candidates remain transient until confirmed.

**Warning signs:**
Database rows appear for canceled or dismissed AI suggestions, or users report saved changes they did not mean to keep.

**Phase to address:**
Phase 80 workflow persistence integration.

---

### Pitfall 4: Hydration Shape Drift Between Saved Data and Render Model

**What goes wrong:**
The app saves one override shape but preview/PDF expects another, causing missing replacements, runtime guards, or partial rendering.

**Why it happens:**
The current UI model was built for ephemeral local state, not a persisted schema contract.

**How to avoid:**
Introduce explicit mapper utilities between persisted resume data and `builderSlice`/render-model structures, backed by client and server tests.

**Warning signs:**
Accepted replacements appear in one surface but not another, especially preview vs PDF vs reopened builder.

**Phase to address:**
Phase 80 workflow persistence integration.

---

### Pitfall 5: No Ownership Validation on Persisted Replacement Targets

**What goes wrong:**
The update path accepts a bullet ID that is not part of the resume or not owned by the user, creating inconsistent or unsafe persisted state.

**Why it happens:**
Resume update flows often trust client payload structure too much once JWT auth is present.

**How to avoid:**
Validate that each persisted accepted rewrite references a bullet already selected for the resume and owned by the authenticated user.

**Warning signs:**
Saved override payloads reference unknown bullet IDs, or malformed data can be written through direct API calls.

**Phase to address:**
Phase 79 foundation and data modeling.

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Reusing raw `any`/`Json` payloads without typed mappers | Faster initial persistence patch | Hidden client/server drift and brittle rendering | Never for this milestone |
| Saving accepted text only in Redux | Fast demo | Data loss after reload and broken user trust | Never |
| Overloading `selectedBullets` with mixed IDs and objects ad hoc | Avoids schema migration discussion | Confusing payload semantics and higher regression risk | Only if wrapped behind explicit typed mappers and backward-compat handling |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Builder accept flow | Treat `onAccept` as the final persistence step | Use `onAccept` for local state, then ensure resume save/update payload carries the persisted replacement |
| Resume update API | Append persisted data without validation | Extend DTO/service validation for ownership and shape |
| Preview/PDF rendering | Apply persisted override in one renderer only | Centralize override application through shared render-model mapping |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Recomputing override merges in many components | Preview feels sluggish as edits grow | Keep one canonical mapping layer and memoized selectors where already appropriate | Moderate resumes with many bullets |
| Storing full generation history in the main resume payload | Resume payloads grow rapidly and save latency increases | Store only the current accepted replacement in v1 | As soon as repeated experimentation becomes common |
| Saving on every keystroke in rewrite edit mode | Excess API chatter and race conditions | Persist only on explicit save/accept | Immediately in active editing sessions |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Trusting client-supplied bullet ownership | User could target bullets outside their own resume context | Verify user ownership and resume membership server-side |
| Persisting raw prompt/job context with accepted text unintentionally | Job description or prompt details may be stored beyond need | Store only the approved replacement payload needed for resume rendering |
| Exposing persisted rewrite internals in public resume payload without intent | Public resume responses may leak AI metadata instead of just final text | Keep public rendering focused on final visible bullet text |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| "Applied to draft" message after a durable save feature | Users cannot tell whether the change is temporary or permanent | Update copy to reflect when the rewrite is saved vs only locally accepted |
| No visible distinction between original and accepted replacement during review | Users may lose track of what changed | Keep explicit original vs rewrite comparison before acceptance |
| Revert removes only local state while leaving persisted data behind | Users think they undid the change but reload brings it back | Tie revert semantics to the persisted model clearly once save behavior exists |

## "Looks Done But Isn't" Checklist

- [ ] **Accepted rewrite persistence:** Verify the replacement survives refresh, logout/login, and reopen
- [ ] **Ownership validation:** Verify invalid or foreign bullet IDs are rejected by the server
- [ ] **Renderer parity:** Verify builder preview and PDF output use the same saved replacement
- [ ] **Original evidence safety:** Verify the shared `Bullet.text` source remains unchanged after acceptance

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Global bullet mutation | HIGH | Restore original bullet data if available, migrate accepted replacements into resume-local storage, and add ownership/regression tests |
| Draft-only persistence bug | MEDIUM | Backfill persisted field via next save, add hydration mapping, and verify reopen flows |
| Shape drift | MEDIUM | Introduce mapper utilities, migrate stored payload if needed, and add end-to-end render parity tests |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Global bullet mutation | Phase 79 | Confirm accepted rewrite changes only the target resume representation |
| Draft-only persistence bug | Phase 79 | Reload saved resume and confirm accepted rewrite remains |
| Persisting unreviewed output | Phase 80 | Confirm dismissed/canceled generations do not write to database |
| Hydration shape drift | Phase 80 | Confirm builder preview and PDF render the same saved text |
| Missing ownership validation | Phase 79 | Confirm invalid bullet targets are rejected in server tests |

## Sources

- `.planning/codebase/CONCERNS.md`
- `.planning/codebase/ARCHITECTURE.md`
- `client/src/features/resumes/redux/builderSlice.ts`
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`
- `server/src/resumes/resumes.service.ts`
- `server/prisma/schema.prisma`

---
*Pitfalls research for: Resume-builder accepted AI bullet replacement persistence*
*Researched: 2026-03-13*
