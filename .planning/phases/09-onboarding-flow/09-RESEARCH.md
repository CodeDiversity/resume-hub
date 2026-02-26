# Phase 9: Onboarding Flow - Research

**Researched:** 2026-02-25
**Domain:** React onboarding flow, MUI Stepper, user state management
**Confidence:** HIGH

## Summary

Phase 9 implements a 3-step onboarding flow for new users to guide them through creating their first bullet and job. The project uses React 19, MUI 7, React Router 7, and stores auth state in localStorage. Onboarding state will need to be tracked (either via localStorage or user profile) and integrated with the login flow to show the onboarding wizard after first successful login.

**Primary recommendation:** Use MUI Stepper component with localStorage for onboarding state persistence. Create a new `/onboarding` route and modify LoginForm to redirect to onboarding instead of dashboard for first-time users.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Project baseline |
| MUI (Material UI) | 7.3.8 | UI components, Stepper | Already in use |
| React Router DOM | 7.13.0 | Routing | Already in use |
| localStorage | Native | Onboarding state | Simple, no backend needed |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/material Stepper | 7.3.8 | Multi-step wizard | Core onboarding UI |
| @mui/material Step, StepLabel | 7.3.8 | Stepper children | Building steps |

**No additional installation required** - MUI Stepper is part of the existing @mui/material installation.

## Architecture Patterns

### Recommended Project Structure
```
client/src/
├── pages/
│   └── OnboardingPage.tsx      # New - 3-step onboarding wizard
├── components/
│   └── onboarding/
│       ├── OnboardingStepper.tsx  # Stepper container
│       ├── WelcomeStep.tsx         # Step 1: Welcome
│       ├── AddBulletStep.tsx      # Step 2: Create bullet
│       └── AddJobStep.tsx         # Step 3: Add job
├── hooks/
│   └── useOnboarding.ts        # New - onboarding state management
```

### Pattern 1: Onboarding State Management
**What:** Track whether user has completed onboarding
**When to use:** After successful login/registration
**Example:**
```typescript
// localStorage-based approach (simple, no backend)
const ONBOARDING_KEY = 'onboarding_completed';

export function hasCompletedOnboarding(): boolean {
  return localStorage.getItem(ONBOARDING_KEY) === 'true';
}

export function markOnboardingComplete(): void {
  localStorage.setItem(ONBOARDING_KEY, 'true');
}
```

### Pattern 2: Login to Onboarding Redirect
**What:** Check onboarding status after login and redirect accordingly
**When to use:** In LoginForm after successful authentication
**Example:**
```typescript
// In LoginForm.tsx handleSubmit
await login({ email, password });
if (!hasCompletedOnboarding()) {
  navigate('/onboarding');
} else {
  navigate('/dashboard');
}
```

### Pattern 3: MUI Stepper Implementation
**What:** 3-step horizontal stepper with optional skip
**When to use:** Onboarding wizard component
**Example:**
```typescript
import { Stepper, Step, StepLabel, Box, Button } from '@mui/material';

const steps = ['Welcome', 'Add Your First Bullet', 'Add Your First Job'];

function OnboardingStepper({ activeStep, onSkip, children }) {
  return (
    <Box sx={{ width: '100%' }}>
      <Stepper activeStep={activeStep} alternativeLabel>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      <Box sx={{ mt: 4 }}>{children}</Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Button onClick={onSkip}>Skip</Button>
      </Box>
    </Box>
  );
}
```

### Pattern 4: Integration with Existing Forms
**What:** Reuse BulletForm and JobForm dialogs within onboarding steps
**When to use:** Steps 2 and 3 of onboarding
**Implementation:**
- Step 2: Use BulletForm component (already exists at `/client/src/components/bullets/BulletForm.tsx`)
- Step 3: Use JobForm component (already exists at `/client/src/components/jobs/JobForm.tsx`)
- Both forms have validation from Phase 8

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Stepper UI | Custom wizard | MUI Stepper | Already installed, accessible, consistent |
| Form validation | Custom validation | Existing BulletForm/JobForm | Phase 8 completed this |
| Routing | Custom routing | React Router | Already in use |

## Common Pitfalls

### Pitfall 1: Onboarding State Persists Across Users
**What goes wrong:** On a shared computer, new users don't see onboarding because previous user completed it
**Why it happens:** Using localStorage without clearing on logout or distinguishing users
**How to avoid:** Include user ID in storage key: `onboarding_completed_${user.id}`
**Warning signs:** Multiple users on same machine see wrong onboarding state

### Pitfall 2: Circular Navigation
**What goes wrong:** User stuck in onboarding loop (onboarding -> dashboard -> login -> onboarding)
**Why it happens:** Not marking onboarding complete, or redirect logic conflicts
**How to avoid:** Mark complete immediately after step 3 completion, before navigating to dashboard

### Pitfall 3: Form Submission Navigates Away
**What goes wrong:** Form's onClose handler navigates away, losing onboarding context
**Why it happens:** Existing forms have `onClose()` that may trigger navigation
**How to avoid:** Pass custom onClose that handles onboarding step transition instead of full close

## Code Examples

### Existing BulletForm Integration
```typescript
// In AddBulletStep.tsx
import BulletForm from '../../components/bullets/BulletForm';
import { useCreateBullet } from '../../hooks/useBullets';

function AddBulletStep({ onComplete }) {
  const { create, loading } = useCreateBullet();
  const [open, setOpen] = useState(true);

  const handleSubmit = async (data) => {
    const bullet = await create(data);
    if (bullet) {
      onComplete(); // Move to next step
    }
  };

  return (
    <BulletForm
      open={open}
      onClose={() => onComplete()} // Treat close as completion for onboarding
      onSubmit={handleSubmit}
    />
  );
}
```

### Login Form Redirect Logic
```typescript
// Modified LoginForm.tsx handleSubmit
const handleSubmit = async (e) => {
  e.preventDefault();
  // ... validation ...

  try {
    await login({ email, password });
    // Check onboarding status after successful login
    const userId = localStorage.getItem('auth_user');
    const onboardingKey = `onboarding_completed_${JSON.parse(userId)?.id}`;
    const completed = localStorage.getItem(onboardingKey) === 'true';

    navigate(completed ? '/dashboard' : '/onboarding');
  } catch (err) {
    // error handling
  }
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No onboarding | 3-step wizard with Stepper | This phase | New users guided to create content |
| Dashboard immediately after login | Conditional redirect to onboarding | This phase | Better first-time user experience |

**N/A for this phase - no deprecated approaches being replaced.**

## Open Questions

1. **Should onboarding state be stored in localStorage or backend?**
   - What we know: localStorage is simpler, no backend changes needed
   - What's unclear: If user clears cache, onboarding resets. Is this acceptable?
   - Recommendation: Start with localStorage (user ID scoped), evaluate after user feedback

2. **Should onboarding show for returning users who never completed it?**
   - What we know: Current requirements say "first successful login"
   - What's unclear: What if user logged in before onboarding existed?
   - Recommendation: Default to show for users without onboarding flag set

3. **Can users re-trigger onboarding?**
   - What we know: Not in current requirements
   - What's unclear: Should there be a "restart tour" option?
   - Recommendation: Not in scope for v1.1 - add later if requested

## Sources

### Primary (HIGH confidence)
- Existing codebase patterns - confirmed via code review
- MUI Stepper documentation (part of @mui/material 7.x)
- React Router 7 documentation patterns

### Secondary (MEDIUM confidence)
- React onboarding best practices (general knowledge)

### Tertiary (LOW confidence)
- N/A

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all libraries already in use
- Architecture: HIGH - follows existing project patterns
- Pitfalls: MEDIUM - identified from general React onboarding patterns

**Research date:** 2026-02-25
**Valid until:** 30 days (stable tech stack)
