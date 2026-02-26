# Phase 10: Success Feedback - Research

**Researched:** 2026-02-26
**Domain:** Frontend UI feedback, Material UI Snackbar, Redux state management
**Confidence:** HIGH

## Summary

Phase 10 implements success snackbar notifications after form submissions. The project already has a Redux slice for UI state (`uiSlice.ts`) with `showSnackbar` and `hideSnackbar` actions. The task involves creating a global Snackbar component that reads from Redux state, integrating it into App.tsx, and dispatching snackbar actions on successful form submissions in login, register, bullet creation, job creation, and resume save operations.

The existing JobsPage.tsx already demonstrates the pattern: using MUI Snackbar with `autoHideDuration={4000}` (4 seconds), Alert component for severity styling with icons, and local state management. This phase converts it to use the existing Redux uiSlice for global snackbar state.

**Primary recommendation:** Create a global Snackbar component in `features/ui/components/` that subscribes to Redux state, mount it in App.tsx, then update each form to dispatch success snackbar after successful API calls.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| MUI Snackbar | v7.3.8 | Toast notifications | Official Material UI component |
| Redux Toolkit | v2.11.2 | State management | Already in use, consistent with project |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/icons-material | v7.3.8 | Checkmark icon | For success snackbar icon |
| Alert (MUI) | v7.3.8 | Snackbar content | Provides severity styling and icons |

### Installation
No new packages needed - all dependencies already installed.

## Architecture Patterns

### Recommended Project Structure
```
client/src/
├── features/ui/components/
│   └── SnackbarProvider.tsx    # NEW: Global snackbar component
├── App.tsx                      # MODIFY: Mount SnackbarProvider
├── features/auth/components/
│   ├── LoginForm.tsx            # MODIFY: Dispatch snackbar on success
│   └── RegisterForm.tsx          # MODIFY: Dispatch snackbar on success
├── features/bullets/
│   └── BulletLibrary.tsx         # MODIFY: Dispatch snackbar on create
├── features/jobs/
│   └── JobsPage.tsx             # MODIFY: Convert to Redux snackbar
└── features/resumes/
    └── ResumeBuilder.tsx         # MODIFY: Dispatch snackbar on save
```

### Pattern 1: Global Snackbar with Redux
**What:** A single Snackbar component mounted at app root that reads snackbar state from Redux store
**When to use:** When multiple components need to trigger notifications from different locations

```typescript
// Source: Adapted from JobsPage.tsx (existing pattern)
import { Snackbar, Alert } from '@mui/material';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { hideSnackbar } from '../uiSlice';

export default function SnackbarProvider() {
  const dispatch = useAppDispatch();
  const { open, message, severity } = useAppSelector((state) => state.ui.snackbar);

  const handleClose = (_event?: Event | React.SyntheticEvent, reason?: string) => {
    if (reason === 'clickaway') return;
    dispatch(hideSnackbar());
  };

  return (
    <Snackbar
      open={open}
      autoHideDuration={4000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert onClose={handleClose} severity={severity} variant="filled">
        {message}
      </Alert>
    </Snackbar>
  );
}
```

### Pattern 2: Dispatching Success Snackbar
**What:** Call `dispatch(showSnackbar({ message: '...', severity: 'success' }))` after successful async operations
**When to use:** After successful login, registration, create, update operations

```typescript
// Example: Login success
import { useAppDispatch } from '../../app/hooks';
import { showSnackbar } from '../../features/ui/uiSlice';

const dispatch = useAppDispatch();

// After successful login
await login({ email, password }).unwrap();
dispatch(showSnackbar({ message: 'Login successful!', severity: 'success' }));
navigate('/dashboard');
```

### Anti-Patterns to Avoid
- **Multiple Snackbar components:** Only one Snackbar at app root - multiple causes stacking issues
- **Local snackbar state:** Use Redux uiSlice instead of local state - enables cross-component notifications
- **Missing severity:** Always specify severity - controls icon and color

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Toast notifications | Custom toast with setTimeout | MUI Snackbar | Accessibility, animations, mobile support built-in |
| Auto-dismiss | Custom timer logic | MUI `autoHideDuration` | Handles edge cases, pause on hover |
| Notification state | Prop drilling | Redux uiSlice | Already implemented, consistent with project |

**Key insight:** MUI Snackbar already handles all the complexity - custom implementations miss accessibility features and edge cases.

## Common Pitfalls

### Pitfall 1: Snackbar Not Appearing
**What goes wrong:** Snackbar component not rendered in app
**Why it happens:** Forgot to mount SnackbarProvider in App.tsx
**How to avoid:** Add `<SnackbarProvider />` as last child of Routes
**Warning signs:** dispatch(showSnackbar()) has no effect

### Pitfall 2: Duplicate Snackbars
**What goes wrong:** Multiple snackbars appear or stack
**Why it happens:** Multiple Snackbar components mounted or stale state
**How to avoid:** Single Snackbar at root, ensure hideSnackbar resets state properly
**Warning signs:** Multiple notifications appear on single action

### Pitfall 3: Snackbar Doesn't Auto-Close
**What goes wrong:** Snackbar stays open indefinitely
**Why it happens:** Missing `autoHideDuration` prop or onClose not dispatching hideSnackbar
**How to avoid:** Set `autoHideDuration={4000}` per requirements
**Warning signs:** User has to manually dismiss notifications

## Code Examples

### JobsPage Current Pattern (Reference)
```typescript
// From JobsPage.tsx - local state snackbar (to be converted)
const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
  open: false,
  message: '',
  severity: 'success',
});

// Success dispatch
setSnackbar({ open: true, message: 'Job created successfully', severity: 'success' });

// Snackbar JSX
<Snackbar
  open={snackbar.open}
  autoHideDuration={4000}
  onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
  anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
>
  <Alert severity={snackbar.severity} variant="filled">
    {snackbar.message}
  </Alert>
</Snackbar>
```

### Redux uiSlice Actions (Already Exist)
```typescript
// From uiSlice.ts
showSnackbar: (state, action: PayloadAction<{ message: string; severity?: SnackbarSeverity }>) => {
  state.snackbar = {
    open: true,
    message: action.payload.message,
    severity: action.payload.severity || 'info',
  };
},
hideSnackbar: (state) => {
  state.snackbar.open = false;
},
```

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| SNACK-01 | User sees success snackbar after successful login | Redux uiSlice has showSnackbar action; LoginForm.tsx has onSubmit handler after login.success |
| SNACK-02 | User sees success snackbar after successful registration | Same approach as login |
| SNACK-03 | User sees success snackbar after bullet creation | BulletForm receives onSubmit prop; parent component handles success |
| SNACK-04 | User sees success snackbar after job creation | JobsPage already has pattern; convert to Redux |
| SNACK-05 | User sees success snackbar after resume save | ResumeBuilder has handleSave with onSaved callback |
| SNACK-06 | Snackbar auto-dismisses after 4 seconds | MUI Snackbar autoHideDuration prop set to 4000 |

## Open Questions

1. **Should error snackbars also be global?**
   - What we know: JobsPage uses local state for both success and error
   - What's unclear: Whether errors should also use Redux
   - Recommendation: Yes - extend global snackbar to handle both success and error for consistency

2. **Should BulletLibrary handle bullet creation success?**
   - What we know: BulletForm is a reusable dialog component; parent handles onSubmit
   - What's unclear: Whether to dispatch in BulletLibrary or AddBulletPage
   - Recommendation: Dispatch in the page/component that owns the form state (BulletLibrary for library, AddBulletPage if standalone)

3. **Do existing tests need updates?**
   - What we know: No existing tests for snackbar behavior
   - What's unclear: Whether to add tests as part of this phase
   - Recommendation: Add unit tests for snackbar dispatch in form components

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | `client/vitest.config.ts` |
| Quick run command | `npm test -- --run` |
| Full suite command | `npm test -- --run` |

### Phase Requirements Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SNACK-01 | Login shows success snackbar | integration | Manual verification | No |
| SNACK-02 | Registration shows success snackbar | integration | Manual verification | No |
| SNACK-03 | Bullet creation shows success snackbar | integration | Manual verification | No |
| SNACK-04 | Job creation shows success snackbar | integration | Already in JobsPage | Yes |
| SNACK-05 | Resume save shows success snackbar | integration | Manual verification | No |
| SNACK-06 | Auto-dismiss after 4 seconds | unit | Test autoHideDuration prop | No |

### Wave 0 Gaps
- No existing test files for snackbar functionality
- Recommendation: Add basic smoke tests after implementation

## Sources

### Primary (HIGH confidence)
- MUI Snackbar API - https://mui.com/material-ui/react-snackbar/
- Project codebase analysis:
  - `/client/src/features/ui/uiSlice.ts` - Redux snackbar state
  - `/client/src/pages/JobsPage.tsx` - Existing snackbar pattern
  - `/client/src/features/auth/components/LoginForm.tsx` - Login form
  - `/client/src/features/auth/components/RegisterForm.tsx` - Register form
  - `/client/src/features/bullets/components/BulletForm.tsx` - Bullet form
  - `/client/src/features/jobs/components/JobForm.tsx` - Job form
  - `/client/src/features/resumes/components/ResumeBuilder.tsx` - Resume save

### Secondary (MEDIUM confidence)
- N/A - Project-specific implementation with existing patterns

### Tertiary (LOW confidence)
- N/A

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - MUI and Redux already in use
- Architecture: HIGH - Existing Redux pattern to follow
- Pitfalls: HIGH - Based on existing codebase patterns

**Research date:** 2026-02-26
**Valid until:** 2026-03-26 (stable API)
