---
phase: 09-onboarding-flow
plan: 01
wave: 1
depends_on: []
type: implementation
autonomous: true
files_modified: 6
requirements:
  - ONBOARD-01
  - ONBOARD-02
  - ONBOARD-03
  - ONBOARD-04
  - ONBOARD-05
  - ONBOARD-06
must_haves:
  truths:
    - Onboarding is a 3-step wizard: Welcome -> Add First Bullet -> Add First Job
    - Onboarding state persists in localStorage user-scoped by user ID
    - Users can skip onboarding at any step
    - On completion, user is redirected to dashboard
  artifacts:
    - client/src/hooks/useOnboarding.ts (new hook)
    - client/src/components/onboarding/OnboardingStepper.tsx (new component)
    - client/src/components/onboarding/WelcomeStep.tsx (new component)
    - client/src/components/onboarding/AddBulletStep.tsx (new component)
    - client/src/components/onboarding/AddJobStep.tsx (new component)
    - client/src/pages/OnboardingPage.tsx (new page)
  key_links:
    - Existing BulletForm: client/src/components/bullets/BulletForm.tsx
    - Existing JobForm: client/src/components/jobs/JobForm.tsx
---

## Phase 9: Onboarding Flow

### Goals
New users see a 3-step onboarding wizard after their first login, guiding them through creating their first bullet point and job.

---

## Tasks

<task id="1" requirement="ONBOARD-01">
<name>Create onboarding state management hook</name>
<files>
  - client/src/hooks/useOnboarding.ts (new file)
</files>
<action>
## Create useOnboarding hook

Create a new hook to manage onboarding state using localStorage with user ID scoping.

1. Create directory: `client/src/hooks/`
2. Create file: `client/src/hooks/useOnboarding.ts`
3. Export functions:
   - `getOnboardingCompleted(userId: string): boolean` - Returns true if onboarding is complete
   - `setOnboardingCompleted(userId: string): void` - Marks onboarding as complete
   - `clearOnboardingState(userId: string): void` - Clears onboarding state

Storage key format: `onboarding_completed_${userId}` to prevent multi-user issues on shared devices.
</action>
<verify>
- localStorage contains key `onboarding_completed_${userId}` after completion
- getOnboardingCompleted returns boolean based on stored value
- Functions work with different user IDs independently
</verify>
<done>
- useOnboarding hook created with getOnboardingCompleted, setOnboardingCompleted, clearOnboardingState
- State persists in localStorage with user-scoped keys
</done>
</task>

<task id="2" requirement="ONBOARD-02">
<name>Create OnboardingStepper component</name>
<files>
  - client/src/components/onboarding/OnboardingStepper.tsx (new file)
</files>
<action>
## Create OnboardingStepper component

Create a reusable stepper wrapper using MUI Stepper component.

1. Create directory: `client/src/components/onboarding/`
2. Create file: `client/src/components/onboarding/OnboardingStepper.tsx`

Requirements:
- Use MUI Stepper with horizontal orientation
- 3 steps: "Welcome", "Add Your First Bullet", "Add Your First Job"
- Display current step indicator (1 of 3, 2 of 3, 3 of 3)
- Skip button in top-right corner that calls onSkip prop
- Render children (the current step content)
- Props: activeStep (number), onSkip (function), children (ReactNode)
</action>
<verify>
- Stepper displays 3 steps with correct labels
- Current step indicator shows correct number
- Skip button visible and calls onSkip when clicked
- Children render inside the stepper
</verify>
<done>
- OnboardingStepper component created with MUI Stepper
- Shows 3 steps: Welcome, Add Your First Bullet, Add Your First Job
- Skip button present and functional
</done>
</task>

<task id="3" requirement="ONBOARD-03">
<name>Create WelcomeStep component</name>
<files>
  - client/src/components/onboarding/WelcomeStep.tsx (new file)
</files>
<action>
## Create WelcomeStep component

Create the first onboarding step with welcome message.

1. Create file: `client/src/components/onboarding/WelcomeStep.tsx`

Requirements:
- Welcome heading: "Welcome to Resume Hub"
- Subtext explaining the onboarding process
- "Get Started" button to proceed to next step (calls onNext callback)
- Props: onNext (function), onSkip (function)
</action>
<verify>
- Welcome heading displays correctly
- "Get Started" button visible
- Clicking button calls onNext
- Skip link/button visible and calls onSkip
</verify>
<done>
- WelcomeStep shows "Welcome to Resume Hub" heading
- Get Started button triggers onNext callback
</done>
</task>

<task id="4" requirement="ONBOARD-04">
<name>Create AddBulletStep component</name>
<files>
  - client/src/components/onboarding/AddBulletStep.tsx (new file)
  - Reuses: client/src/components/bullets/BulletForm.tsx
</files>
<action>
## Create AddBulletStep component

Create the second onboarding step that embeds BulletForm.

1. Create file: `client/src/components/onboarding/AddBulletStep.tsx`

Requirements:
- Heading: "Create Your First Bullet"
- Subtext explaining what bullets are
- Inline BulletForm component (reuse existing BulletForm.tsx)
- Pass custom onClose handler: when BulletForm calls onClose, treat as completion (call onNext)
- Pass custom onSubmit handler: after successful submission, call onNext
- Props: onNext (function), onSkip (function)

Integration with existing BulletForm:
```typescript
<BulletForm
  open={true}
  onClose={() => onNext()}  // Treat close as completion
  onSubmit={async (data) => {
    await createBullet(data);
    onNext();  // Move to next step after successful creation
  }}
/>
```
</action>
<verify>
- Heading "Create Your First Bullet" displays
- BulletForm renders inline
- After bullet creation, proceeds to next step
- Skip option available
</verify>
<done>
- AddBulletStep shows BulletForm inline
- Form submission triggers onNext progression
</done>
</task>

<task id="5" requirement="ONBOARD-05">
<name>Create AddJobStep component</name>
<files>
  - client/src/components/onboarding/AddJobStep.tsx (new file)
  - Reuses: client/src/components/jobs/JobForm.tsx
</files>
<action>
## Create AddJobStep component

Create the third onboarding step that embeds JobForm.

1. Create file: `client/src/components/onboarding/AddJobStep.tsx`

Requirements:
- Heading: "Add Your First Job"
- Subtext explaining job tracking
- Inline JobForm component (reuse existing JobForm.tsx)
- Handle form submission to complete onboarding
- Call onComplete callback after successful submission
- Props: onComplete (function), onSkip (function)
</action>
<verify>
- Heading "Add Your First Job" displays
- JobForm renders inline
- After job creation, calls onComplete
- Skip option available
</verify>
<done>
- AddJobStep shows JobForm inline
- Form submission triggers onComplete callback
</done>
</task>

<task id="6" requirement="ONBOARD-06">
<name>Create OnboardingPage container</name>
<files>
  - client/src/pages/OnboardingPage.tsx (new file)
  - Imports: OnboardingStepper, WelcomeStep, AddBulletStep, AddJobStep, useOnboarding
</files>
<action>
## Create OnboardingPage container

Create the main page component that orchestrates all steps.

1. Create directory: `client/src/pages/`
2. Create file: `client/src/pages/OnboardingPage.tsx`

Requirements:
- Manage active step state (0, 1, 2)
- Render OnboardingStepper wrapper
- Route to appropriate step component based on activeStep
- On skip: mark onboarding complete via useOnboarding and navigate to /dashboard
- On complete (after step 3): mark onboarding complete via useOnboarding and navigate to Use react-router-dom's /dashboard
- useNavigate for navigation
</action>
<verify>
- Page displays correct step based on activeStep state
- OnboardingStepper shows correct progress
- WelcomeStep renders at step 0
- AddBulletStep renders at step 1
- AddJobStep renders at step 2
- Skip navigates to /dashboard and marks complete
- Complete navigates to /dashboard and marks complete
</verify>
<done>
- OnboardingPage orchestrates all 3 steps
- Navigation to /dashboard works on skip and completion
- Onboarding state persisted via useOnboarding hook
</done>
</task>

---

## Verification Criteria

### Functional Tests
- [ ] useOnboarding hook functions correctly with user-scoped localStorage
- [ ] OnboardingStepper displays 3 steps with correct labels
- [ ] WelcomeStep shows welcome message and Get Started button
- [ ] AddBulletStep renders BulletForm inline
- [ ] AddJobStep renders JobForm inline
- [ ] OnboardingPage manages step state correctly
- [ ] Skip on any step navigates to dashboard
- [ ] Completion after step 3 navigates to dashboard

### Integration
- [ ] Onboarding state persists in localStorage after completion
- [ ] Returning users who completed onboarding do not see onboarding
