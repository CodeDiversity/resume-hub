# Phase 31: Navigation Information Architecture Rework - Research

**Researched:** 2026-03-03
**Domain:** React Router + MUI navigation IA refactor (desktop + mobile parity)
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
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

### Deferred Ideas (OUT OF SCOPE)
None - discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| NAV-01 | User can find primary destinations quickly from a reorganized, task-oriented navbar. | Shared IA model with explicit groups/ordering and action-oriented labels reduces scan cost and keeps destinations predictable on desktop + mobile. |
| NAV-02 | User always sees correct active navigation state for current route on desktop and mobile. | Replace `startsWith` with segment-aware route matching + explicit child-route mapping and out-of-IA null-active behavior. |
| NAV-03 | User can use the mobile drawer with the same information architecture and predictable behavior as desktop navigation. | Drive desktop and mobile from one IA schema; render grouped sections consistently in both; preserve navigate-and-close drawer behavior. |
</phase_requirements>

## Summary

Phase 31 should be planned as an IA-model refactor first and a UI render update second. The current `NavigationBar` has one flat `navItems` list and one active-state predicate (`pathname.startsWith(path)`), which is the core blocker for both task-oriented grouping and reliable active highlighting on detail routes.

The lowest-risk implementation path is to introduce a typed navigation information model (groups, items, children, and route-match aliases), derive desktop and mobile UIs from that same model, and isolate route matching logic into a single tested utility. This keeps parity behavior deterministic and avoids duplicate ad hoc active logic in desktop vs drawer render branches.

Tests should be planned as first-class gates: extend existing vitest + RTL nav tests for grouped rendering and segment-aware active states, then update Playwright visual baselines for desktop and drawer grouped IA states. This directly protects NAV-01/02/03 while preserving Phase 30 accessibility and semantic-theme behavior.

**Primary recommendation:** Plan work around a single source-of-truth IA schema plus centralized active-route matcher, then re-render desktop and mobile from that shared data with regression tests before visual snapshot updates.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `react` | `^19.2.0` | Component rendering | Existing app baseline; NavigationBar is already React-first and hook-based. |
| `react-router-dom` | `^7.13.0` | Route state + navigation | Current route source is `useLocation` + `useNavigate`; phase behavior depends on route semantics. |
| `@mui/material` | `^7.3.8` | AppBar, Drawer, Button/List primitives | Existing navigation shell is fully built on MUI components and theme tokens. |
| `@mui/icons-material` | `^7.3.8` | Drawer menu iconography | Already used for mobile menu trigger. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@testing-library/react` | `^16.3.2` | DOM behavior assertions | For grouped IA semantics, active state, and drawer parity tests. |
| `@testing-library/user-event` | `^14.6.1` | Keyboard/click interaction tests | For drawer open/close flow and focus-visible/selection interactions. |
| `vitest` | `^4.0.18` | Unit/component test runner | Fast nav regression coverage in CI/local loop. |
| `vitest-axe` | `^0.1.0` | Accessibility regression assertions | Protects nav a11y while restructuring IA. |
| `@playwright/test` | `^1.57.0` | Visual regression snapshots | Captures desktop and mobile grouped IA changes safely. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Single centralized IA model | Separate desktop/mobile nav configs | Faster initial edits, but high drift risk and violates NAV-03 parity requirement intent. |
| Segment-aware matcher utility | Keep `startsWith` | Simpler code but incorrect positives/negatives on nested and sibling paths; fails NAV-02 edge cases. |

**Installation:**
No new dependency is required for this phase; use existing stack.

## Architecture Patterns

### Recommended Project Structure
```
client/src/components/navigation/
├── NavigationBar.tsx                 # existing shell, consumes IA model
├── navigationModel.ts                # new grouped IA schema + metadata
├── routeMatching.ts                  # new segment-aware active matching utility
└── __tests__/
    ├── NavigationBar.theme.test.tsx  # extend for grouped IA + active mapping
    ├── NavigationBar.a11y.test.tsx   # extend for grouped drawer semantics
    └── routeMatching.test.ts         # new focused matcher tests
```

### Pattern 1: Single source-of-truth IA model
**What:** Define grouped nav schema once (groups, destinations, route aliases, and utility/footer markers) and render both desktop/mobile from it.
**When to use:** Any navigation where parity and active-state consistency are required across multiple surfaces.
**Example:**
```tsx
// Source: client/src/components/navigation/NavigationBar.tsx
const navItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Bullets', path: '/bullets' },
  { label: 'Jobs', path: '/jobs' },
  // ...
];
```
Planning implication: replace this flat array with grouped structure, then map once for desktop and once for drawer.

### Pattern 2: Centralized route-to-active mapping
**What:** Keep path matching in one helper that handles exact/slash-boundary matching and explicit child aliases.
**When to use:** Any app with detail routes (`/:id`) and subflows that should keep parent nav active.
**Example:**
```tsx
// Source: client/src/components/navigation/NavigationBar.tsx
const isActive = (path: string) => location.pathname.startsWith(path);
```
Planning implication: this helper is the exact replacement target for NAV-02.

### Pattern 3: Shared state-driven mobile behavior
**What:** Preserve `handleNavigation` as the canonical place that triggers navigation and auto-closes drawer on mobile.
**When to use:** Mobile drawer with predictable one-tap behavior.
**Example:**
```tsx
// Source: client/src/components/navigation/NavigationBar.tsx
const handleNavigation = (path: string) => {
  navigate(path);
  if (isMobile) {
    setMobileOpen(false);
  }
};
```

### Anti-Patterns to Avoid
- **Duplicating IA definitions:** Keeping one structure for desktop and another for drawer will drift and break NAV-03.
- **Inline route checks in render loops:** Scattershot checks become untestable and inconsistent.
- **Coupling utility actions with primary IA items:** Mixing account actions with destinations increases scan noise and weakens IA clarity.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Visual layout primitives | Custom nav shell CSS framework | Existing MUI `AppBar`/`Drawer`/`List` patterns in `NavigationBar.tsx` | Current styling already wired to semantic theme tokens and focus-visible behavior. |
| State styling tokens | Local hardcoded colors for new groups | Existing `semanticTheme` palette tokens (`semantic.*`) | Prevents regressions against Phase 30 theme contract. |
| New test harness | Custom nav testing scaffold | Existing vitest/RTL helpers and matchMedia mock pattern in nav tests | Reuses stable auth/theme/router setup and speeds implementation. |
| Multi-surface logic forks | Separate business logic per breakpoint | Shared IA model + shared matcher helper | Reduces parity bugs and maintenance overhead. |

**Key insight:** The project already has strong shell/theme/testing infrastructure; Phase 31 value is in IA/data-model correctness, not new infrastructure.

## Common Pitfalls

### Pitfall 1: False active matches from prefix logic
**What goes wrong:** Active item lights incorrectly when paths share prefixes or nested routes are not boundary-aware.
**Why it happens:** `startsWith` ignores segment boundaries and route intent.
**How to avoid:** Use exact-or-boundary matching and explicit alias list for child routes.
**Warning signs:** Unexpected `aria-current="page"` or selected indicator appears on unrelated route.

### Pitfall 2: Desktop and mobile IA divergence
**What goes wrong:** Drawer ordering/grouping differs from desktop, hurting discoverability.
**Why it happens:** Parallel but separate render data or manual reorder in one surface.
**How to avoid:** Shared grouped model rendered in both surfaces; parity tests assert section/order consistency.
**Warning signs:** Manual duplication of labels/paths in two arrays or two JSX trees.

### Pitfall 3: Lost active semantics in grouped profile area
**What goes wrong:** Parent `Profile` appears inactive when a child route is active, or child indication is missing.
**Why it happens:** Parent/child active rules are not encoded in matcher output.
**How to avoid:** Return structured active state (`parentActive`, `activeChildPath`) for grouped items.
**Warning signs:** User on `/skills` sees no Profile context in nav.

### Pitfall 4: Regressing Phase 30 accessibility/focus behavior
**What goes wrong:** Focus-visible ring or drawer a11y behavior breaks during refactor.
**Why it happens:** New grouped markup bypasses existing class hooks and a11y attributes.
**How to avoid:** Preserve `nav-focus-visible`, `focusVisibleClassName`, and `aria-current` semantics while restructuring.
**Warning signs:** Existing `NavigationBar.a11y.test.tsx` or `NavigationBar.theme.test.tsx` starts failing.

## Code Examples

Verified project patterns to keep:

### Auth-gated nav shell
```tsx
// Source: client/src/components/navigation/NavigationBar.tsx
if (!user || !token) {
  return null;
}
```

### Active semantics and indicators
```tsx
// Source: client/src/components/navigation/NavigationBar.tsx
aria-current={isActive(item.path) ? 'page' : undefined}
```

```tsx
// Source: client/src/components/navigation/NavigationBar.tsx
{isActive(item.path) && (
  <Box component="span" data-testid={`desktop-nav-indicator-${item.path}`} aria-hidden />
)}
```

### Existing route universe that matcher must cover
```tsx
// Source: client/src/App.tsx
<Route path="/bullets" element={...} />
<Route path="/bullets/add" element={...} />
<Route path="/bullets/:id" element={...} />
<Route path="/jobs" element={...} />
<Route path="/jobs/:id" element={...} />
<Route path="/jobs/:id/parse" element={...} />
<Route path="/onboarding" element={...} />
```

### Existing nav regression test foundation
```tsx
// Source: client/src/components/navigation/__tests__/NavigationBar.theme.test.tsx
const activeButton = screen.getByRole('button', { name: 'Dashboard' });
expect(activeButton).toHaveAttribute('aria-current', 'page');
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Flat destination list in nav | Grouped, task-oriented IA (phase target) | Planned for Phase 31 (2026-03-03 planning cycle) | Faster wayfinding and clearer mental model for primary tasks. |
| Prefix active matching (`startsWith`) | Segment-aware exact/boundary matching + explicit child aliases | Planned for Phase 31 | Eliminates active-state ambiguity and route false positives. |
| Mixed primary + utilities in mobile list | Dedicated utility/footer block | Planned for Phase 31 | Cleaner scan path for destination discovery on mobile. |

**Deprecated/outdated for this phase:**
- Raw `startsWith` active logic in nav should be treated as transitional and replaced in this phase.
- Flat top-level list of all destinations should be treated as transitional and replaced with grouped IA.

## Open Questions

1. **Dashboard placement policy**
   - What we know: Decision allows either priority or de-emphasis as long as discoverability improves.
   - What's unclear: Whether product intent favors “home-first” or “task-first” visual prominence.
   - Recommendation: Choose one explicit rule in PLAN (e.g., first item in first group vs utility-like placement) and test for it.

2. **Profile parent interaction model (desktop)**
   - What we know: Parent active + sub-destination indication required where subitems are visible.
   - What's unclear: Whether parent label is clickable destination, expandable-only trigger, or hybrid.
   - Recommendation: Lock one behavior in plan with keyboard/a11y acceptance criteria before implementation.

3. **Group header semantics in drawer**
   - What we know: Headers must be visible and grouping must mirror desktop.
   - What's unclear: Whether headers should be non-interactive text, sticky separators, or list-subheader semantics.
   - Recommendation: Use non-interactive semantic headers first; defer advanced behavior unless required by a11y review.

## Sources

### Primary (HIGH confidence)
- `client/src/components/navigation/NavigationBar.tsx` - Current nav data model, desktop/mobile rendering, active logic, focus classes, drawer behavior
- `client/src/App.tsx` - Canonical route map and child-route patterns for active-state mapping
- `client/src/components/navigation/__tests__/NavigationBar.theme.test.tsx` - Existing active indicator and semantics coverage
- `client/src/components/navigation/__tests__/NavigationBar.a11y.test.tsx` - Existing accessibility baseline
- `client/tests/visual/phase30-mandatory-surfaces.spec.ts` - Existing visual regression patterns for nav states
- `client/src/theme/semanticTheme.ts` - Semantic theme token contract and focus-visible primitives
- `.planning/phases/31-navigation-information-architecture-rework/31-CONTEXT.md` - Locked implementation decisions and constraints
- `.planning/REQUIREMENTS.md` - Requirement definitions NAV-01/NAV-02/NAV-03
- `.planning/STATE.md` - Phase sequencing and prior phase constraints

### Secondary (MEDIUM confidence)
- `.planning/codebase/TESTING.md` - Consolidated test conventions and command patterns
- `.planning/codebase/CONVENTIONS.md` - Naming/style patterns relevant to file additions
- `.planning/codebase/ARCHITECTURE.md` - System-level context for integration boundaries

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - directly sourced from locked package versions and in-repo usage.
- Architecture: HIGH - based on current implementation and explicit phase constraints.
- Pitfalls: HIGH - derived from concrete active logic and parity risks visible in code/tests.

**Research date:** 2026-03-03
**Valid until:** 2026-04-02 (stable for this codebase unless route/nav structure changes)
