# Architecture Research

**Domain:** Resume Hub v2.2 UI/UX architecture (theming, build-flow authoring, navigation)
**Researched:** 2026-03-03
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                      │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────┐  ┌──────────────────────────────┐ │
│  │ Theme System         │  │ Navigation Shell             │ │
│  │ (tokens + provider)  │  │ (AppBar/Drawer + route map) │ │
│  └──────────┬───────────┘  └──────────────┬───────────────┘ │
│             │                             │                 │
│  ┌──────────┴─────────────────────────────┴───────────────┐ │
│  │ Build Resume Workflow (Select -> Organize -> Review)   │ │
│  └─────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    State / Client Data Layer               │
├─────────────────────────────────────────────────────────────┤
│  ┌────────────┐  ┌────────────┐  ┌───────────────────────┐ │
│  │ RTK Query  │  │ UI Slice   │  │ Local Draft Reducer   │ │
│  │ bulletsApi │  │ snackbar   │  │ useResumeBuilderDraft │ │
│  │ resumesApi │  │ nav state  │  │ step + selection      │ │
│  └─────┬──────┘  └─────┬──────┘  └──────────┬────────────┘ │
├────────┴───────────────┴─────────────────────┴─────────────┤
│                   API / Service Integration                │
├─────────────────────────────────────────────────────────────┤
│  /bullets  /work-history  /resumes  /jobs (NestJS REST)    │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `client/src/main.tsx` | Root providers and global theme bootstrap | `ThemeProvider` + `CssBaseline` + Redux + Router |
| `client/src/components/navigation/NavigationBar.tsx` | Auth-only primary navigation across product surfaces | MUI `AppBar`/`Drawer` + route-aware active styles |
| `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` | Orchestrates multi-step resume creation flow and save/export actions | Local reducer draft + RTK Query mutations + service fetches |
| `client/src/features/resumes/components/WorkHistorySelector.tsx` | Work-history-linked bullet selection, visibility, and ordering | Async work-history fetch + checkbox state + DnD |
| `client/src/features/bullets/bulletsApi.ts` | Bullet CRUD and work-history linking/unlinking integration | RTK Query endpoints + cache invalidation tags |

## Recommended Project Structure

```
client/src/
├── app/
│   ├── theme/                    # NEW: centralized theming tokens + theme factory
│   │   ├── tokens.ts             # color scales, semantic aliases, spacing/radius
│   │   ├── components.ts         # MUI component style overrides
│   │   └── index.ts              # createAppTheme(mode/brand)
│   └── store.ts                  # existing redux store
├── components/
│   └── navigation/
│       ├── NavigationBar.tsx     # MODIFY: information architecture + mobile UX
│       ├── NavItemGroup.tsx      # NEW: grouped nav rendering (optional extraction)
│       └── UserMenu.tsx          # NEW: account actions overflow
├── features/
│   ├── resumes/components/build-resume/
│   │   ├── BuildResumeWorkflow.tsx              # MODIFY: inline add-bullet orchestration
│   │   ├── steps/SelectContentStep.tsx          # MODIFY: surface "Add Bullet" CTA
│   │   ├── steps/SelectContentStepHeader.tsx    # NEW: step actions shell (optional extraction)
│   │   └── dialogs/AddBulletInlineDialog.tsx    # NEW: in-flow bullet creation
│   └── bullets/components/
│       └── BulletForm.tsx         # REUSE/MODIFY: shared create form for inline flow
└── pages/
    └── BuildResumePage.tsx        # light modifications only (copy/layout)
```

### Structure Rationale

- **`app/theme/`**: v2.2 theming/colors should move from inline `createTheme` in `main.tsx` to a single source of truth that can be reused by navbar, workflow, and future mode/brand variants.
- **`features/resumes/components/build-resume/dialogs/`**: inline add-new-bullet is resume-flow-specific interaction, so orchestration belongs with build-resume, not global shared components.
- **`components/navigation/`**: navigation remains cross-feature and app-shell oriented; keep route/IA rendering here while avoiding leakage of resume-flow concerns.

## v2.2 Scope Fit

### Feature Mapping

| v2.2 Feature | Primary Surface | Backend Impact | Risk Level |
|--------------|-----------------|----------------|-----------|
| App theming/colors | `main.tsx`, shared MUI components, nav, workflow panels | None required | Low |
| Add new bullet during build flow | `SelectContentStep`, `WorkHistorySelector`, `bulletsApi`, `BulletForm` | Reuses existing `/bullets` and optional `/work-history/:id/bullets/:bulletId` | Medium |
| Navigation/navbar UX rework | `NavigationBar`, possibly route metadata in `App.tsx` | None required | Medium |

## Architectural Patterns

### Pattern 1: Design Tokens + Theme Factory

**What:** Extract color and semantic UI tokens into `app/theme` and generate a single app theme object consumed at root.
**When to use:** Any change to brand colors, contrast behavior, component defaults, or future light/dark support.
**Trade-offs:** Strong consistency and easier iteration; upfront refactor from one-file inline theme.

**Example:**
```typescript
// app/theme/index.ts
import { createTheme } from '@mui/material';
import { tokens } from './tokens';

export const createAppTheme = () =>
  createTheme({
    palette: {
      primary: { main: tokens.color.brand.primary },
      background: { default: tokens.color.surface.app },
    },
    components: {
      MuiAppBar: { styleOverrides: { root: { boxShadow: 'none' } } },
    },
  });
```

### Pattern 2: In-Flow Creation with Optimistic Cache Refresh

**What:** Add content creation in the same workflow step where content is selected, then refresh local selection context without route diversion.
**When to use:** Build flow needs low-friction content authoring to reduce task switching.
**Trade-offs:** Better completion rate; requires careful success/error states and cache invalidation timing.

**Example:**
```typescript
const [createBullet] = useCreateBulletMutation();

const onCreate = async (payload: CreateBulletDto) => {
  const created = await createBullet(payload).unwrap();
  setSelectedWorkHistoryBulletIds((prev) => [...prev, created.id]);
  // optional: link to a selected work-history item if context exists
};
```

### Pattern 3: Navigation Metadata-Driven Rendering

**What:** Define route metadata (label, path, group, icon, match strategy) and render desktop/mobile nav from one config.
**When to use:** Growing route count and need for better grouping, ordering, and active-state correctness.
**Trade-offs:** More initial setup; avoids hard-coded duplicated nav logic.

## Data Flow

### Request Flow (v2.2 add-new-bullet in build flow)

```
[User clicks "Add Bullet" in Select Content]
    ↓
[AddBulletInlineDialog submit]
    ↓
[bulletsApi.createBullet mutation]
    ↓
[POST /bullets]
    ↓
[RTK Query invalidates Bullet tag + cache refresh]
    ↓
[BuildResumeWorkflow receives updated bullets]
    ↓
[Optional: POST /work-history/:id/bullets/:bulletId]
    ↓
[WorkHistorySelector shows/selects new bullet]
```

### State Management

```
[Theme Tokens] -> [ThemeProvider] -> [Navigation + Build Flow + Shared Components]

[useResumeBuilderDraft local reducer]
    <-> [BuildResumeWorkflow stage components]
    -> [mapDraftToResumePayload]
    -> [resumesApi create/update]

[bulletsApi/resumesApi RTK caches]
    <-> [Workflow selectors + dialogs]
```

### Key Data Flow Changes (v2.2)

1. **Theme propagation flow:** from hardcoded inline palette in `main.tsx` to tokenized theme module consumed by all UI surfaces.
2. **Resume build authoring flow:** from "select only existing bullets" to "create + optionally link + select bullet" inside `select-content`.
3. **Navigation interaction flow:** from flat nav list to grouped/task-oriented nav model with clearer active state and mobile parity.

## New vs Modified Components

### New Components (planned)

| Component | Purpose | Integration Point |
|-----------|---------|-------------------|
| `client/src/app/theme/tokens.ts` | Semantic design tokens for colors/surfaces/states | imported by theme factory |
| `client/src/app/theme/index.ts` | Builds MUI theme from tokens + overrides | consumed by `main.tsx` |
| `client/src/features/resumes/components/build-resume/dialogs/AddBulletInlineDialog.tsx` | In-flow bullet creation UI | used by `SelectContentStep` |
| `client/src/components/navigation/UserMenu.tsx` (optional) | Isolates profile/logout controls | used by `NavigationBar` |

### Modified Components (planned)

| Component | Change Type | Why |
|-----------|-------------|-----|
| `client/src/main.tsx` | Replace inline `createTheme` with `createAppTheme()` | centralize theming/colors |
| `client/src/components/navigation/NavigationBar.tsx` | UX rework (grouping, active logic, mobile drawer parity, spacing/colors from tokens) | improve discoverability and consistency |
| `client/src/features/resumes/components/build-resume/steps/SelectContentStep.tsx` | Add CTA and callback wiring for inline bullet creation | eliminate context switch to `/bullets/add` |
| `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` | Own dialog state + mutation handlers + selection synchronization | ensure new bullet appears and can be selected instantly |
| `client/src/features/bullets/components/BulletForm.tsx` | Reuse as modal-safe form primitive or adapt for inline dialog | avoid duplicating bullet creation rules |

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| `POST /bullets` | RTK Query mutation (`useCreateBulletMutation`) | primary path for inline creation |
| `POST /work-history/:workHistoryId/bullets/:bulletId` | RTK Query mutation (`useLinkBulletToWorkHistoryMutation`) | optional, only if user creates bullet in context of specific role |
| `GET /work-history` | existing `getWorkHistoryList()` service fetch | currently non-RTK; still source for selector data |
| `PUT /resumes/:id` / `POST /resumes` | existing `resumesApi` mutations via `mapDraftToResumePayload` | unchanged schema expected |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `app/theme` ↔ all UI components | `ThemeProvider` context | no feature should define hard-coded brand colors after refactor |
| `SelectContentStep` ↔ `BuildResumeWorkflow` | callback props/events | child remains presentational; parent owns side effects |
| `BuildResumeWorkflow` ↔ `bulletsApi/resumesApi` | RTK Query hooks | mutations and cache invalidation stay in workflow container |
| `NavigationBar` ↔ `App.tsx` routes | shared route metadata contract | prevents drift between available routes and nav rendering |

## Build Order

1. **Theme foundation first**
   Define `app/theme/tokens.ts` + `createAppTheme()`, migrate `main.tsx`, and update core component overrides.
2. **Navigation refactor second**
   Move nav items to metadata model, implement grouped desktop/mobile rendering, validate auth gating and active states.
3. **Inline add-bullet plumbing third**
   Add dialog component and workflow callback path (`SelectContentStep` -> `BuildResumeWorkflow` -> `createBullet`).
4. **Work-history linking and selection sync fourth**
   Optionally attach newly created bullet to selected work-history entry; auto-select created bullet in current draft.
5. **Polish and regression hardening last**
   Validate snackbar/error states, keyboard focus in dialog/drawer, and non-regression for resume save/export.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Current (single-tenant MVP) | Keep modular monolith + SPA; prioritize maintainability and flow completion |
| Medium feature growth | Standardize UI service layer (RTK Query adoption for work-history/services) to reduce mixed fetch patterns |
| Large UX surface expansion | Route metadata + design tokens become mandatory contracts to prevent inconsistent UX |

### Scaling Priorities

1. **First bottleneck:** inconsistent style and state patterns across features.
   Fix by enforcing tokenized theme and shared navigation metadata.
2. **Second bottleneck:** mixed data fetching patterns (RTK Query vs ad-hoc fetch services).
   Fix by progressively migrating high-traffic services (work history, projects, skills) to RTK Query.

## Anti-Patterns

### Anti-Pattern 1: Theme values hard-coded per component

**What people do:** add one-off hex values in each new navbar/workflow component.
**Why it's wrong:** visual drift and expensive global color updates.
**Do this instead:** use semantic palette slots backed by centralized tokens.

### Anti-Pattern 2: Inline creation navigates away from workflow

**What people do:** send users to `/bullets/add` and rely on browser back flow.
**Why it's wrong:** breaks user context and reduces completion for multi-step resume assembly.
**Do this instead:** modal/inline creation in step with immediate cache + selection update.

### Anti-Pattern 3: Duplicate route definitions for nav and router

**What people do:** maintain separate hard-coded lists in `NavigationBar` and route declarations.
**Why it's wrong:** links drift, active states become incorrect.
**Do this instead:** use a shared route metadata object consumed by nav renderer and route mapping.

## Sources

- `.planning/PROJECT.md`
- `.planning/codebase/ARCHITECTURE.md`
- `.planning/codebase/STRUCTURE.md`
- `client/src/main.tsx`
- `client/src/App.tsx`
- `client/src/components/navigation/NavigationBar.tsx`
- `client/src/pages/BuildResumePage.tsx`
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- `client/src/features/resumes/components/build-resume/steps/SelectContentStep.tsx`
- `client/src/features/resumes/components/WorkHistorySelector.tsx`
- `client/src/features/bullets/bulletsApi.ts`
- `client/src/features/resumes/resumesApi.ts`
- `client/src/features/resumes/utils/sectionMapping.ts`

---
*Architecture research for: Resume Hub v2.2 milestone*
*Researched: 2026-03-03*
