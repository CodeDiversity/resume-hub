# Architecture Research: UX Improvements Integration

**Domain:** React Router + MUI v7 UX Enhancement
**Researched:** 2026-02-25, Updated: 2026-02-26
**Confidence:** HIGH

Note: WebSearch verification was unavailable at time of research. Findings based on established React Router v6 and MUI v7 patterns documented in official sources. Recommend validating key implementation details during phase execution.

## Current Architecture Assessment

### Existing Client Structure

```
client/src/
├── App.tsx                    # Routes definition (React Router v6)
├── main.tsx                   # BrowserRouter + ThemeProvider setup
├── features/
│   ├── ui/components/
│   │   ├── LandingPage.tsx   # Entry point
│   │   └── SnackbarProvider.tsx
│   ├── auth/components/
│   │   ├── LoginForm.tsx      # Basic form with error display
│   │   ├── RegisterForm.tsx  # Basic form with error display
│   │   └── ProtectedRoute.tsx # Auth guard with loading spinner
│   ├── bullets/components/
│   ├── jobs/components/
│   ├── resumes/components/
│   └── applications/components/
├── pages/                     # Route destinations
├── hooks/                     # useAuth, useBullets, useJobs, etc.
└── services/                  # API layer
```

### Current Gaps Identified

| Gap | Current State | Required Improvement |
|-----|---------------|---------------------|
| Navigation | No persistent layout, AppBar only on Dashboard | App Shell pattern, persistent nav bar |
| Onboarding | Manual navigation, no guided flow | State machine with progress tracking |
| Loading States | Only in ProtectedRoute | Skeleton loaders, Suspense boundaries |
| Form Validation | Manual error handling only | Schema validation, inline feedback |
| Error Handling | None beyond basic catch | Error boundaries with recovery |

---

## v1.2 Navigation: Persistent Navigation Bar Architecture

### Target Scope

Per PROJECT.md milestone v1.2:
- Persistent navigation bar (AppBar or Sidebar)
- Links to Dashboard, Bullets, Jobs, Applications, Resume Builder
- Mobile-responsive with drawer navigation
- Active state indication for current page
- User logout option in nav

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        App.tsx (Router)                         │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              AppLayout (Persistent Nav + Outlet)       │   │
│  │  ┌───────────────────────────────────────────────────┐   │   │
│  │  │  NavigationBar (AppBar + Drawer)                 │   │   │
│  │  │  - Logo/Brand                                     │   │   │
│  │  │  - Nav Links (Dashboard, Bullets, Jobs, Apps)    │   │   │
│  │  │  - User Menu (Avatar + Logout)                   │   │   │
│  │  │  - Mobile: Hamburger -> Drawer                   │   │   │
│  │  └───────────────────────────────────────────────────┘   │   │
│  │  ┌───────────────────────────────────────────────────┐   │   │
│  │  │  <Outlet /> (Renders Protected Routes)           │   │   │
│  │  └───────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| `AppLayout` | Wraps all protected routes, contains nav + outlet | Single component with `<Outlet />` |
| `NavigationBar` | Persistent top nav with AppBar, links, user menu | MUI AppBar + Toolbar + Drawer |
| `NavLink` (custom) | Route-aware links with active state | MUI Button/Link with `useLocation()` |
| `UserMenu` | Avatar dropdown with logout | MUI Menu + IconButton |

### Project Structure for Navigation

```
client/src/
├── features/
│   └── ui/
│       ├── components/
│       │   ├── NavigationBar.tsx      # NEW: Main nav component
│       │   ├── NavLink.tsx            # NEW: Route-aware link
│       │   ├── UserMenu.tsx           # NEW: User dropdown
│       │   ├── AppLayout.tsx          # NEW: Layout wrapper
│       │   ├── LandingPage.tsx       # (existing)
│       │   └── SnackbarProvider.tsx  # (existing)
│       └── index.ts                   # Export nav components
├── App.tsx                            # MODIFY: Add layout wrapper
└── pages/                             # (existing)
```

### Structure Rationale

- **`features/ui/components/`**: Navigation is a cross-cutting UI concern, not tied to a specific feature domain. This aligns with existing `features/ui/` organization.
- **`AppLayout.tsx`**: Central layout component that wraps all protected routes. Single source of truth for navigation structure.
- **`NavigationBar.tsx`**: Contains MUI AppBar, responsive drawer logic, and nav links. Reusable across authenticated pages.

---

## Architectural Patterns

### Pattern 1: Layout Wrapper Pattern

**What:** Wrap protected routes in a layout component that persists across route changes.
**When to use:** Always for authenticated app sections with shared navigation.
**Trade-offs:**
- Pro: Single nav instance, smooth transitions, centralized auth UI
- Con: Requires updating all route definitions

**Example:**
```tsx
// features/ui/components/AppLayout.tsx
import { Outlet } from 'react-router-dom';
import NavigationBar from './NavigationBar';

export default function AppLayout() {
  return (
    <>
      <NavigationBar />
      <Outlet />
    </>
  );
}

// App.tsx - All protected routes wrapped
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <AppLayout>
        <Dashboard />
      </AppLayout>
    </ProtectedRoute>
  }
/>
```

### Pattern 2: Route-Aware Active Links

**What:** Links that highlight based on current route using `useLocation()`.
**When to use:** Navigation menus where visual feedback on current page is needed.
**Trade-offs:**
- Pro: Clear UX, easy to implement with MUI
- Con: Requires matching logic for nested routes

**Example:**
```tsx
// features/ui/components/NavLink.tsx
import { Link, useLocation } from 'react-router-dom';
import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';

interface NavLinkProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

export default function NavLink({ to, icon, label }: NavLinkProps) {
  const location = useLocation();
  const isActive = location.pathname.startsWith(to);

  return (
    <ListItemButton
      component={Link}
      to={to}
      selected={isActive}
      sx={{ borderRadius: 1, mb: 0.5 }}
    >
      <ListItemIcon sx={{ minWidth: 40, color: isActive ? 'primary.main' : 'inherit' }}>
        {icon}
      </ListItemIcon>
      <ListItemText primary={label} />
    </ListItemButton>
  );
}
```

### Pattern 3: Responsive Drawer Navigation

**What:** Collapsible side navigation for mobile, persistent sidebar for desktop.
**When to use:** Apps with 4+ main navigation items, needs mobile support.
**Trade-offs:**
- Pro: Excellent mobile UX, Material Design compliant
- Con: More component complexity

**Example:**
```tsx
// features/ui/components/NavigationBar.tsx (simplified)
import { AppBar, Toolbar, IconButton, Drawer, Box } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useState } from 'react';
import NavLink from './NavLink';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
  { to: '/bullets', label: 'Bullets', icon: <BulletIcon /> },
  { to: '/jobs', label: 'Jobs', icon: <WorkIcon /> },
  { to: '/applications', label: 'Applications', icon: <AppsIcon /> },
  { to: '/resumes/build', label: 'Resume', icon: <ResumeIcon /> },
];

export default function NavigationBar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ p: 2 }}>
      {navItems.map((item) => (
        <NavLink key={item.to} {...item} />
      ))}
    </Box>
  );

  return (
    <>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          {/* Logo */}
          <Box sx={{ flexGrow: 1 }} />
          {/* User Menu */}
          <UserMenu />
        </Toolbar>
      </AppBar>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 } }}
      >
        {drawer}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240, mt: 8 },
        }}
        open
      >
        {drawer}
      </Drawer>
    </>
  );
}
```

### Pattern 4: Route Groups with Nested Layouts

**What:** Nested routes where child routes render inside parent layout component using React Router's `<Outlet />`.

**When to use:** When different sections need different navigation/wrappers (public vs protected vs onboarding).

**Trade-offs:**
- Pro: Clean separation of public/protected/onboarding flows
- Pro: Layout component handles cross-cutting concerns (nav, breadcrumbs)
- Con: Slightly more complex routing config

**Example:**
```typescript
// App.tsx - Route groups
<Routes>
  {/* Public routes - no auth required */}
  <Route element={<PublicLayout />}>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
  </Route>

  {/* Onboarding - must complete before full access */}
  <Route element={<OnboardingLayout />}>
    <Route path="/onboarding" element={<OnboardingWizard />} />
  </Route>

  {/* Protected routes - full app with nav */}
  <Route element={<ProtectedLayout />}>
    <Route element={<AppLayout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/bullets" element={<BulletLibraryPage />} />
      {/* ... other protected routes */}
    </Route>
  </Route>
</Routes>
```

### Pattern 5: Onboarding State Machine

**What:** useReducer-based state machine managing user progression through onboarding steps.

**When to use:** Multi-step flows with conditional branching and progress persistence.

**Trade-offs:**
- Pro: Clear state transitions, easy to debug
- Pro: Serializable state (can persist to localStorage)
- Con: More initial setup than simple useState

### Pattern 6: Suspense Boundaries with Skeletons

**What:** Wrap async content in Suspense with MUI Skeleton loaders that match expected content shape.

**When to use:** Any component that fetches data before rendering.

**Trade-offs:**
- Pro: Smooth loading experience, no layout shift
- Pro: Works with React.lazy and data fetching
- Con: Requires code splitting discipline

### Pattern 7: Form Validation with Zod + react-hook-form + MUI

**What:** Schema-based validation with Material-UI form components.

**When to use:** Any form that needs validation beyond basic HTML5.

**Trade-offs:**
- Pro: Centralized schema, type-safe
- Pro: Good MUI integration via Controller
- Con: Additional dependencies (zod, react-hook-form, resolvers)

### Pattern 8: Error Boundary with Recovery

**What:** Class-based error boundary catching React tree errors with user-friendly recovery UI.

**When to use:** Top-level and per-section error containment.

**Trade-offs:**
- Pro: Graceful degradation, user doesn't see crash
- Pro: Can provide retry actions
- Con: Only catches render errors, not async

---

## Data Flow

### Navigation Flow

```
[User clicks nav link]
    ↓
[React Router navigates to route]
    ↓
[AppLayout re-renders <Outlet /> with new child]
    ↓
[Page content updates, NavigationBar persists]
    ↓
[NavLink detects route change, updates active state]
```

### Auth Flow (Logout)

```
[User clicks Logout]
    ↓
[UserMenu dispatches logout action to Redux]
    ↓
[Auth state cleared, token removed]
    ↓
[ProtectedRoute detects unauthenticated]
    ↓
[Navigate to /login]
```

### Request Flow (with loading states)

```
[User Action]
    ↓
[Form Component] --(validate)--> [Zod Schema]
    ↓ (passes)
[Service/API] --(loading: true)--> [Hook State]
    ↓
[API Request]
    ↓
[Response] --(loading: false)--> [Update State]
    ↓
[UI Re-render] <-- [Data + Loading + Error]
```

### Onboarding Flow

```
Landing → Login/Register → ProtectedRoute Check
    ↓
[First Login?] → YES → OnboardingProvider initializes
    ↓
OnboardingLayout (Stepper visible)
    ↓
Step 1: Welcome → Step 2: Profile → Step 3: Goals → Complete
    ↓
OnboardingContext marks complete (persists to localStorage)
    ↓
Redirect to Dashboard (full AppShell)
```

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| React Router v7 | BrowserRouter + Routes/Route | Already in use, add nested layouts |
| MUI v7 | ThemeProvider + Components | Already in use, add new components |
| JWT Auth | useAuth hook + ProtectedRoute | Already in use, enhance with onboarding check |
| Redux Toolkit | Auth slice | Already in use for user state |
| Zod | Schema validation | Add as new dependency |
| react-hook-form | Form state management | Add as new dependency |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Layout ↔ Page | React children / Outlet | Outlet for nested routes |
| Context ↔ Components | useContext hook | Onboarding state |
| Hooks ↔ Services | Direct function call | API calls |
| Forms ↔ Validation | Zod schemas | Shared validation |

### Modified Files for v1.2 Navigation

| File | Change |
|------|--------|
| `client/src/App.tsx` | Wrap protected routes in AppLayout, add drawer spacing |
| `client/src/index.css` or `main.tsx` | Add `margin-top` for fixed AppBar (or use MUI Theme) |

### New Files for v1.2 Navigation

| File | Purpose |
|------|---------|
| `client/src/features/ui/components/AppLayout.tsx` | Layout wrapper with nav + outlet |
| `client/src/features/ui/components/NavigationBar.tsx` | AppBar + responsive drawer |
| `client/src/features/ui/components/NavLink.tsx` | Route-aware link component |
| `client/src/features/ui/components/UserMenu.tsx` | User avatar + logout |
| `client/src/features/ui/index.ts` | Export components |

---

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|-------------------------|
| 0-100 users | Current approach fine, add UX improvements |
| 100-1K users | Consider React Query/SWR for caching API responses |
| 1K+ users | Add request deduplication, optimistic updates |

### Scaling Priorities

1. **First bottleneck:** Multiple API calls per page load
   - Fix: Add React Query or SWR for caching
2. **Second bottleneck:** Large bundle size
   - Fix: Lazy load pages with React.lazy()

---

## Anti-Patterns

### Anti-Pattern 1: Duplicating Navigation in Each Page

**What:** Adding NavBar component to every page individually.

**Why it's wrong:** Creates 5+ instances, breaks active state consistency, harder to maintain.

**Do this instead:** Single AppLayout wrapper that contains NavigationBar once.

### Anti-Pattern 2: Using `useNavigate` Instead of Link/NavLink

**What:** Using `onClick={() => navigate('/path')}` with regular buttons.

**Why it's wrong:** Loses browser history, breaks expected navigation behavior, no active state support.

**Do this instead:** Use `<Link>` or custom NavLink component that uses React Router's link behavior.

### Anti-Pattern 3: Fixed Positioning Without AppBar Offset

**What:** Setting content as `position: fixed` without accounting for AppBar height.

**Why it's wrong:** Content hidden behind navigation bar.

**Do this instead:** Add `mt: 8` (64px) to main content or use MUI's `Box` with proper spacing.

### Anti-Pattern 4: Inline Loading State in Every Component

**What:** Copy-paste loading spinner logic into each component.

**Why it's wrong:** Duplication, inconsistent UX, hard to maintain.

**Do this instead:** Create reusable LoadingBoundary component.

### Anti-Pattern 5: Storing Onboarding State Only in localStorage

**What:** Bypassing React state entirely for persistence.

**Why it's wrong:** No reactivity, hydration issues, harder to debug.

**Do this instead:** React state + localStorage persistence via useEffect.

### Anti-Pattern 6: Form Validation on Submit Only

**What:** Only validating when user clicks submit button.

**Why it's wrong:** Poor UX, users don't know errors until end.

**Do this instead:** Real-time validation with onBlur or onChange mode in react-hook-form.

### Anti-Pattern 7: No Error Boundary

**What:** Letting errors crash entire app.

**Why it's wrong:** Poor UX, users see blank screen or stack trace.

**Do this instead:** Wrap main content in ErrorBoundary with recovery.

### Anti-Pattern 8: Mixing Layout and Page Logic

**What:** Putting navigation, breadcrumbs, and page content in one component.

**Why it's wrong:** Hard to reuse pages in different contexts.

**Do this instead:** Use nested routes with separate layout components.

---

## Build Order

### v1.2 Navigation Build Order

1. **Phase 1: Core Components**
   - Create `NavLink.tsx` — Simplest component, no dependencies on others
   - Create `UserMenu.tsx` — Uses existing Redux auth state

2. **Phase 2: Navigation Container**
   - Create `NavigationBar.tsx` — Composes NavLink + UserMenu + MUI Drawer
   - Create `AppLayout.tsx` — Wraps NavigationBar + Outlet

3. **Phase 3: Integration**
   - Modify `App.tsx` — Wrap protected routes in AppLayout, adjust for drawer spacing
   - Update page components — Add `sx={{ mt: 8 }}` (AppBar height) to main content areas

4. **Phase 4: Polish**
   - Test mobile responsive — Verify drawer behavior at breakpoints
   - Test active states — Verify correct highlighting on all routes

### v1.1 UX Improvements Build Order (reference)

For v1.1 UX improvements, implement in this order to respect dependencies:

1. **Phase 1:** Error Boundaries + Loading Skeletons
   - No dependencies, foundational
   - Creates safety net for subsequent work

2. **Phase 2:** Layout Components + Navigation
   - Depends on: Phase 1
   - AppShell, Breadcrumbs, route grouping

3. **Phase 3:** Form Validation Infrastructure
   - Depends on: Phase 1
   - Zod schemas, FormField components, useFormValidation hook

4. **Phase 4:** Onboarding Flow
   - Depends on: Phase 2 (layouts), Phase 3 (forms)
   - OnboardingProvider, steps, integration with auth

5. **Phase 5:** Integration + Polish
   - Depends on: All above
   - Connect flows, add empty states, final UX touches

---

## v2.0 Work History & Resume Sections Architecture

**Domain:** Resume Hub v2.0 - Work History & Resume Sections
**Researched:** 2026-02-27
**Confidence:** HIGH

### Executive Summary

The v2.0 architecture extends the existing Resume Hub with work history tracking and resume sections. The key architectural decision is the **separation of concerns** between `Job` (target job applications) and `WorkHistory` (user's employment history). The bullet library integration follows a **many-to-many association pattern** via a join table, enabling bullets to be reused across work history entries while maintaining the existing bullet CRUD system unchanged.

### Current Architecture Overview

The current system follows a **feature-based architecture** with clear boundaries:

```
client/src/features/
  ├── auth/          # Authentication (login, register, protected routes)
  ├── bullets/       # Bullet Library CRUD
  ├── jobs/         # Job listings (target positions)
  ├── applications/ # Application tracking (Kanban)
  ├── resumes/      # Resume assembly & PDF export
  └── ui/           # Shared UI components (landing, snackbar)
```

### Backend Pattern

Each feature has a consistent NestJS module structure:
- `*.controller.ts` - REST endpoints with JWT auth guards
- `*.service.ts` - Business logic with Prisma operations
- `dto/` - Data transfer objects with validation
- `*.module.ts` - NestJS module registration

### State Management

Redux Toolkit with RTK Query for server state:
```typescript
// Feature API pattern
features/{feature}/ {feature}Api.ts  // RTK Query endpoints
features/{feature}/{feature}Slice.ts // Local UI state
```

---

## Recommended Architecture for v2.0

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React + Redux)                        │
│                                                                          │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  ┌──────────────┐ │
│  │  Work      │  │  WorkHistory │  │  Resume     │  │  Navigation  │ │
│  │  History   │──│  - Bullet    │──│  Sections   │──│  Bar         │ │
│  │  Page      │  │  Association │  │  Editor     │  │  (Add nav)   │ │
│  └─────────────┘  └──────────────┘  └─────────────┘  └──────────────┘ │
│         │                 │                 │                           │
│         ▼                 ▼                 ▼                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Redux Toolkit Store                          │   │
│  │  workHistoryApi  +  workHistorySlice  (NEW)                    │   │
│  │  bulletsApi (existing, extended with workHistoryId filter)      │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         BACKEND (NestJS + Prisma)                       │
│                                                                          │
│  ┌────────────────┐  ┌─────────────────┐  ┌────────────────────────┐    │
│  │  WorkHistory   │  │  WorkHistory    │  │  Resume Sections      │    │
│  │  Controller    │  │  Bullet          │  │  (JSON in Resume)     │    │
│  │  + Service     │  │  Controller     │  │                        │    │
│  └────────────────┘  └─────────────────┘  └────────────────────────┘    │
│         │                 │                 │                           │
│         └─────────────────┼─────────────────┘                           │
│                           ▼                                             │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Prisma ORM + PostgreSQL                      │   │
│  │  WorkHistory  ◄──── WorkHistoryBullet ───► Bullet             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Data Model Changes

### Prisma Schema Extensions

```prisma
// NEW MODELS - Add to schema.prisma

model WorkHistory {
  id          String   @id @default(cuid())
  company     String
  title       String
  startDate   DateTime
  endDate     DateTime?
  isCurrent   Boolean  @default(false)
  location    String?
  description String?  @db.Text
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  bulletLinks WorkHistoryBullet[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
}

// Join table for Bullet-WorkHistory association
model WorkHistoryBullet {
  id              String      @id @default(cuid())
  bulletId        String
  bullet          Bullet      @relation(fields: [bulletId], references: [id], onDelete: Cascade)
  workHistoryId   String
  workHistory     WorkHistory @relation(fields: [workHistoryId], references: [id], onDelete: Cascade)
  isDefault       Boolean     @default(false)
  createdAt       DateTime    @default(now())

  @@unique([bulletId, workHistoryId])
  @@index([workHistoryId])
}

// Update User model to include:
// workHistories WorkHistory[]
```

### Resume Model Enhancement

The existing `Resume` model has a `sections: Json` field. Extend the JSON structure:

```typescript
type ResumeSection =
  | { type: 'experience'; workHistoryId: string; bulletIds: string[] }
  | { type: 'project'; id: string; name: string; description?: string; highlights: string[]; url?: string }
  | { type: 'skills'; keywords: string[] }
  | { type: 'education'; entries: EducationEntry[] }
  | { type: 'training'; entries: TrainingEntry[] };

type EducationEntry = {
  institution: string;
  area: string;
  studyType: string;
  startDate?: string;
  endDate?: string;
  score?: string;
};

type TrainingEntry = {
  name: string;
  provider: string;
  date?: string;
  credential?: string;
};
```

---

## Component Boundaries

### New Frontend Components

| Component | Location | Responsibility | Communicates With |
|-----------|----------|----------------|-------------------|
| `WorkHistoryList` | `features/workHistory/components/` | Display user's work history entries | workHistoryApi, WorkHistoryForm |
| `WorkHistoryForm` | `features/workHistory/components/` | Create/edit work history entry | workHistoryApi |
| `WorkHistoryDetail` | `features/workHistory/components/` | View work history with associated bullets | workHistoryApi, bulletsApi |
| `BulletAssociation` | `features/workHistory/components/` | Link/unlink bullets to work history | workHistoryApi, bulletsApi |
| `SectionEditor` | `features/resumes/components/` | Edit resume sections (projects, skills, etc.) | resumesApi |
| `SkillsEditor` | `features/resumes/components/` | Edit skills section | resumesApi |
| `EducationEditor` | `features/resumes/components/` | Edit education entries | resumesApi |
| `TrainingEditor` | `features/resumes/components/` | Edit training/certification entries | resumesApi |

### Modified Existing Components

| Component | Modification | Purpose |
|-----------|--------------|---------|
| `ResumeBuilder` | Extend to include new section types | Support projects, skills, education, training sections |
| `BulletSelector` | Add `workHistoryId` filter | Filter bullets by work history for context |
| `NavigationBar` | Add Work History nav item | New top-level navigation |
| `BulletCard` | Show work history association badge | Visual indicator of bullet-job link |

### New Backend Components

| Component | Location | Responsibility |
|-----------|----------|----------------|
| `WorkHistoryController` | `server/src/workHistory/` | REST endpoints for CRUD + bullet association |
| `WorkHistoryService` | `server/src/workHistory/` | Business logic for work history operations |
| `WorkHistoryModule` | `server/src/workHistory/` | NestJS module registration |

---

## Data Flow

### Flow 1: Creating Work History with Bullets

```
User fills WorkHistoryForm
         │
         ▼
workHistoryApi.createWorkHistory()
         │
         ▼
WorkHistoryController.create()
         │
         ▼
WorkHistoryService.create(userId, dto)
         │
         ├──────────────────┐
         ▼                  ▼
Prisma.workHistory    Returns WorkHistory
.create()
```

### Flow 2: Associating Bullets with Work History

```
User views WorkHistoryDetail
         │
         ▼
bulletsApi.getBullets() with workHistoryId filter
         │
         ▼
WorkHistoryController.getBulletsForWorkHistory()
         │
         ▼
WorkHistoryService.getBulletsWithLinks(workHistoryId)
         │
         ▼
Returns bullets with isDefault flag from WorkHistoryBullet join
```

### Flow 3: Building Resume with Work History Sections

```
User opens ResumeBuilder
         │
         ▼
ResumeBuilder fetches: jobs, bullets, workHistory
         │
         ▼
User selects work history entries for Experience section
         │
         ▼
sections: [{ type: 'experience', workHistoryId: '...', bulletIds: [...] }]
         │
         ▼
resumesApi.updateResume() saves to Resume.sections JSON
         │
         ▼
ResumePDF renders sections with WorkHistory data + Bullet text
```

---

## Integration Points

### Integration Point 1: Bullet Library Extension

**Existing:** `Bullet` model with `userId` relation
**Extension:** Add `WorkHistoryBullet` join table, no changes to Bullet model

```typescript
// Extend bulletsApi query
useGetBulletsQuery(?: { workHistoryId?: string } | void)

// Backend endpoint enhancement
GET /bullets?workHistoryId=xxx
// Returns bullets filtered by work history association
```

**Build Order:** 1 (prerequisite for work history)

### Integration Point 2: Resume Assembler Enhancement

**Existing:** ResumeBuilder with sections array
**Extension:** Section types expand to include workHistory references

```typescript
// Enhanced section type
interface ResumeSection {
  type: 'experience' | 'project' | 'skills' | 'education' | 'training';
  // ... type-specific fields
}
```

**Build Order:** 3 (depends on work history data model)

### Integration Point 3: PDF Export Enhancement

**Existing:** ResumePDF renders bullets by section
**Extension:** Fetch WorkHistory data for experience section rendering

```tsx
// ResumePDF.tsx enhancement
{selectedSections.experience && (
  <WorkHistorySection
    workHistory={workHistoryData}
    bullets={bullets}
  />
)}
```

**Build Order:** 4 (depends on Resume Assembler enhancement)

### Integration Point 4: Navigation

**Existing:** NavigationBar with navItems array
**Extension:** Add Work History route

```typescript
const navItems = [
  // ... existing
  { label: 'Work History', path: '/work-history' },
];
```

**Build Order:** 5 (can be done anytime, add last)

---

## Suggested Build Order

### Phase 1: Foundation (Week 1)

1. **Prisma Schema** - Add WorkHistory and WorkHistoryBullet models
2. **Backend WorkHistory Module** - Controller, Service, Module
3. **Database Migration** - Run `npx prisma db push`

### Phase 2: Core Features (Week 2)

4. **Frontend WorkHistory Feature** - API, Slice, Components
5. **Bullet-WorkHistory Association** - UI for linking bullets
6. **Bullet Filter Enhancement** - Filter bullets by workHistoryId

### Phase 3: Resume Sections (Week 3)

7. **Resume Section Editor** - Projects, Skills, Education, Training
8. **Resume Assembler Integration** - Section selection in ResumeBuilder
9. **PDF Export Enhancement** - Render new section types

### Phase 4: Polish (Week 4)

10. **Navigation Update** - Add Work History to nav
11. **Default Bullet Assignment** - Auto-suggest feature
12. **Testing & Bug Fixes**

---

## Key Design Decisions

### Decision 1: Separate WorkHistory from Job Model

**Rationale:** The existing `Job` model represents target job positions (companies user is applying to). `WorkHistory` represents user's employment history. These are fundamentally different entities with different lifecycles.

**Outcome:** Clean separation, no confusion between "jobs I'm applying to" vs "where I've worked"

### Decision 2: Join Table for Bullet-WorkHistory Association

**Rationale:** Bullets should be reusable across multiple work history entries. A bullet from a previous job might apply to a new role.

**Outcome:** `WorkHistoryBullet` join table with:
- `bulletId` - Reference to Bullet
- `workHistoryId` - Reference to WorkHistory
- `isDefault` - Flag for auto-suggestion in resume building

### Decision 3: JSON Storage for Resume Sections (MVP)

**Rationale:** The existing Resume model already uses JSON for `sections`. Keep this pattern for projects, skills, education, training to minimize schema changes.

**Outcome:** Flexible schema, easy to evolve. Migrate to separate tables only if complex queries require it.

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: Duplicating Bullet Data

**What:** Copying bullet text into work history entries
**Why Bad:** Creates data inconsistency, bullets in library won't update
**Instead:** Always reference bullets via join table

### Anti-Pattern 2: Mixing Job (Application Target) with WorkHistory

**What:** Using existing Job model for employment history
**Why Bad:** Job has fields for jobDescription, jobUrl, remoteStatus that don't apply to user's past employment
**Instead:** Separate WorkHistory model with appropriate fields

### Anti-Pattern 3: Hardcoding Section Order

**What:** Enforcing fixed section order in resume
**Why Bad:** Different roles need different section ordering
**Instead:** Store section order in Resume.sections JSON, allow drag-drop reordering

---

## Scaling Considerations

| Concern | At 100 Users | At 10K Users | At 1M Users |
|---------|--------------|--------------|-------------|
| WorkHistory queries | Simple Prisma findMany | Add userId index | Partition by userId |
| Bullet associations | Join table works | Add compound index | Consider caching |
| Resume PDF generation | Client-side | Client-side | Consider server-side PDF |
| Section JSON queries | Native JSON query | JSON path optimization | Consider document store |

---

## Testing Strategy

### Unit Tests
- WorkHistoryService CRUD operations
- WorkHistoryBullet association logic
- Resume section serialization

### Integration Tests
- Full flow: Create work history -> Add bullets -> Build resume -> Export PDF
- Bullet reusability across multiple work history entries

### E2E Tests
- Work history CRUD from UI
- Resume builder with all section types
- PDF export verification

---

## v2.1 Work History Integration Architecture

**Domain:** Resume Hub v2.1 - Work History Integration with Resume Builder
**Researched:** 2026-03-02
**Confidence:** HIGH

### Executive Summary

The v2.1 Work History integration extends the Resume Builder to allow users to select work history entries (with their linked bullets) for inclusion in resumes. The integration leverages existing infrastructure: the WorkHistory model already exists with bullets linked via a many-to-many relationship, and the Resume model's JSON-based sections already support arbitrary section types.

**Key integration points:**
1. Extend the `sections` JSON structure to support work history entries
2. Add Work History API fetch capability to Resume Builder
3. Create a Work History selector component for the Resume Builder UI
4. Extend PDF rendering to display work history entries with their bullets

---

### Current Architecture

The current Resume Builder architecture:

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React 19)                         │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Features (Redux Toolkit / RTK)             │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐             │   │
│  │  │ resumes  │  │ bullets   │  │ work-    │             │   │
│  │  │   Api    │  │   Api    │  │ history  │             │   │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘             │   │
│  │       │             │             │                     │   │
│  └───────┴─────────────┴─────────────┴─────────────────────┘   │
│                              │                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Resume Builder Component                    │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │   │
│  │  │BulletSelector│  │SectionManager │  │ ResumePDF  │  │   │
│  │  └──────────────┘  └──────────────┘  └────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SERVER (NestJS + Prisma)                   │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   resumes    │  │ work-history  │  │    bullets   │       │
│  │   module     │  │    module     │  │    module    │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                              │                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  PostgreSQL Database                     │   │
│  │  ┌─────────┐  ┌─────────────┐  ┌──────────┐          │   │
│  │  │ Resume  │  │ WorkHistory  │  │  Bullet  │          │   │
│  │  │ (JSON)  │  │ + bullets    │  │          │          │   │
│  │  └─────────┘  └─────────────┘  └──────────┘          │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Current Data Model

**Resume model (Prisma):**
```prisma
model Resume {
  id              String   @id @default(cuid())
  name            String
  jobId           String?
  userId          String
  selectedBullets Json     @default("[]")  // Array of bullet IDs
  sections        Json     @default("[]")  // Array of ResumeSection
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

**Current ResumeSection structure:**
```typescript
interface ResumeSection {
  title: string;           // e.g., "Experience", "Projects"
  bulletIds: string[];     // IDs of bullets in this section
  visible?: boolean;       // Toggle visibility
}
```

**WorkHistory model already exists with bullet relations:**
```prisma
model WorkHistory {
  id          String   @id @default(cuid())
  company     String
  title       String
  startDate   DateTime
  endDate     DateTime?
  location    String?
  description String?
  userId      String
  bullets     Bullet[]  // Already has many-to-many via implicit relation
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
}
```

---

### Recommended Integration Architecture

#### Data Model Extension

Extend Resume section structure to support work history:

```typescript
// NEW: Work history entry in resume
interface ResumeWorkHistoryEntry {
  workHistoryId: string;   // Reference to WorkHistory model
  bulletIds: string[];     // Subset of bullets to include from this job
}

// Extended section type
interface ResumeSection {
  title: string;
  bulletIds: string[];
  visible?: boolean;
  // NEW: Work history entries
  workHistoryEntries?: ResumeWorkHistoryEntry[];
}
```

#### Project Structure Changes

```
client/src/
├── features/resumes/
│   ├── components/
│   │   ├── ResumeBuilder.tsx      # MODIFIED: Add work history section
│   │   ├── WorkHistorySelector.tsx # NEW: Select work history entries
│   │   ├── BulletSelector.tsx      # EXISTING
│   │   ├── ResumePreview.tsx      # EXISTING
│   │   └── ResumePDF.tsx          # MODIFIED: Render work history
│   └── resumesApi.ts               # EXISTING
├── services/
│   └── workHistory.ts              # EXISTING: Already has getWorkHistoryList
```

---

### Integration Patterns

#### Pattern 1: Section-Based Selection

**What:** Work history entries are selected and managed like other sections (Projects, Skills, etc.)

**When to use:** When you want unified section management (visibility, ordering, drag-drop)

**Implementation:**
```typescript
// In ResumeBuilder.tsx - extend sections state
const [sections, setSections] = useState<Section[]>([
  { title: 'Experience', bulletIds: [], workHistoryEntries: [], visible: true },
  { title: 'Projects', bulletIds: [], visible: true },
  // ...
]);

// WorkHistorySelector component receives:
// - workHistoryList: WorkHistory[] (from existing workHistory service)
// - selectedEntries: ResumeWorkHistoryEntry[]
// - onSelectionChange: (entries: ResumeWorkHistoryEntry[]) => void
```

#### Pattern 2: Hierarchical Bullet Selection

**What:** Users select work history entries, then select which bullets from each entry

**When to use:** When work history entries have many bullets and users need fine control

**Implementation:**
```typescript
interface WorkHistorySelectorProps {
  workHistoryList: WorkHistoryWithBullets[];
  selectedEntries: { workHistoryId: string; bulletIds: string[] }[];
  onChange: (entries: { workHistoryId: string; bulletIds: string[] }[]) => void;
}

// UI: Accordion with work history entries
// Each entry expands to show linked bullets with checkboxes
// Bullets already linked to work history are pre-selected
```

#### Pattern 3: Auto-Distribution from Work History

**What:** When bullets are linked to work history, auto-populate resume sections

**When to use:** To reduce manual work, leverage existing JBA (Job-Bullet Association)

**Implementation:**
```typescript
// In handleBulletSelectionChange
const handleBulletSelectionChange = (ids: string[]) => {
  // Existing auto-distribute logic
  // PLUS: For bullets linked to work history, auto-populate Experience section
  const bulletsWithWorkHistory = bullets.filter(
    b => ids.includes(b.id) && b.workHistoryId
  );

  // Group bullets by work history entry
  const workHistoryEntries = groupByWorkHistory(bulletsWithWorkHistory);

  setSections(prev => prev.map(section => {
    if (section.title === 'Experience') {
      return {
        ...section,
        workHistoryEntries
      };
    }
    return section;
  }));
};
```

---

### Data Flow

#### Resume Building Flow

```
[User opens Resume Builder]
    ↓
[ResumeBuilder fetches: bullets, jobs, projects, skills, education, training]
    ↓
[NEW: ResumeBuilder fetches workHistoryList with linked bullets]
    ↓
[User selects work history entries via WorkHistorySelector]
    ↓
[For each selected entry, user selects which bullets to include]
    ↓
[User reorders sections via drag-drop (Experience now contains work history)]
    ↓
[User clicks Save]
    ↓
[API: updateResume({ sections: [...with workHistoryEntries...] })]
    ↓
[User clicks Export PDF]
    ↓
[ResumePDF renders: WorkHistory section with company/title/dates + bullets]
```

#### State Management

```
┌─────────────────────────────────────────────────────────────┐
│                    Redux Store (Client)                     │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │ resumesApi   │  │ bulletsApi   │  │ Local State     │  │
│  │ (RTK Query) │  │ (RTK Query)  │  │ (React useState)│  │
│──┘   └──────────── └──────────────┘  └─────────────────┘  │
│         │                 │                   │             │
│         └─────────────────┼───────────────────┘             │
│                           ▼                                  │
│              ┌─────────────────────────┐                    │
│              │    ResumeBuilder UI      │                    │
│              │  - sections state        │                    │
│              │  - selectedBulletIds     │                    │
│              │  - workHistoryEntries   │                    │
│              └─────────────────────────┘                    │
└─────────────────────────────────────────────────────────────┘
```

---

### Integration Points Summary

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Resume Builder ↔ Work History | Direct API call | Use existing workHistory.ts service |
| Resume Builder ↔ Bullets | RTK Query | Use existing bulletsApi |
| Resume Builder ↔ Resume API | RTK Query | Use existing resumesApi |

---

### Build Order Recommendation

1. **Phase 1: Backend DTO Extension** (1-2 hours)
   - Extend ResumeSectionDto to support workHistoryEntries
   - Add work history include in resumes service findOne

2. **Phase 2: Client Service Layer** (1 hour)
   - Ensure work history with bullets is fetchable
   - Use existing workHistory.ts service

3. **Phase 3: Work History Selector Component** (3-4 hours)
   - Create WorkHistorySelector.tsx
   - Allow multi-select of work history entries
   - Allow sub-select of bullets per entry

4. **Phase 4: Resume Builder Integration** (2-3 hours)
   - Add WorkHistorySelector to ResumeBuilder UI
   - Extend sections state to support workHistoryEntries
   - Add Experience section with work history support

5. **Phase 5: PDF Rendering** (2-3 hours)
   - Extend ResumePDF to render work history entries
   - Format: Company | Title (dates) - Location
   - Bullets listed under each entry

6. **Phase 6: Testing & Polish** (2 hours)
   - Verify drag-drop still works
   - Verify visibility toggle works
   - Test PDF export with work history

---

### Anti-Patterns

#### Anti-Pattern 1: Duplicating Bullets

**What:** Copy bullets when linking to work history instead of referencing
**Why it's wrong:** Creates data duplication, inconsistent updates
**Do this instead:** Use bullet IDs to reference the single source of truth

#### Anti-Pattern 2: Breaking Section Abstraction

**What:** Hard-code "Experience" section logic instead of treating work history like other sections
**Why it's wrong:** Inconsistent behavior, harder to maintain, breaks drag-drop/visibility
**Do this instead:** Extend section data structure uniformly

#### Anti-Pattern 3: Fetching All Bullets Always

**What:** Load all bullets on every Resume Builder open
**Why it's wrong:** Performance hit with large bullet libraries
**Do this instead:** Use existing RTK Query caching, consider filtering by work history

---

## Sources

- [React Router v7 Layout Routes](https://reactrouter.com/start/framework/routing) - Official documentation on persistent layouts using Outlet
- [MUI Integration with React Router](https://mui.com/material-ui/integrations/routing/) - Official MUI routing guide
- [MUI Components](https://mui.com/material-ui/) - AppBar, Drawer, Toolbar documentation
- [MUI Breadcrumbs](https://mui.com/material-ui/react-breadcrumbs/) - Breadcrumb navigation
- [MUI Skeleton](https://mui.com/material-ui/react-skeleton/) - Loading states
- [MUI Stepper](https://mui.com/material-ui/react-stepper/) - Onboarding wizard
- [Zod Documentation](https://zod.dev/) - Schema validation
- [react-hook-form](https://react-hook-form.com/) - Form state management
- [React Error Boundaries](https://react.dev/learn/error-boundaries) - Error handling
- Existing Resume Hub codebase - Current Bullet, Job, Resume models
- [JSON Resume Schema](https://jsonresume.org/schema/) - Standard resume data structures

---

*Architecture research for: Resume Hub v1.2 Navigation Bar*
*Researched: 2026-02-26*

---

*Architecture research for: Resume Hub v2.0 Work History & Resume Sections*
*Researched: 2026-02-27*

---

*Architecture research for: Resume Hub v2.1 Work History Integration*
*Researched: 2026-03-02*
