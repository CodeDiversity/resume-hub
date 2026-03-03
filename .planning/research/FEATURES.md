# Feature Research

**Domain:** Resume Hub v2.2 UX Foundation (Theming, In-Flow Bullet Creation, Navigation Rework)
**Researched:** 2026-03-03
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Consistent app theming and accessible color tokens across pages | Visual inconsistency reduces trust in a productivity tool | MEDIUM | Centralize in MUI theme (`client/src/main.tsx`) and eliminate ad-hoc colors in components |
| Add-new-bullet action inside Build Resume flow | Users discover missing bullets while tailoring and expect to add without context switching | MEDIUM | Add quick-create entry point in `SelectContentStep` and refresh selected bullet/work-history state after create |
| Clear navbar IA with stable active states and responsive behavior | Multi-page apps are expected to have predictable global navigation | MEDIUM | Rework `NavigationBar` grouping/order and mobile drawer parity; preserve existing auth gating and route behavior |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Context-aware “Add Bullet” from Build Resume pre-linked to selected job/work history | Reduces resume-tailoring friction and keeps users in one flow | HIGH | Depends on job/work history context in draft state and existing link APIs (`linkBullet`) |
| Semantic color system tied to workflow status (selection confidence, visibility states, save/export feedback) | Makes complex resume assembly easier to scan and debug | MEDIUM | Extend theme tokens and map them to workflow components (`WorkflowProgressRail`, step actions, selectors) |
| Task-oriented navigation (primary destinations + resume workflow shortcut) | Faster movement for high-frequency users with fewer misclicks | MEDIUM | Requires nav taxonomy decisions and active-path matching strategy beyond `startsWith` edge cases |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Per-page custom color overrides outside theme | Teams want quick visual tweaks | Creates style drift and inconsistent contrast/accessibility | Enforce theme tokens + limited semantic variants only |
| Full user-facing theme builder in v2.2 | Personalization sounds attractive | High UX/QA surface with low core-value impact right now | Ship curated light theme refinement; defer personalization |
| Multi-level mega-navbar with every route exposed | “Everything one click away” | Increases cognitive load, hurts mobile usability | Keep top-level nav concise; use page-local secondary actions |
| Redirecting to Bullet Library for creation during build flow | Reuses existing page with less coding | Breaks workflow momentum and risks unsaved draft confusion | Modal or inline quick-create within Build Resume flow |

## Feature Dependencies

```text
[Theme token foundation]
    └──requires──> [MUI ThemeProvider baseline in client/src/main.tsx]
                         └──enables──> [Navbar visual rework]
                         └──enables──> [Build Resume step color consistency]

[Add-new-bullet in Build Resume]
    └──requires──> [SelectContentStep entry point]
    └──requires──> [Bullet create mutation + association APIs]
    └──requires──> [Draft state refresh in BuildResumeWorkflow]

[Navbar UX rework]
    └──requires──> [NavigationBar IA update]
    └──requires──> [Route matching rules + mobile drawer parity]

[In-flow bullet creation] ──enhances──> [Build Resume completion rate]
[Aggressive nav expansion] ──conflicts──> [Fast scan + mobile clarity]
```

### Dependency Notes

- **Theming before UI polish:** Theme tokens should land first so navbar/build-flow updates consume one visual system instead of rework churn.
- **In-flow bullet creation depends on existing bullet CRUD and linking:** `useCreateBulletMutation` + work-history link APIs exist, but build-flow integration needs state synchronization logic.
- **Navbar rework is mostly frontend but impacts route semantics:** Active-state logic currently uses `pathname.startsWith(path)` and should be hardened for edge paths.
- **Testing dependency:** Existing workflow/navigation tests should be extended to cover new quick-create and nav-active behavior regressions.

## MVP Definition

### Launch With (v2.2)

Minimum viable product for this milestone.

- [ ] Theme token pass for primary/surface/text/status colors — establish consistent, accessible defaults across app shell and build flow
- [ ] Add-new-bullet action in Build Resume Select Content step — create bullet without leaving flow
- [ ] Post-create synchronization — newly created bullet appears/selects immediately where applicable
- [ ] Navbar information architecture refresh — clearer ordering/grouping and predictable active states
- [ ] Mobile navbar parity — drawer reflects desktop structure and keeps tap count low

### Add After Validation (v2.2.x)

Features to add once core is working.

- [ ] Context prefill in quick-create (target job/work history auto-selected) — add after baseline quick-create is stable
- [ ] Workflow semantic color cues beyond basics — add once usability signals show value
- [ ] Nav “recently used” or pinned links — add only if navigation telemetry shows repeated route hunting

### Future Consideration (v3+)

Features to defer until product-market fit is established.

- [ ] Optional user-selectable themes (still token-constrained) — defer due QA matrix growth
- [ ] Advanced shortcut command palette for navigation/actions — defer until route/action surface stabilizes
- [ ] Adaptive UI personalization by behavior — defer until enough usage data exists

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Theme token foundation and color consistency | HIGH | MEDIUM | P1 |
| Add-new-bullet in Build Resume flow | HIGH | MEDIUM | P1 |
| Post-create bullet sync in current draft | HIGH | MEDIUM | P1 |
| Navbar IA + active-state rework | HIGH | MEDIUM | P1 |
| Mobile drawer parity improvements | MEDIUM | LOW | P1 |
| Context-aware pre-linked quick-create | MEDIUM | HIGH | P2 |
| Expanded semantic workflow color language | MEDIUM | MEDIUM | P2 |
| Personalized themes/command palette | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Competitor A | Competitor B | Our Approach |
|---------|--------------|--------------|--------------|
| App theming consistency | Broad design systems with consistent tokens | Similar token-first theming patterns | Keep one constrained MUI token system optimized for resume workflow clarity |
| In-flow bullet/content add | Often supported as inline add/modals in builders | Mixed; some require context switching | Prioritize in-flow quick-create to preserve momentum |
| Global navigation UX | Usually concise top nav with focused destinations | Some use sidebars with grouped tasks | Rework current top nav for clearer task grouping and mobile parity |

## Sources

- `.planning/PROJECT.md`
- `.planning/ROADMAP.md`
- `client/src/main.tsx`
- `client/src/components/navigation/NavigationBar.tsx`
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- `client/src/features/resumes/components/build-resume/steps/SelectContentStep.tsx`
- `client/src/features/bullets/components/BulletLibrary.tsx`
- `.planning/milestones/v2.1-REQUIREMENTS.md`

---
*Feature research for: Resume Hub v2.2 UX Foundation*
*Researched: 2026-03-03*
