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
│  │  │  - User Menu (Avatar + Logout)                    │   │   │
│  │  │  - Mobile: Hamburger → Drawer                    │   │   │
│  │  └───────────────────────────────────────────────────┘   │   │
│  │  ┌───────────────────────────────────────────────────┐   │   │
│  │  │  <Outlet /> (Renders Protected Routes)            │   │   │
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
|-------|--------------------------|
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

## Sources

- [React Router v7 Layout Routes](https://reactrouter.com/start/framework/routing) — Official documentation on persistent layouts using Outlet
- [MUI Integration with React Router](https://mui.com/material-ui/integrations/routing/) — Official MUI routing guide
- [MUI Components](https://mui.com/material-ui/) — AppBar, Drawer, Toolbar documentation
- [MUI Breadcrumbs](https://mui.com/material-ui/react-breadcrumbs/) — Breadcrumb navigation
- [MUI Skeleton](https://mui.com/material-ui/react-skeleton/) — Loading states
- [MUI Stepper](https://mui.com/material-ui/react-stepper/) — Onboarding wizard
- [Zod Documentation](https://zod.dev/) — Schema validation
- [react-hook-form](https://react-hook-form.com/) — Form state management
- [React Error Boundaries](https://react.dev/learn/error-boundaries) — Error handling

---

*Architecture research for: Resume Hub v1.2 Navigation Bar*
*Researched: 2026-02-26*
