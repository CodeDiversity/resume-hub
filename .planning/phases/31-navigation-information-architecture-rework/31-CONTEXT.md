# Phase 31: Navigation Information Architecture Rework - Context

**Gathered:** 2026-03-03
**Status:** Ready for planning

<domain>
## Phase Boundary

Reorganize authenticated app navigation into a task-oriented information architecture that improves destination discovery while preserving correct, predictable active-state behavior across desktop and mobile navigation surfaces.

</domain>

<decisions>
## Implementation Decisions

### Primary IA grouping and labels
- Move from a single flat set of top-level nav links to a workflow-oriented grouped IA.
- Use an action-oriented primary destination label: `Build Resume` (instead of `Resume Builder`).
- Group profile-detail destinations under `Profile` rather than keeping all profile pages as top-level entries.
- Dashboard role is left to Claude's discretion (summary-home vs secondary utility positioning) so long as task discoverability improves.

### Active-route contract
- Use segment-aware active matching (exact route or slash-boundary child routes), not raw `startsWith` behavior.
- Child/detail routes map explicitly to parent destination active states:
  - `/bullets/add`, `/bullets/:id` -> `Bullets`
  - `/jobs/:id`, `/jobs/:id/parse` -> `Jobs`
- For grouped `Profile` IA, show parent active state plus sub-destination active indication where subitems are visible.
- For protected routes outside primary IA (for example `/onboarding`), show no forced active primary destination.

### Mobile drawer parity
- Mobile drawer mirrors grouped IA as sectioned lists with visible group headers.
- Profile sub-destinations remain visible in drawer for one-tap access (not hidden behind an extra hub page).
- Drawer behavior remains navigate + auto-close after destination selection.
- Account utilities (email/logout) move to a dedicated drawer footer utility block rather than mixing with primary destinations.

### Claude's Discretion
- Exact group names and ordering (for example, `Prepare`, `Build`, `Track`, `Profile`) as long as they remain task-oriented.
- Whether Dashboard is visually prioritized first or de-emphasized within grouped IA.
- Final microcopy for section headers and utility labels.
- Exact visual treatment of grouped headers, spacing, and mobile footer utility styling within existing theme semantics.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/components/navigation/NavigationBar.tsx`: existing desktop button row + mobile drawer implementation, auth-aware rendering, and focus-visible class hooks.
- `client/src/App.tsx`: canonical route map used to define parent/child active-route mapping behavior.
- `client/src/components/navigation/__tests__/NavigationBar.theme.test.tsx`: current active-indicator and semantics tests that can be extended for new IA behavior.
- `client/src/components/navigation/__tests__/NavigationBar.a11y.test.tsx`: accessibility baseline for keyboard/focus/drawer interactions.

### Established Patterns
- Phase 30 semantics already enforced in nav: `aria-current`, active indicator affordances, semantic focus ring classes.
- MUI `AppBar`, `Button`, `Drawer`, `ListItemButton` composition is the existing shell pattern to preserve.
- Mobile and desktop nav currently share a single `navItems` source, which is a strong base for parity-preserving grouped IA.

### Integration Points
- Route-to-nav mapping lives in `NavigationBar.tsx` (`isActive` and nav item definitions) and must align with `App.tsx` routes.
- Desktop grouping and mobile drawer grouping must derive from the same IA model to satisfy NAV-03 parity.
- Existing nav tests should become regression gates for grouped IA behavior and segment-aware active matching.

</code_context>

<specifics>
## Specific Ideas

- Keep active-state semantics introduced in Phase 30 as non-regression constraints while changing IA structure.
- Prefer a task-oriented grouping model that reduces scan cost versus the current 10-item flat nav.
- Keep mobile discoverability strong by avoiding hidden second-step navigation for profile sub-destinations.

</specifics>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope.

</deferred>

---

*Phase: 31-navigation-information-architecture-rework*
*Context gathered: 2026-03-03*
