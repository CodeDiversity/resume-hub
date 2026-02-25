# Architecture Research: UX Improvements Integration

**Domain:** React Router + MUI v7 UX Enhancement
**Researched:** 2026-02-25
**Confidence:** MEDIUM

Note: WebSearch verification was unavailable at time of research. Findings based on established React Router v6 and MUI v7 patterns documented in official sources. Recommend validating key implementation details during phase execution.

## Current Architecture Assessment

### Existing Client Structure

```
client/src/
├── App.tsx                    # Routes definition (React Router v6)
├── main.tsx                   # BrowserRouter + ThemeProvider setup
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx      # Basic form with error display
│   │   ├── RegisterForm.tsx  # Basic form with error display
│   │   └── ProtectedRoute.tsx # Auth guard with loading spinner
│   ├── ui/
│   │   └── LandingPage.tsx   # Entry point
│   └── [feature]/
├── pages/                     # Route destinations
├── hooks/                     # useAuth, useBullets, useJobs, etc.
└── services/                  # API layer
```

### Current Gaps Identified

| Gap | Current State | Required Improvement |
|-----|---------------|---------------------|
| Navigation | No consistent layout, AppBar only on Dashboard | App Shell pattern, breadcrumbs |
| Onboarding | Manual navigation, no guided flow | State machine with progress tracking |
| Loading States | Only in ProtectedRoute | Skeleton loaders, Suspense boundaries |
| Form Validation | Manual error handling only | Schema validation, inline feedback |
| Error Handling | None beyond basic catch | Error boundaries with recovery |

---

## Recommended Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     BrowserRouter                           │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐    │
│  │                   App Routes                         │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐ │    │
│  │  │ Public  │  │ Onboard │  │Protected│  │  Auth  │ │    │
│  │  │ Routes  │  │ Routes  │  │ Routes  │  │ Routes │ │    │
│  │  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘ │    │
│  └───────┴───────────┴───────────┴─────────────┴───────┘    │
├─────────────────────────────────────────────────────────────┤
│                     Layout Layer                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ PublicLayout│  │AppShell     │  │ OnboardingLayout    │  │
│  │ (Landing)   │  │(Nav+Bread)  │  │ (Step wizard)       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                    Feature Layer                             │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Page Components + Form Components + UI Components  │    │
│  └─────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│                   State Management                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                   │
│  │ useAuth  │  │ Context  │  │  Hooks   │                   │
│  │ (auth)   │  │ (onboard)│  │ (fetch)  │                   │
│  └──────────┘  └──────────┘  └──────────┘                   │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| `AppRoutes` | Route orchestration, public/protected separation | React Router v6 `<Routes>` + nested layouts |
| `AppShell` | Persistent navigation, breadcrumbs, user menu | MUI `AppBar` + `Drawer` + `Breadcrumbs` |
| `OnboardingProvider` | Flow state, step tracking, progress | React Context + useReducer |
| `LoadingBoundary` | Suspense wrapper with skeleton | MUI `Skeleton` + React `Suspense` |
| `ErrorBoundary` | Error catching, recovery UI | Class component or react-error-boundary |
| `FormValidator` | Schema-based validation | Zod + react-hook-form-mui |

---

## Recommended Project Structure

```
client/src/
├── App.tsx                           # Routes only, no layout here
├── main.tsx                          # BrowserRouter + ThemeProvider
├── components/
│   ├── layout/                       # NEW: Layout components
│   │   ├── AppShell.tsx              # Main app wrapper with nav
│   │   ├── PublicLayout.tsx          # Landing pages wrapper
│   │   ├── OnboardingLayout.tsx      # Step wizard wrapper
│   │   └── Breadcrumbs.tsx           # Navigation breadcrumbs
│   ├── navigation/                  # NEW: Navigation components
│   │   ├── AppDrawer.tsx             # Side navigation
│   │   └── NavItem.tsx               # Menu item component
│   ├── loading/                     # NEW: Loading states
│   │   ├── LoadingBoundary.tsx       # Suspense wrapper
│   │   ├── PageSkeleton.tsx          # Page-level skeletons
│   │   └── EmptyState.tsx            # No-data displays
│   ├── errors/                       # NEW: Error handling
│   │   ├── ErrorBoundary.tsx         # Catch React errors
│   │   └── ErrorFallback.tsx         # Error display UI
│   ├── forms/                        # NEW: Form infrastructure
│   │   ├── FormField.tsx             # MUI-wrapped input
│   │   ├── FormError.tsx             # Validation message
│   │   └── useFormValidation.ts      # Zod + react-hook-form hook
│   ├── onboarding/                   # NEW: Onboarding flow
│   │   ├── OnboardingProvider.tsx    # Context + state machine
│   │   ├── OnboardingStep.tsx        # Step wrapper
│   │   └── steps/                    # Individual steps
│   │       ├── WelcomeStep.tsx
│   │       ├── ProfileStep.tsx
│   │       └── GoalStep.tsx
│   └── auth/
│       ├── LoginForm.tsx             # (existing, enhance)
│       ├── RegisterForm.tsx          # (existing, enhance)
│       └── ProtectedRoute.tsx        # (existing, enhance)
├── contexts/
│   └── OnboardingContext.tsx         # NEW: Flow state
├── hooks/
│   ├── useAuth.ts                    # (existing, enhance)
│   ├── useOnboarding.ts              # NEW: Flow control
│   ├── useBreadcrumbs.ts             # NEW: Dynamic crumbs
│   └── useLoadingState.ts           # NEW: Loading abstraction
├── pages/
│   ├── Landing.tsx                   # NEW: Refactored landing
│   ├── Login.tsx                    # (existing, enhance)
│   ├── Register.tsx                  # (existing, enhance)
│   ├── Dashboard.tsx                 # (existing, enhance with shell)
│   └── [feature]/
├── services/
│   ├── api.ts                        # (existing)
│   └── validation.ts                 # NEW: Shared Zod schemas
└── utils/
    └── routeHelpers.ts               # NEW: Navigation utilities
```

### Structure Rationale

- **`components/layout/`:** Centralized layout components that wrap routes. Keeps route definitions clean.
- **`components/loading/`:** Reusable loading states. Consistent UX across all pages.
- **`components/errors/`:** Error boundaries in one place. Easy to wrap any section.
- **`components/forms/`:** Form infrastructure prevents duplication. Schema validation is centralized.
- **`components/onboarding/`:** Self-contained flow. Can be triggered conditionally.
- **`contexts/`:** Global state that persists across renders (onboarding progress).
- **`hooks/`:** Custom hooks for specific concerns. Reusable logic.
- **`services/validation.ts`:** Shared Zod schemas. Single source of truth for validation.

---

## Architectural Patterns

### Pattern 1: Route Groups with Nested Layouts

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
    <Route element={<AppShell />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/bullets" element={<BulletLibraryPage />} />
      {/* ... other protected routes */}
    </Route>
  </Route>
</Routes>
```

**Layout Component:**
```typescript
// components/layout/PublicLayout.tsx
import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';

export function PublicLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Public header if needed */}
      <Outlet />
    </Box>
  );
}

// components/layout/AppShell.tsx
import { Outlet } from 'react-router-dom';
import { Box, AppBar, Toolbar, Typography, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Breadcrumbs, Link } from '@mui/material';
import { useBreadcrumbs } from '../../hooks/useBreadcrumbs';
import HomeIcon from '@mui/icons-material/Home';
import WorkIcon from '@mui/icons-material/Work';

const DRAWER_WIDTH = 240;

export function AppShell() {
  const { crumbs } = useBreadcrumbs();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <HomeIcon /> },
    { label: 'Bullets', path: '/bullets', icon: <WorkIcon /> },
    { label: 'Jobs', path: '/jobs', icon: <WorkIcon /> },
  ];

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Resume Hub
          </Typography>
          {/* User menu */}
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {navItems.map((item) => (
              <ListItem key={item.path} disablePadding>
                <ListItemButton component={Link} href={item.path}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Breadcrumbs sx={{ mb: 2 }}>
          {crumbs.map((crumb, index) => (
            <Link
              key={crumb.path}
              color={index === crumbs.length - 1 ? 'text.primary' : 'inherit'}
              href={crumb.path}
              underline="hover"
            >
              {crumb.label}
            </Link>
          ))}
        </Breadcrumbs>
        <Outlet />
      </Box>
    </Box>
  );
}
```

### Pattern 2: Onboarding State Machine

**What:** useReducer-based state machine managing user progression through onboarding steps.

**When to use:** Multi-step flows with conditional branching and progress persistence.

**Trade-offs:**
- Pro: Clear state transitions, easy to debug
- Pro: Serializable state (can persist to localStorage)
- Con: More initial setup than simple useState

**Example:**
```typescript
// contexts/OnboardingContext.tsx
type OnboardingStep = 'welcome' | 'profile' | 'goals' | 'complete';

interface OnboardingState {
  currentStep: number;
  step: OnboardingStep;
  isComplete: boolean;
  data: {
    role?: string;
    goals?: string[];
  };
}

type OnboardingAction =
  | { type: 'NEXT_STEP'; payload?: Partial<OnboardingState['data']> }
  | { type: 'PREV_STEP' }
  | { type: 'SKIP_ONBOARDING' }
  | { type: 'COMPLETE' }
  | { type: 'RESTORE'; payload: OnboardingState };

const TOTAL_STEPS = 3;

function onboardingReducer(state: OnboardingState, action: OnboardingAction): OnboardingState {
  switch (action.type) {
    case 'NEXT_STEP':
      return {
        ...state,
        data: { ...state.data, ...action.payload },
        currentStep: Math.min(state.currentStep + 1, TOTAL_STEPS),
        step: state.currentStep === 0 ? 'profile' : state.currentStep === 1 ? 'goals' : 'complete',
      };
    case 'PREV_STEP':
      return {
        ...state,
        currentStep: Math.max(state.currentStep - 1, 0),
      };
    case 'COMPLETE':
      return { ...state, isComplete: true, step: 'complete' };
    case 'SKIP_ONBOARDING':
      return { ...state, isComplete: true };
    case 'RESTORE':
      return action.payload;
    default:
      return state;
  }
}

// hooks/useOnboarding.ts
export function useOnboarding() {
  const [state, dispatch] = useReducer(onboardingReducer, {
    currentStep: 0,
    step: 'welcome',
    isComplete: false,
    data: {},
  });

  // Restore from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('onboarding');
    if (saved) {
      try {
        dispatch({ type: 'RESTORE', payload: JSON.parse(saved) });
      } catch {
        // Invalid data, start fresh
      }
    }
  }, []);

  // Persist to localStorage on change
  useEffect(() => {
    localStorage.setItem('onboarding', JSON.stringify(state));
  }, [state]);

  return {
    ...state,
    steps: ['Welcome', 'Your Profile', 'Goals', 'Complete'],
    next: (data?: Partial<OnboardingState['data']>) => dispatch({ type: 'NEXT_STEP', payload: data }),
    prev: () => dispatch({ type: 'PREV_STEP' }),
    skip: () => dispatch({ type: 'SKIP_ONBOARDING' }),
    complete: () => dispatch({ type: 'COMPLETE' }),
  };
}
```

### Pattern 3: Suspense Boundaries with Skeletons

**What:** Wrap async content in Suspense with MUI Skeleton loaders that match expected content shape.

**When to use:** Any component that fetches data before rendering.

**Trade-offs:**
- Pro: Smooth loading experience, no layout shift
- Pro: Works with React.lazy and data fetching
- Con: Requires code splitting discipline

**Example:**
```typescript
// components/loading/LoadingBoundary.tsx
import { Suspense } from 'react';
import { Box, Skeleton } from '@mui/material';

interface LoadingBoundaryProps {
  children: React.ReactNode;
  skeleton?: React.ReactNode;
}

export function LoadingBoundary({ children, skeleton }: LoadingBoundaryProps) {
  return (
    <Suspense
      fallback={
        skeleton || (
          <Box>
            <Skeleton variant="rectangular" height={200} sx={{ mb: 2, borderRadius: 1 }} />
            <Skeleton variant="text" width="30%" />
            <Skeleton variant="text" />
            <Skeleton variant="text" />
            <Skeleton variant="text" width="60%" />
          </Box>
        )
      }
    >
      {children}
    </Suspense>
  );
}

// components/loading/PageSkeleton.tsx - Reusable page skeleton
export function PageSkeleton() {
  return (
    <Box sx={{ p: 3 }}>
      <Skeleton variant="text" width="30%" height={40} sx={{ mb: 2 }} />
      <Skeleton variant="rectangular" height={200} sx={{ mb: 2, borderRadius: 1 }} />
      <Skeleton variant="text" width="100%" />
      <Skeleton variant="text" width="100%" />
      <Skeleton variant="text" width="80%" />
    </Box>
  );
}
```

### Pattern 4: Form Validation with Zod + react-hook-form + MUI

**What:** Schema-based validation with Material-UI form components.

**When to use:** Any form that needs validation beyond basic HTML5.

**Trade-offs:**
- Pro: Centralized schema, type-safe
- Pro: Good MUI integration via Controller
- Con: Additional dependencies (zod, react-hook-form, resolvers)

**Example:**
```typescript
// services/validation.ts
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required').min(8, 'Password must be at least 8 characters'),
});

export const bulletSchema = z.object({
  content: z.string().min(1, 'Content is required').max(500, 'Content must be less than 500 characters'),
  tags: z.array(z.string()).optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type BulletFormData = z.infer<typeof bulletSchema>;

// components/forms/FormField.tsx
import { Controller, Control, FieldErrors, FieldPath } from 'react-hook-form';
import { TextField, TextFieldProps } from '@mui/material';

interface FormFieldProps<T> {
  control: Control<T>;
  name: FieldPath<T>;
  errors?: FieldErrors<T>;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number';
}

export function FormField<T>({ control, name, errors, label, type = 'text' }: FormFieldProps<T>) {
  const error = errors?.[name];

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          label={label}
          type={type}
          fullWidth
          error={!!error}
          helperText={error?.message as string}
          onChange={(e) => field.onChange(e.target.value)}
        />
      )}
    />
  );
}

// Usage in LoginForm.tsx
export function LoginForm() {
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    await login(data);
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <FormField control={control} name="email" errors={errors} label="Email" type="email" />
      <FormField control={control} name="password" errors={errors} label="Password" type="password" />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in...' : 'Sign In'}
      </Button>
    </Box>
  );
}
```

### Pattern 5: Error Boundary with Recovery

**What:** Class-based error boundary catching React tree errors with user-friendly recovery UI.

**When to use:** Top-level and per-section error containment.

**Trade-offs:**
- Pro: Graceful degradation, user doesn't see crash
- Pro: Can provide retry actions
- Con: Only catches render errors, not async

**Example:**
```typescript
// components/errors/ErrorBoundary.tsx
import { Component, ReactNode } from 'react';
import { Box, Typography, Button, Paper, Container } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <Container maxWidth="sm">
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <ErrorOutlineIcon sx={{ fontSize: 64, color: 'warning.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Something went wrong
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              {this.state.error?.message || 'An unexpected error occurred'}
            </Typography>
            <Button variant="contained" onClick={this.handleRetry}>
              Try Again
            </Button>
          </Box>
        </Container>
      );
    }

    return this.props.children;
  }
}
```

---

## Data Flow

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

### Navigation Data Flow

```
User clicks breadcrumb → useBreadcrumbs hook
    ↓
Parses current location pathname against route config
    ↓
Builds crumb array from route metadata
    ↓
Renders MUI Breadcrumbs component
    ↓
Click navigates via React Router useNavigate
```

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| React Router v6 | BrowserRouter + Routes/Route | Already in use, add nested layouts |
| MUI v7 | ThemeProvider + Components | Already in use, add new components |
| JWT Auth | useAuth hook + ProtectedRoute | Already in use, enhance with onboarding check |
| Zod | Schema validation | Add as new dependency |
| react-hook-form | Form state management | Add as new dependency |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Layout ↔ Page | React children / Outlet | Outlet for nested routes |
| Context ↔ Components | useContext hook | Onboarding state |
| Hooks ↔ Services | Direct function call | API calls |
| Forms ↔ Validation | Zod schemas | Shared validation |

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

### Anti-Pattern 1: Inline Loading State in Every Component

**What:** Copy-paste loading spinner logic into each component.

**Why it's wrong:** Duplication, inconsistent UX, hard to maintain.

**Do this instead:** Create reusable LoadingBoundary component.

### Anti-Pattern 2: Storing Onboarding State Only in localStorage

**What:** Bypassing React state entirely for persistence.

**Why it's wrong:** No reactivity, hydration issues, harder to debug.

**Do this instead:** React state + localStorage persistence via useEffect (as shown in Pattern 2).

### Anti-Pattern 3: Form Validation on Submit Only

**What:** Only validating when user clicks submit button.

**Why it's wrong:** Poor UX, users don't know errors until end.

**Do this instead:** Real-time validation with onBlur or onChange mode in react-hook-form.

### Anti-Pattern 4: No Error Boundary

**What:** Letting errors crash entire app.

**Why it's wrong:** Poor UX, users see blank screen or stack trace.

**Do this instead:** Wrap main content in ErrorBoundary with recovery.

### Anti-Pattern 5: Mixing Layout and Page Logic

**What:** Putting navigation, breadcrumbs, and page content in one component.

**Why it's wrong:** Hard to reuse pages in different contexts.

**Do this instead:** Use nested routes with separate layout components.

---

## Build Order Recommendation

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

- React Router v6 Documentation: https://reactrouter.com/docs/en/v6
- MUI v7 Components: https://mui.com/material-ui/
- MUI Breadcrumbs: https://mui.com/material-ui/react-breadcrumbs/
- MUI Skeleton: https://mui.com/material-ui/react-skeleton/
- MUI Stepper: https://mui.com/material-ui/react-stepper/
- Zod Documentation: https://zod.dev/
- react-hook-form with MUI: https://react-hook-form.com/
- React Error Boundaries: https://react.dev/learn/error-boundaries

---

*Architecture research for: Resume Hub v1.1 UX Enhancement*
*Researched: 2026-02-25*
