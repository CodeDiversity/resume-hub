---
phase: 09-onboarding-flow
plan: 02
wave: 1
depends_on:
  - 09-01-ONBOARDING-COMPONENTS
type: implementation
autonomous: true
files_modified: 3
requirements:
  - ONBOARD-07
  - ONBOARD-08
  - ONBOARD-09
must_haves:
  truths:
    - After login, check onboarding status and redirect to /onboarding if not completed
    - After registration, new users always go to /onboarding
    - Returning users who completed onboarding go directly to /dashboard
  artifacts:
    - client/src/App.tsx (modified - add onboarding route)
    - client/src/components/auth/LoginForm.tsx (modified - add onboarding redirect)
    - client/src/components/auth/RegisterForm.tsx (modified - add onboarding redirect)
  key_links:
    - OnboardingPage: client/src/pages/OnboardingPage.tsx
    - useOnboarding hook: client/src/hooks/useOnboarding.ts
---

## Phase 9: Onboarding Flow - Integration

### Goals
Connect onboarding flow to authentication - redirect new users to onboarding after login/registration.

---

## Tasks

<task id="1" requirement="ONBOARD-07">
<name>Add onboarding route to App.tsx</name>
<files>
  - client/src/App.tsx
</files>
<action>
## Add onboarding route to App.tsx

Add route for onboarding page in the application router.

1. Read current App.tsx to understand route structure
2. Add import for OnboardingPage
3. Add new Route:
```typescript
<Route
  path="/onboarding"
  element={
    <ProtectedRoute>
      <OnboardingPage />
    </ProtectedRoute>
  }
/>
```

Place the route after dashboard route and before catch-all route.
</action>
<verify>
- Route /onboarding is registered in React Router
- Route is protected (requires authentication)
- OnboardingPage component loads at /onboarding path
</verify>
<done>
- /onboarding route added to App.tsx
- Route is protected by ProtectedRoute
</done>
</task>

<task id="2" requirement="ONBOARD-08">
<name>Modify LoginForm to redirect to onboarding</name>
<files>
  - client/src/components/auth/LoginForm.tsx
  - Uses: client/src/hooks/useOnboarding.ts
</files>
<action>
## Modify LoginForm to redirect to onboarding

Update the login form to check onboarding status after successful login and redirect accordingly.

1. Read LoginForm.tsx to find the login success handling (around line 57-58)
2. Add import for useOnboarding hook
3. Modify login success handler to:
   - Get current user from localStorage
   - Check if onboarding is completed for this user using useOnboarding hook
   - If not completed, navigate to /onboarding
   - Otherwise, navigate to /dashboard

After successful login (after await login() call), add:
```typescript
const storedUser = localStorage.getItem('auth_user');
if (storedUser) {
  const user = JSON.parse(storedUser);
  const completed = getOnboardingCompleted(user.id);
  navigate(completed ? '/dashboard' : '/onboarding');
} else {
  navigate('/dashboard');
}
```
</action>
<verify>
- New user after login redirected to /onboarding
- Returning user (completed onboarding) redirected to /dashboard
- Redirect happens after successful login, before dashboard loads
</verify>
<done>
- LoginForm checks onboarding status after login
- Redirects to /onboarding for new users
- Redirects to /dashboard for returning users
</done>
</task>

<task id="3" requirement="ONBOARD-09">
<name>Modify RegisterForm to redirect to onboarding</name>
<files>
  - client/src/components/auth/RegisterForm.tsx
</files>
<action>
## Modify RegisterForm to redirect to onboarding

Apply the same onboarding redirect logic after successful registration.

1. Read RegisterForm.tsx to find the registration success handling
2. Add import for useOnboarding hook
3. Modify registration success handler:
   - New users who register should always go to /onboarding (they haven't completed it)
   - After successful registration, navigate to /onboarding

Note: New users who register should always see onboarding since they haven't completed it yet. The getOnboardingCompleted will return false for new users.
</action>
<verify>
- New user after registration redirected to /onboarding
- Redirect happens after successful registration
</verify>
<done>
- RegisterForm redirects to /onboarding after registration
- New registered users see onboarding flow
</done>
</task>

---

## Verification Criteria

### Functional Tests
- [ ] /onboarding route accessible after login when onboarding not completed
- [ ] /onboarding route accessible after registration
- [ ] /dashboard route accessible after login when onboarding completed
- [ ] Login redirects new user to /onboarding
- [ ] Login redirects returning user to /dashboard
- [ ] Registration redirects to /onboarding

### Integration
- [ ] OnboardingPage loads correctly when navigating to /onboarding
- [ ] Onboarding completes and marks state as complete
- [ ] After completing onboarding, subsequent logins go to /dashboard
