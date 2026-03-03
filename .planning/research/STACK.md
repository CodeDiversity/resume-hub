# Stack Research

**Domain:** Resume Hub v2.2 UX Enhancements (Theming, Add-Bullet-in-Flow, Navbar Rework)
**Researched:** 2026-03-03
**Confidence:** HIGH

## Recommended Stack

### Core Technologies (v2.2 Delta Only)

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| `@mui/material` | `^7.3.8` | App-wide design tokens + runtime theming | Already in use (`ThemeProvider` in `client/src/main.tsx`), supports palette tokens and component overrides without adding a second styling system |
| `@reduxjs/toolkit` | `^2.11.2` | Persist user theme/nav preferences in global UI state | Existing store/slice pattern is established (`client/src/app/store.ts`, `client/src/features/ui/uiSlice.ts`) |
| `react-router-dom` | `^7.13.0` | Route-aware navbar UX and information architecture cleanup | Existing nav is route-driven (`client/src/components/navigation/NavigationBar.tsx`) and can be improved without a new router layer |
| `@tanstack/react-query` + RTK Query | `^5.90.21` + `^2.11.2` | Add-bullet flow invalidation/refetch and optimistic UX | Existing data layer already handles bullets/jobs/resumes; reuse avoids parallel API abstractions |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@mui/icons-material` | `^7.3.8` | Navigation affordance + quick actions (`Add`, `Menu`, etc.) | Navbar rework and in-flow “Add bullet” CTA affordances |
| `@emotion/react`, `@emotion/styled` | `^11.14.0`, `^11.14.1` | Theming style runtime used by MUI | Keep as the single styling runtime for token-based color rollout |
| `@dnd-kit/*` | `^6.3.1`, `^10.0.0`, `^3.2.2` | Preserve drag/reorder behavior in builder while UX is reworked | Required for existing Work History ordering semantics; no change needed |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Vitest (`^4.0.18`) + Testing Library (`^16.3.2`) | Guard UX regressions in nav and builder flow | Add focused tests around step flow and nav active-state behavior, not a new e2e stack in v2.2 |
| ESLint (`^9.39.1`) | Keep new theme/state layers consistent | Enforce existing TS/React conventions while introducing theme tokens |

## Installation

```bash
# v2.2 stack delta: no new npm packages required
# validate current stack consistency
npm --prefix client ls @mui/material @mui/icons-material @reduxjs/toolkit react-router-dom @tanstack/react-query
```

## Integration Points (Where v2.2 Changes Plug In)

| Feature | Integration Points | Stack Touchpoints |
|---------|--------------------|-------------------|
| App theming/colors | `client/src/main.tsx`, new `client/src/theme/*`, `client/src/features/ui/uiSlice.ts` | MUI theme tokens + RTK UI preference state |
| Add-new-bullet during resume build flow | `client/src/features/resumes/components/build-resume/steps/SelectContentStep.tsx`, `client/src/features/resumes/components/WorkHistorySelector.tsx`, `client/src/features/bullets/bulletsApi.ts`, `client/src/features/bullets/components/BulletForm.tsx` | Reuse existing bullet mutations/query invalidation + MUI modal/inline forms |
| Navigation/navbar UX rework | `client/src/components/navigation/NavigationBar.tsx`, `client/src/App.tsx` | React Router route metadata + MUI AppBar/Drawer behavior + existing auth/ui slices |

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| MUI theme tokens + existing ThemeProvider | Tailwind or CSS Modules migration | Only if planning a full design-system rewrite across all screens (not v2.2 scope) |
| RTK UI slice for theme/nav prefs | New context providers for each preference | Only if Redux is being removed project-wide (not current direction) |
| Extend existing bullets API/hooks | Add separate form/data library for in-flow bullet creation | Only if bullet create/edit is rewritten across the app, not just build flow |

## What NOT to Use (v2.2)

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Adding a second styling framework (`tailwind`, `styled-components`, `chakra`) | Splits design tokens and increases maintenance | Keep MUI + Emotion as single UI layer |
| Adding new global state library (`zustand`, `jotai`) | Existing RTK store already owns cross-page UI/app state | Extend `uiSlice` and existing feature slices |
| New router abstraction or nav library | Router is already in place and nav issues are UX/IA, not router capability | Refactor `NavigationBar` + route config usage |
| New form stack just for “add bullet in flow” | Inconsistent validation/submission patterns for one feature | Reuse existing bullet form/mutation contracts |

## Stack Patterns by Variant

**If theming is user-selectable (light/dark/custom accent):**
- Use persisted UI preference state in Redux + MUI theme factory function.
- Because the app already has centralized providers and global state.

**If theming is release-level only (single refreshed palette):**
- Use static token updates in one theme module and avoid preference persistence work.
- Because it minimizes moving parts while still enabling color-system consistency.

**If add-bullet is modal-in-context (recommended):**
- Reuse `BulletForm` patterns with mutation + query invalidation.
- Because users keep place in build flow and data consistency remains centralized.

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `@mui/material@^7.3.8` | `react@^19.2.0`, `@emotion/react@^11.14.0` | Current app setup already valid |
| `react-router-dom@^7.13.0` | `react@^19.2.0` | Existing protected-route/nav pattern already in production |
| `@reduxjs/toolkit@^2.11.2` | `react-redux@^9.2.0` | Existing store wiring supports incremental UI state expansion |
| `@tanstack/react-query@^5.90.21` | Existing service/query usage | No compatibility blockers for v2.2 UX changes |

## Sources

- `.planning/PROJECT.md` — milestone scope and current baseline
- `.planning/codebase/STACK.md` — canonical current stack and versions
- `client/package.json` — exact client dependency versions
- `server/package.json` — server compatibility baseline
- `client/src/main.tsx` — current global theme provider integration
- `client/src/components/navigation/NavigationBar.tsx` — current navbar architecture and constraints
- `client/src/App.tsx` — route layout and navbar mounting pattern
- `client/src/features/resumes/components/build-resume/steps/SelectContentStep.tsx` — build-flow selection integration point
- `client/src/features/resumes/components/WorkHistorySelector.tsx` — bullet selection UX integration point
- `client/src/features/bullets/bulletsApi.ts` and `client/src/features/bullets/components/BulletForm.tsx` — bullet creation/update integration points

---
*Stack research for: Resume Hub v2.2 UX Enhancements*
*Researched: 2026-03-03*
