# Project Research Summary

**Project:** Resume Hub
**Domain:** Resume authoring web app (v2.2 UX foundation)
**Researched:** 2026-03-03
**Confidence:** HIGH

## Executive Summary

v2.2 should be executed as a focused UX-foundation milestone: standardize theming, enable in-flow bullet creation during Resume Builder, and rework global navigation for clearer task orientation. Research across stack, features, architecture, and pitfalls converges on a low-risk brownfield strategy that reuses current React + MUI + Redux/RTK Query patterns rather than introducing new frameworks.

The highest-value table stakes are: consistent accessible theme tokens, add-bullet without leaving build flow, reliable post-create synchronization, and predictable desktop/mobile nav behavior. The main risk is regression in fragile builder/nav paths due to state coupling and duplicated route/layout logic. Mitigation is phase ordering (theme -> nav shell -> builder flow -> hardening), single-source contracts (theme tokens + route metadata), and targeted regression coverage before milestone closure.

## Key Findings

### Recommended Stack

No npm stack expansion is required for v2.2. The correct approach is to extend existing platform primitives already in production.

**Core technologies:**
- `@mui/material` + Emotion: theme token system and component-level UX consistency without adding a second styling runtime.
- `@reduxjs/toolkit` + existing UI slice: persist/manage UI preferences and nav UX state through current global state conventions.
- `react-router-dom`: metadata-driven nav structure and active-state correctness.
- RTK Query (`bulletsApi`, `resumesApi`): in-flow bullet create/link/sync with cache invalidation and predictable data refresh.

**Stack additions (code-level, not package-level):**
- `client/src/app/theme/tokens.ts` and `client/src/app/theme/index.ts` for centralized semantic theming.
- Optional nav composition helpers (`NavItemGroup`, `UserMenu`) to remove hard-coded duplication.
- `AddBulletInlineDialog` in build-resume flow to keep creation in context.

### Expected Features

The milestone should stay constrained to UX foundation work that directly improves completion flow and navigation clarity.

**Must have (table stakes):**
- App-wide theme token consistency with accessible state colors.
- In-flow “Add Bullet” within Select Content step.
- Immediate post-create synchronization so new bullets are visible/selectable without refresh.
- Navbar IA refresh with stable active states.
- Mobile drawer parity with desktop navigation model.

**Should have (competitive):**
- Context-aware quick-create with optional work-history prelinking.
- Semantic workflow color cues for status/selection feedback.

**Defer (v2+):**
- User theme customization/builder.
- Command palette or behavior-driven personalization.

### Architecture Approach

Use a contracts-first brownfield refactor: centralize theme tokens, centralize route/nav metadata, and keep side effects in container components (`BuildResumeWorkflow`) while step components remain presentational. Reuse existing API contracts and only add thin orchestration around create-link-select flows.

**Major components:**
1. Theme foundation (`app/theme/*`) — single source of design tokens and MUI overrides.
2. Navigation shell (`NavigationBar` + shared route metadata) — one behavior model for desktop/mobile.
3. Resume build integration (`SelectContentStep` + inline dialog + workflow callbacks) — create/link/select bullet in-place.

### Critical Pitfalls

1. **Tokenless theming sprawl** — prohibit ad-hoc color literals; require semantic tokens in touched UI files.
2. **Builder state regression after inline create** — funnel create success through one canonical selection update path.
3. **Nav route/layout duplication** — consolidate authenticated shell and nav metadata before visual polish.
4. **Cross-feature UX inconsistency** — enforce a v2.2 UX contract for focus/spacing/feedback states.
5. **Regression blind spots in fragile flows** — add targeted tests for create/select persistence, preview/PDF parity, and mobile nav.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 30: Theme Foundation and UX Contract
**Rationale:** All downstream UX work depends on shared tokens and state semantics.
**Delivers:** `app/theme` token/factory modules, `main.tsx` migration, core component override baseline, v2.2 UX acceptance checklist.
**Addresses:** Theming table stakes and consistency requirements.
**Avoids:** Tokenless sprawl and cross-feature visual drift.

### Phase 31: Navigation Shell Refactor and Navbar Rework
**Rationale:** Route/nav consistency should be stabilized before adding more workflow interactions.
**Delivers:** Metadata-driven nav grouping/order, robust active-state matching, desktop/mobile parity under one auth shell.
**Uses:** Existing `react-router-dom`, MUI AppBar/Drawer patterns.
**Implements:** Architecture boundary between route metadata and nav rendering.

### Phase 32: In-Flow Bullet Creation Integration
**Rationale:** With visual and navigation foundations stable, builder-flow changes are safer and easier to validate.
**Delivers:** Select Content “Add Bullet” CTA, inline dialog, create->optional-link->auto-select synchronization.
**Uses:** Existing RTK Query bullet endpoints and workflow reducer patterns.
**Implements:** In-flow authoring architecture in `BuildResumeWorkflow`.

### Phase 33: Regression Hardening and UAT Verification
**Rationale:** v2.2 risk is integration regression, not feature novelty.
**Delivers:** Targeted integration tests and UAT matrix for builder selection persistence, preview/PDF parity, and responsive navigation.
**Addresses:** Known fragile paths and performance watchpoints.

### Phase Ordering Rationale

- Theme contract first prevents rework and visual drift across nav and builder work.
- Nav shell before builder reduces layout/route churn while integrating inline create UX.
- Inline create after foundations limits state complexity to one major moving piece at a time.
- Final hardening phase is required due known fragility in builder and route behavior.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 32:** Work-history prelink edge cases and mutation/cache reconciliation rules.
- **Phase 33:** Minimum viable test matrix (integration vs e2e) for highest-risk flows.

Phases with standard patterns (skip research-phase):
- **Phase 30:** MUI tokenization and provider migration are established patterns in this codebase.
- **Phase 31:** Metadata-driven nav rendering is straightforward with current router setup.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | v2.2 requires no dependency expansion; patterns already implemented in repo. |
| Features | HIGH | Priorities and boundaries are clear across requirements and research artifacts. |
| Architecture | HIGH | Existing component boundaries support incremental contracts-first refactor. |
| Pitfalls | HIGH | Risks map directly to known fragile areas and have concrete mitigations. |

**Overall confidence:** HIGH

### Gaps to Address

- Work-history prelink behavior when no role context is selected: define explicit UX fallback in phase planning.
- Active-route matching edge cases (nested/dynamic routes): validate route matrix before finalizing nav metadata.
- Performance acceptance thresholds for builder/nav interactions: define measurable targets in Phase 33 plan.

## Sources

### Primary (HIGH confidence)
- `.planning/research/STACK.md` — v2.2 stack decisions and integration points.
- `.planning/research/FEATURES.md` — table stakes, prioritization, and scope boundaries.
- `.planning/research/ARCHITECTURE.md` — recommended component boundaries and build order.
- `.planning/research/PITFALLS.md` — regression risks and prevention strategy.

---
*Research completed: 2026-03-03*
*Ready for roadmap: yes*
