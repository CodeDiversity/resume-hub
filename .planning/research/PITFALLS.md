# Pitfalls Research

**Domain:** Brownfield UX enhancement on existing Resume Hub app (v2.2)
**Researched:** 2026-03-03
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Tokenless Theming Sprawl

**What goes wrong:**
Theme changes are implemented ad hoc with hardcoded colors in many components, creating visual drift and making future palette updates expensive.

**Why it happens:**
The codebase already has large UI files and historically incremental UI work; quick style overrides feel faster than introducing shared tokens.

**How to avoid:**
Create a single theme contract first (semantic tokens, light/dark-safe defaults, component-level overrides) and ban raw hex usage in feature components unless justified.

**Warning signs:**
New PRs introduce repeated color literals, inconsistent button/alert colors across pages, or one-off `sx` overrides duplicating intent.

**Phase to address:**
v2.2 Phase 30 - Theme Foundation and Tokenization.

---

### Pitfall 2: Resume Builder Regression From In-Flow "Add New Bullet"

**What goes wrong:**
Adding bullet creation inside the Resume Builder breaks current selection semantics (selected bullets/work history syncing), causing deselection bugs or stale preview data.

**Why it happens:**
`ResumeBuilder.tsx` is already large and manages interdependent state; adding creation flows introduces more async state transitions in a fragile area.

**How to avoid:**
Isolate bullet creation into a focused child flow (modal/drawer + explicit success callback), then update canonical builder state through one reducer/action path rather than multiple local mutations.

**Warning signs:**
After creating a bullet, selected checkboxes reset, preview/PDF mismatch reappears, or newly created bullet is missing until full page refresh.

**Phase to address:**
v2.2 Phase 31 - Build Flow Bullet Creation Integration.

---

### Pitfall 3: Navigation Rework Reintroduces Route/Layout Duplication

**What goes wrong:**
Navbar UX changes are patched route-by-route, recreating duplicated wrappers and inconsistent nav behavior between pages/breakpoints.

**Why it happens:**
`App.tsx` already has repeated protected-route/layout patterns; UX rework pressure can encourage local fixes instead of route architecture cleanup.

**How to avoid:**
Refactor to a single authenticated layout shell before visual polish, then apply navbar behavior once (active state, mobile drawer, spacing, logout/menu behavior).

**Warning signs:**
Different pages render nav with different spacing, active-link rules differ, mobile drawer works on some routes but not others.

**Phase to address:**
v2.2 Phase 32 - Navigation Shell Refactor and Navbar UX Rework.

---

### Pitfall 4: Cross-Feature Visual/Interaction Inconsistency

**What goes wrong:**
Theming, navbar, and in-flow bullet creation land independently and produce mismatched interaction patterns (focus states, spacing rhythm, feedback states).

**Why it happens:**
Multiple UX-heavy changes touch separate feature folders; without shared acceptance criteria, each change can be “locally correct” but globally inconsistent.

**How to avoid:**
Define a v2.2 UX contract (component states, spacing scale, typography hierarchy, snackbar/form feedback rules) and enforce it in PR checklist + review.

**Warning signs:**
Primary actions look different by page, inconsistent hover/focus treatment, inconsistent empty/loading/error visuals.

**Phase to address:**
v2.2 Phase 30 (define standards) and Phase 33 (integration audit).

---

### Pitfall 5: Incomplete Regression Coverage for Fragile Paths

**What goes wrong:**
Feature work ships with passing unit tests but misses critical workflow regressions: build-flow selection, preview/PDF parity, and responsive navbar behavior.

**Why it happens:**
Known test gaps exist in page-level and service-level coverage, while fragile areas (Resume PDF + Resume Builder) are complex and lightly covered.

**How to avoid:**
Add targeted integration/e2e checks for: create bullet in builder, selection persistence, preview/PDF parity, route navigation consistency on desktop/mobile.

**Warning signs:**
Manual QA repeatedly catches state mismatches, visual regressions, or route-specific breakage not detected by CI.

**Phase to address:**
v2.2 Phase 33 - Regression Hardening and UAT Verification.

---

### Pitfall 6: Performance Degradation From New UI Layers

**What goes wrong:**
Theming and navbar changes add render churn, and in-flow bullet creation triggers expensive re-renders in already large components.

**Why it happens:**
Large component boundaries and broad state updates amplify the cost of additional providers, callbacks, and derived state.

**How to avoid:**
Stabilize boundaries (memoized selectors/components, smaller feature slices), and profile key routes after each v2.2 phase before merging.

**Warning signs:**
Noticeable lag toggling selections, sluggish drawer/nav interactions on mobile, delayed preview updates after bullet creation.

**Phase to address:**
v2.2 Phase 31 (builder flow) and Phase 32 (navbar), verified in Phase 33.

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcode colors in `sx` near feature code | Fast visual tweaks | Theme drift, costly rebrand, inconsistent accessibility | Only as temporary spike code removed before merge |
| Add inline bullet-creation logic directly in `ResumeBuilder.tsx` | Faster initial implementation | More state coupling in a 400+ line fragile component | Never for production merge |
| Patch navbar behavior per page route | Quick bug fixes | Route duplication and inconsistent UX | Only hotfixes with follow-up refactor ticket in same milestone |
| Skip mobile nav verification | Faster release | Broken drawer/overflow in production | Never |

## Integration Gotchas

Common mistakes when connecting to internal services and app subsystems.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Resume Builder + Bullet create API | Optimistically append new bullet without reconciling canonical selected IDs | Re-fetch/normalize bullet entities and merge through one selection update path |
| Navbar + Router layout | Mixing old per-route wrappers with new layout shell | Migrate all protected routes to a single shell before UX polish |
| Theme provider + feature styles | Combining global tokens with many local color overrides | Use semantic tokens and component overrides, minimize per-feature color literals |
| Preview + PDF rendering | Updating preview logic only | Keep shared mapping/utilities so preview and PDF consume the same section semantics |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Recomputing section/bullet derivations on every keystroke | Builder lag while editing/creating bullets | Memoize derived maps/selectors and isolate updates | Noticeable with 150+ bullets and multiple work-history entries |
| Full app re-render on theme/nav state changes | Nav interactions feel heavy; panel flicker | Keep theme object stable, split stateful nav concerns | Noticeable on lower-end mobile devices |
| Triggering full data refetch after each in-flow bullet save | Network chatter and stale UI flashes | Use targeted cache invalidation/update for bullet lists | Frequent in fast multi-bullet editing sessions |

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Rendering user-authored bullet text with unsafe HTML transforms | XSS in preview/build views | Keep bullet rendering as plain text; sanitize any rich text path |
| Relaxing auth guard during navbar refactor | Unauthenticated route access | Keep `ProtectedRoute` semantics intact with centralized layout migration |
| Logging full resume payloads for debugging in client/server | Sensitive user data exposure | Redact payload logs and keep structured minimal diagnostics |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| "Add New Bullet" opens contextless form | User loses where bullet will appear | Prefill source context (job/work history) and confirm placement on save |
| Theme changes reduce contrast in secondary states | Hard-to-read forms, accessibility failures | Validate contrast for all semantic states (default, hover, disabled, error) |
| Navbar rework hides current location cues | Users get lost in build workflow | Preserve active state + page title + breadcrumb/step context where relevant |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Theme rollout:** All semantic states verified (hover/focus/disabled/error), not just default state colors.
- [ ] **In-flow bullet creation:** Newly created bullet appears selected and persists through save/reload.
- [ ] **Preview/PDF parity:** Same selected bullets/work-history content in both outputs after add/edit flows.
- [ ] **Navbar UX:** Desktop + mobile behavior verified across all protected routes.
- [ ] **Regression coverage:** CI includes tests for build-flow selection persistence and navigation shell consistency.

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Tokenless theming sprawl | MEDIUM | Introduce semantic token map, replace repeated literals in touched features, add lint/check rule for raw color literals |
| Builder selection regression after add-bullet | HIGH | Revert to last known good selection reducer path, add failing regression test first, then reintroduce flow behind feature flag |
| Navbar inconsistency across routes | MEDIUM | Consolidate routes under single layout shell, remove duplicate wrappers, run route matrix QA |
| Preview/PDF mismatch | HIGH | Centralize mapping utility used by both renderers, add golden test snapshot for representative resume payload |

## Pitfall-to-Phase Mapping

How v2.2 phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Tokenless Theming Sprawl | Phase 30 - Theme Foundation and Tokenization | No new raw color literals in touched files; consistent semantic token usage in review |
| Build-Flow Selection Regression | Phase 31 - Build Flow Bullet Creation Integration | Add-bullet path keeps selections stable across create/save/reload |
| Route/Layout Duplication in Navbar Rework | Phase 32 - Navigation Shell Refactor and Navbar UX Rework | All protected routes use one shell; nav parity desktop/mobile confirmed |
| Cross-Feature UX Inconsistency | Phase 30 + Phase 33 | UX checklist passes across builder, nav, and global forms/feedback |
| Regression Coverage Gaps | Phase 33 - Regression Hardening and UAT Verification | CI includes targeted integration/e2e cases for v2.2 critical flows |
| Performance Degradation | Phase 31/32, validated in Phase 33 | Profiling pass shows acceptable interaction latency on key builder/nav paths |

## Sources

- `.planning/PROJECT.md` (project scope, current status, stack, milestone context)
- `.planning/codebase/CONCERNS.md` (known fragile areas, duplication, testing and performance risks)
- `.planning/research/PITFALLS.md` (historical pitfalls from v2.1 integration)
- `.planning/research/ARCHITECTURE.md` (existing navigation/layout and resume-builder architecture patterns)

---
*Pitfalls research for: Resume Hub v2.2 brownfield UX changes (theming, add-new-bullet flow, navbar rework)*
*Researched: 2026-03-03*
