# Phase 6: Error Handling & Loading States - Research

**Researched:** 2026-02-25
**Domain:** React Error Boundaries + MUI Skeleton Loaders
**Confidence:** HIGH

## Summary

This phase implements error boundaries and skeleton loaders to improve user experience. The project uses React 19.2.0 with MUI 7.3.8, which provides built-in Skeleton components with shimmer animation. Error boundaries must be class components (React limitation) that catch JavaScript errors and display fallback UI. The existing codebase already has a `loading` state pattern in custom hooks (e.g., `useBullets`) that returns `{ loading, error, refetch }` - skeleton loaders should replace the current `CircularProgress` component during loading states.

**Primary recommendation:** Create a reusable `ErrorBoundary` class component with retry logic, and replace existing `CircularProgress` loaders with MUI `Skeleton` components on the four target pages. Use React keys or `React.Fragment` remount technique for retry functionality.

---

<user_constraints>

## User Constraints (from CONTEXT.md)

### Locked Decisions

- Error boundary UI: Full-page overlay (not inline)
- Error message: User-friendly only (no technical details shown to user)
- No visual icon/illustration - minimal text + retry button
- Skeleton animation: Shimmer (gradient sweep left to right)
- Skeleton color: Brand color (primary palette)
- Skeleton layout: Layout match (rough shapes matching content structure)
- No "Loading..." text - just visual skeleton shapes
- Error logging: console.error with timestamp

### Claude's Discretion

- Error boundary CTA button text: "Try Again" vs "Reload Page" - **Recommendation: "Try Again"** (less disruptive, component remount is faster)
- Retry mechanism: Component remount vs page reload - **Recommendation: Component remount via React key** (faster, better UX)
- Retry limit count: 3 attempts recommended
- After max retries: **Recommendation: Show "Contact Support" option with navigation to dashboard**
- Exact error details to log: Stack trace, component context, user journey (current URL/route)

### Deferred Ideas (OUT OF SCOPE)

None

</user_constraints>

---

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| ERR-01 | User sees error boundary UI when component crashes (not white screen) | React ErrorBoundary class component catches errors and renders fallback |
| ERR-02 | User can retry from error boundary | ErrorBoundary provides resetErrorState callback, component remounts on retry |
| ERR-03 | Error boundary logs error details for debugging | componentDidCatch logs to console.error with timestamp, error object, component stack |
| LOAD-01 | User sees skeleton loaders on Bullet Library page | MUI Skeleton with shimmer animation replaces CircularProgress in BulletLibrary |
| LOAD-02 | User sees skeleton loaders on Jobs list page | MUI Skeleton with shimmer animation in JobList component |
| LOAD-03 | User sees skeleton loaders on Applications page | MUI Skeleton with shimmer animation in ApplicationList/ApplicationKanban |
| LOAD-04 | User sees skeleton loaders on Resume Builder | MUI Skeleton with shimmer animation in ResumeBuilder component |

</phase_requirements>

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | Core framework | Current stable, supports Error Boundaries via class components |
| @mui/material | 7.3.8 | UI components | Already installed, includes Skeleton component with shimmer |
| @mui/icons-material | 7.3.8 | Icons | Already installed, for error retry icon if needed |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @emotion/react | 11.14.0 | CSS-in-JS | Already installed, required by MUI |

### No Additional Installation Required

Both error boundaries (React built-in) and skeleton loaders (MUI Skeleton) are available without additional packages.

---

## Architecture Patterns

### Recommended Project Structure

```
client/src/
├── components/
│   ├── common/
│   │   ├── ErrorBoundary.tsx      # NEW - Reusable error boundary
│   │   └── LoadingSkeleton.tsx     # NEW - Reusable skeleton patterns
│   ├── bullets/
│   │   ├── BulletLibrary.tsx      # MODIFY - Add skeletons
│   │   └── BulletCard.tsx
│   ├── jobs/
│   │   └── JobList.tsx             # MODIFY - Add skeletons
│   ├── tracker/
│   │   ├── ApplicationList.tsx    # MODIFY - Add skeletons
│   │   └── ApplicationKanban.tsx  # MODIFY - Add skeletons
│   └── resume/
│       └── ResumeBuilder.tsx       # MODIFY - Add skeletons
```

### Pattern 1: Error Boundary Class Component

**What:** A class component that catches JavaScript errors in its child component tree

**When to use:** Wrap any component that might throw errors (pages, major features)

**Example:**

```typescript
// Source: https://react.dev/reference/react/Component
import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[${new Date().toISOString()}] Error caught:`, {
      message: error.message,
      stack: error.stack,
      componentStack: info.componentStack,
      timestamp: new Date().toISOString(),
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <ErrorFallback onRetry={this.handleRetry} />
      );
    }
    return this.props.children;
  }
}
```

### Pattern 2: Error Fallback UI (Full-Page Overlay)

**What:** User-friendly error display with retry button

**When to use:** As the fallback prop for ErrorBoundary

**Example:**

```typescript
import { Box, Button, Typography, Paper } from '@mui/material';

interface ErrorFallbackProps {
  onRetry: () => void;
  retryCount?: number;
  maxRetries?: number;
}

export function ErrorFallback({ onRetry, retryCount = 0, maxRetries = 3 }: ErrorFallbackProps) {
  const canRetry = retryCount < maxRetries;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        zIndex: 9999,
      }}
    >
      <Paper sx={{ p: 4, textAlign: 'center', maxWidth: 400 }}>
        <Typography variant="h6" gutterBottom>
          Something went wrong
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          We encountered an unexpected error. Please try again.
        </Typography>
        {canRetry ? (
          <Button variant="contained" onClick={onRetry}>
            Try Again
          </Button>
        ) : (
          <Box>
            <Button variant="contained" onClick={onRetry} sx={{ mr: 1 }}>
              Reload Page
            </Button>
            <Button
              variant="outlined"
              onClick={() => window.location.href = '/dashboard'}
            >
              Go to Dashboard
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
```

### Pattern 3: MUI Skeleton with Shimmer

**What:** Loading placeholder with shimmer animation matching content layout

**When to use:** During data loading on Bullet Library, Jobs, Applications, Resume Builder

**Example:**

```typescript
import { Box, Grid, Skeleton } from '@mui/material';

// Bullet Library skeleton - matches BulletCard layout
function BulletLibrarySkeleton() {
  return (
    <Grid container spacing={2}>
      {[...Array(6)].map((_, index) => (
        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
          <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
            <Skeleton variant="text" width="60%" height={24} />
            <Skeleton variant="text" width="80%" height={20} sx={{ mt: 1 }} />
            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              <Skeleton variant="rounded" width={60} height={24} />
              <Skeleton variant="rounded" width={80} height={24} />
            </Box>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
}

// Usage in component
{loading ? (
  <BulletLibrarySkeleton />
) : (
  <Grid container spacing={2}>
    {bullets.map((bullet) => (...))}
  </Grid>
)}
```

### Pattern 4: Component Remount on Retry

**What:** Force component to re-render from scratch on retry

**When to use:** Error boundary retry action

**Example:**

```typescript
// Wrap component with key to force remount
function App() {
  const [errorBoundaryKey, setErrorBoundaryKey] = useState(0);

  const handleErrorBoundaryRetry = () => {
    setErrorBoundaryKey(prev => prev + 1);
  };

  return (
    <ErrorBoundary key={errorBoundaryKey} fallback={<ErrorFallback onRetry={handleErrorBoundaryRetry} />}>
      <Routes>
        {/* routes */}
      </Routes>
    </ErrorBoundary>
  );
}
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Error catching | try/catch in every component | React ErrorBoundary | Centralized, consistent, catches render errors |
| Skeleton animation | Custom CSS animations | MUI Skeleton with animation="shimmer" | Already in MUI, accessible, tested |
| Loading indicators | Build custom loaders | MUI Skeleton | Consistent with design system |

**Key insight:** React Error Boundaries must be class components - this is a React limitation. There is no Hook equivalent. Using MUI Skeleton ensures consistency with the existing design system.

---

## Common Pitfalls

### Pitfall 1: Error Boundary Only Catches Render Errors

**What goes wrong:** Developers expect ErrorBoundary to catch all errors, but it does NOT catch:
- Event handler errors (use try/catch)
- Async errors (setTimeout, fetch in useEffect - must catch in the async function)
- Errors in the ErrorBoundary itself

**Why it happens:** React Error Boundaries are designed specifically for catching errors during rendering, lifecycle methods, and constructors of child components.

**How to avoid:**
- Use try/catch in event handlers
- Handle async errors with .catch() or try/catch in useEffect callbacks
- Never put logic that can throw in the ErrorBoundary's render method

**Warning signs:** "Error boundary didn't catch X" - likely not a render error

### Pitfall 2: Skeleton Layout Mismatch

**What goes wrong:** Skeleton shapes don't match actual content layout, causing visual jump when content loads

**Why it happens:** Skeleton created independently from actual component structure

**How to avoid:** Create skeleton variants that mirror the exact grid/flex layout of content components. Match widths, heights, and spacing.

**Warning signs:** Content shifts significantly when loading completes

### Pitfall 3: Infinite Retry Loop

**What goes wrong:** Error boundary retries but error keeps happening, causing user frustration

**Why it happens:** No retry limit, component keeps remounting and crashing

**How to avoid:** Implement max retry count (3 recommended). After max retries, show alternative actions (navigation, support contact).

**Warning signs:** User sees repeated error state

### Pitfall 4: Missing Key Prop for Remount

**What goes wrong:** Retry doesn't actually refresh component state - same error repeats

**Why it happens:** Calling setState in ErrorBoundary doesn't always cause child components to fully remount

**How to avoid:** Use React key prop on wrapped component OR use window.location.reload() for full page refresh

**Warning signs:** "Try Again" button doesn't resolve the error

---

## Code Examples

### Replacing CircularProgress with Skeleton in BulletLibrary

```typescript
// Before (current code)
{loading && (
  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
    <CircularProgress />
  </Box>
)}

// After (with skeleton)
{loading && (
  <Grid container spacing={2}>
    {[...Array(6)].map((_, i) => (
      <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
        <Paper sx={{ p: 2 }}>
          <Skeleton variant="text" width="60%" height={24} />
          <Skeleton variant="text" width="90%" height={20} sx={{ mt: 1 }} />
          <Skeleton variant="text" width="40%" height={20} sx={{ mt: 1 }} />
          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <Skeleton variant="rounded" width={60} height={24} />
            <Skeleton variant="rounded" width={70} height={24} />
          </Box>
        </Paper>
      </Grid>
    ))}
  </Grid>
)}
```

### Global Error Boundary Setup in App.tsx

```typescript
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ErrorFallback } from './components/common/ErrorFallback';

function App() {
  const [retryCount, setRetryCount] = useState(0);

  const handleGlobalRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  return (
    <ErrorBoundary
      key={retryCount}
      fallback={
        <ErrorFallback
          onRetry={handleGlobalRetry}
          retryCount={retryCount}
          maxRetries={3}
        />
      }
    >
      <Routes>
        {/* all routes */}
      </Routes>
    </ErrorBoundary>
  );
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| White screen on error | ErrorBoundary with fallback UI | React 16 (2017) | Users see helpful message, can retry |
| Spinner/CircularProgress | Skeleton loaders | MUI always | Users see content structure while loading |
| No error logging | componentDidCatch + console.error | React 16 | Developers can debug production issues |
| Reload page on error | Component remount via key | Modern pattern | Faster recovery, better UX |

**Deprecated/outdated:**
- `componentDidCatch` calling `setState` - deprecated in favor of `getDerivedStateFromError` for state updates
- Event handler errors in ErrorBoundary - not supported, use try/catch instead

---

## Open Questions

1. **Should ErrorBoundary be global (wrapping all routes) or per-page?**
   - What we know: Both approaches work. Global catches all errors but may be too broad.
   - What's unclear: Whether per-page boundaries provide better error isolation without complexity
   - Recommendation: Start with global ErrorBoundary in App.tsx for simplicity. Add per-page boundaries if specific pages need different handling.

2. **Should skeleton loaders also show during error refetch (after first failure)?**
   - What we know: Current loading state is a boolean. Could add "refetching" state from React Query.
   - What's unclear: Whether skeleton should show during background refetch or just initial load
   - Recommendation: Show skeleton only on initial load (loading=true). Use subtle spinner for background refetch.

---

## Validation Architecture

*Note: workflow.verifier is enabled in config. Test infrastructure exists in project.*

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | vitest.config.ts (in client/) |
| Quick run command | `npm run test:run` |
| Full suite command | `npm run test:run` |

### Phase Requirements Test Map

| Req ID | Behavior | Test Type | Automated Command |
|--------|----------|-----------|-------------------|
| ERR-01 | Error boundary shows fallback UI on crash | Unit | Test ErrorBoundary catches render error and shows fallback |
| ERR-02 | Retry button remounts component | Unit | Test retry resets state and re-renders children |
| ERR-03 | Error logged to console with details | Unit | Test componentDidCatch calls console.error with error info |
| LOAD-01 | Skeleton shows during bullet loading | Unit | Test BulletLibrary renders Skeleton when loading=true |
| LOAD-02 | Skeleton shows during jobs loading | Unit | Test JobList renders Skeleton when loading=true |
| LOAD-03 | Skeleton shows during applications loading | Unit | Test ApplicationList renders Skeleton when loading=true |
| LOAD-04 | Skeleton shows during resume builder loading | Unit | Test ResumeBuilder renders Skeleton when loading=true |

### Test Locations

Existing test infrastructure:
- `/client/src/components/bullets/__tests__/BulletLibrary.test.tsx` - Already exists
- `/client/src/hooks/__tests__/useBullets.test.tsx` - Already exists
- Create: `/client/src/components/common/__tests__/ErrorBoundary.test.tsx`

### Wave 0 Gaps

- [ ] `/client/src/components/common/ErrorBoundary.tsx` - Create ErrorBoundary component
- [ ] `/client/src/components/common/ErrorFallback.tsx` - Create ErrorFallback component
- [ ] `/client/src/components/common/__tests__/ErrorBoundary.test.tsx` - Test error catching and retry
- [ ] Modify existing page components to use Skeleton instead of CircularProgress

---

## Sources

### Primary (HIGH confidence)
- React Official Documentation (react.dev) - Error Boundaries implementation
- MUI Material v7 Documentation - Skeleton component API

### Secondary (MEDIUM confidence)
- Existing codebase patterns in `/client/src/hooks/useBullets.ts` - loading/error state pattern
- Existing component structure in `/client/src/components/bullets/BulletLibrary.tsx` - current loading UI

### Tertiary (LOW confidence)
- N/A - Sufficient authoritative sources available

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - React 19 and MUI 7 are current, both have native support for required features
- Architecture: HIGH - Standard patterns from React docs and MUI docs
- Pitfalls: MEDIUM - Known React patterns, some edge cases may be discovered during implementation

**Research date:** 2026-02-25
**Valid until:** 2026-03-25 (30 days - stable domain)
