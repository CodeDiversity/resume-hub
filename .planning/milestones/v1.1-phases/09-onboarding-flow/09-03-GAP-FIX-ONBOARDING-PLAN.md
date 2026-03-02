---
name: 09-03-GAP-FIX-ONBOARDING
description: Fix critical bugs in OnboardingPage.tsx that prevent onboarding flow from working
wave: 1
depends_on: []
files_modified:
  - client/src/pages/OnboardingPage.tsx
autonomous: true
---

## Goal
Fix 2 critical bugs in OnboardingPage.tsx that prevent the entire onboarding flow from working.

## Bug Analysis

### Bug 1: Non-existent hook import (Line 8, 13)
- **Current**: `import { useOnboarding } from '../hooks/useOnboarding';`
- **Problem**: `useOnboarding.ts` only exports plain functions, NOT a React hook
- **Exports**: `getOnboardingCompleted`, `setOnboardingCompleted`, `clearOnboardingState`
- **Fix**: Import `setOnboardingCompleted` directly as a function

### Bug 2: Wrong localStorage key (Line 17)
- **Current**: `localStorage.getItem('user')`
- **Problem**: Auth service uses `'auth_user'` as the key (see auth.ts line 4)
- **Fix**: Change to `localStorage.getItem('auth_user')`

## Tasks

### Task 1: Fix useOnboarding import and usage
- **File**: `client/src/pages/OnboardingPage.tsx`
- **Action**: Change line 8 from `import { useOnboarding } from '../hooks/useOnboarding';` to `import { setOnboardingCompleted } from '../hooks/useOnboarding';`
- **Action**: Remove line 13 (`const { setOnboardingCompleted } = useOnboarding();`) - use the imported function directly

### Task 2: Fix localStorage key
- **File**: `client/src/pages/OnboardingPage.tsx`
- **Action**: Change line 17 from `localStorage.getItem('user')` to `localStorage.getItem('auth_user')`

## Verification Criteria

1. **Import Check**: OnboardingPage.tsx imports `setOnboardingCompleted` directly from `../hooks/useOnboarding`
2. **Hook Usage Removed**: No call to `useOnboarding()` in the component
3. **localStorage Key Correct**: Uses `'auth_user'` to match auth service
4. **Build Passes**: Run `npm run build` or TypeScript check to ensure no import/type errors

## must_haves (Goal-Backward Verification)

- [ ] OnboardingPage.tsx can import and call `setOnboardingCompleted(userId)` without errors
- [ ] OnboardingPage.tsx can retrieve user ID from `localStorage.getItem('auth_user')`
- [ ] After skipping or completing onboarding, user is redirected to `/dashboard`
- [ ] No TypeScript or build errors after fixes
