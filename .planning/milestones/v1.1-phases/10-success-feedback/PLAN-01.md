---
phase: "10"
plan: "01"
type: "auto"
autonomous: true
depends_on: []
wave: 1
files_modified:
  - client/src/features/ui/components/SnackbarProvider.tsx (CREATE)
  - client/src/App.tsx (MODIFY)
requirements:
  - SNACK-01
  - SNACK-02
  - SNACK-03
  - SNACK-04
  - SNACK-05
  - SNACK-06
must_haves:
  truths:
    - "User receives visual feedback after form submissions"
    - "Snackbar notifications are managed globally via Redux"
  artifacts:
    - "SnackbarProvider component wrapping the application"
    - "Global snackbar state managed in uiSlice"
  key_links: []
---

# Phase 10: Success Feedback - Plan 01 (Foundation)

## Overview

Implement global snackbar notification infrastructure: create SnackbarProvider component and mount it in App.tsx. This establishes the foundation for all form success feedback.

## Requirements

- SNACK-01: User sees success snackbar after successful login
- SNACK-02: User sees success snackbar after successful registration
- SNACK-03: User sees success snackbar after bullet creation
- SNACK-04: User sees success snackbar after job creation
- SNACK-05: User sees success snackbar after resume save
- SNACK-06: Snackbar auto-dismisses after 4 seconds

## Tasks

<task>
<files>client/src/features/ui/components/SnackbarProvider.tsx</files>
<action>
Create a global Snackbar component that reads snackbar state from Redux store and displays MUI Snackbar with Alert.

Implementation:
- Import Snackbar and Alert from @mui/material
- Import useAppSelector and useAppDispatch from app/hooks
- Import hideSnackbar from features/ui/uiSlice
- Create component that reads `state.ui.snackbar` (open, message, severity)
- Handle close with autoHideDuration={4000}
- Use anchorOrigin: { vertical: 'bottom', horizontal: 'center' }
</action>
<verify>
- SnackbarProvider.tsx exists at client/src/features/ui/components/SnackbarProvider.tsx
- Component imports from correct paths (app/hooks, features/ui/uiSlice)
- Uses autoHideDuration={4000}
- Uses anchorOrigin: { vertical: 'bottom', horizontal: 'center' }
</verify>
<done>
- SnackbarProvider component created with Redux integration
</done>
</task>

<task>
<files>client/src/App.tsx</files>
<action>
Add SnackbarProvider as the last element inside the ErrorBoundary, after Routes.

Implementation:
- Import SnackbarProvider from features/ui/components/SnackbarProvider
- Add `<SnackbarProvider />` as final child of ErrorBoundary
</action>
<verify>
- SnackbarProvider imported and mounted in App.tsx
- Mounted inside ErrorBoundary after Routes
</verify>
<done>
- SnackbarProvider globally mounted in application
</done>
</task>

## Must-Haves (Goal-Backward Verification)

1. SnackbarProvider component reads state.ui.snackbar from Redux
2. Snackbar auto-dismisses after 4 seconds (SNACK-06)
3. Snackbar appears at bottom center of screen
4. Snackbar displays with severity color (success = green)

## Verification Criteria

- [ ] SnackbarProvider created at client/src/features/ui/components/SnackbarProvider.tsx
- [ ] SnackbarProvider mounted in App.tsx
- [ ] Snackbar uses autoHideDuration={4000}
- [ ] Snackbar uses anchorOrigin: { vertical: 'bottom', horizontal: 'center' }

---

# Phase 10: Success Feedback - Plan 02 (Form Integrations)

## Overview

Integrate success snackbar notifications into all form components. Each form will dispatch a success snackbar action after successful submission.

## Requirements

- SNACK-01: User sees success snackbar after successful login
- SNACK-02: User sees success snackbar after successful registration
- SNACK-03: User sees success snackbar after bullet creation
- SNACK-04: User sees success snackbar after job creation
- SNACK-05: User sees success snackbar after resume save
- SNACK-06: Snackbar auto-dismisses after 4 seconds

## Tasks

<task>
<files>client/src/features/auth/components/LoginForm.tsx</files>
<action>
Dispatch success snackbar after successful login.

Implementation:
- Import useAppDispatch from app/hooks
- Import showSnackbar from features/ui/uiSlice
- After successful `await login(...).unwrap()`, dispatch:
  ```typescript
  dispatch(showSnackbar({ message: 'Login successful!', severity: 'success' }));
  ```
</action>
<verify>
- LoginForm imports useAppDispatch from app/hooks
- LoginForm imports showSnackbar from features/ui/uiSlice
- Success snackbar dispatched after successful login
- Uses message: 'Login successful!' and severity: 'success'
</verify>
<done>
- Login form shows success snackbar on login (SNACK-01)
</done>
</task>

<task>
<files>client/src/features/auth/components/RegisterForm.tsx</files>
<action>
Dispatch success snackbar after successful registration.

Implementation:
- Import useAppDispatch from app/hooks
- Import showSnackbar from features/ui/uiSlice
- After successful `await register(...).unwrap()`, dispatch:
  ```typescript
  dispatch(showSnackbar({ message: 'Registration successful!', severity: 'success' }));
  ```
</action>
<verify>
- RegisterForm imports useAppDispatch from app/hooks
- RegisterForm imports showSnackbar from features/ui/uiSlice
- Success snackbar dispatched after successful registration
- Uses message: 'Registration successful!' and severity: 'success'
</verify>
<done>
- Register form shows success snackbar on registration (SNACK-02)
</done>
</task>

<task>
<files>client/src/features/bullets/components/BulletLibrary.tsx</files>
<action>
Dispatch success snackbar after bullet creation (not update).

Implementation:
- Import useAppDispatch from app/hooks
- Import showSnackbar from features/ui/uiSlice
- In handleSubmit, after successful create (not edit), dispatch:
  ```typescript
  dispatch(showSnackbar({ message: 'Bullet created successfully!', severity: 'success' }));
  ```
</action>
<verify>
- BulletLibrary imports useAppDispatch from app/hooks
- BulletLibrary imports showSnackbar from features/ui/uiSlice
- Success snackbar dispatched only on bullet creation (not edit)
- Uses message: 'Bullet created successfully!' and severity: 'success'
</verify>
<done>
- Bullet library shows success snackbar on bullet creation (SNACK-03)
</done>
</task>

<task>
<files>client/src/pages/JobsPage.tsx</files>
<action>
Convert existing local state snackbar to use Redux uiSlice.

Implementation:
- Remove local snackbar state
- Import useAppDispatch from app/hooks
- Import showSnackbar and hideSnackbar from features/ui/uiSlice
- Replace setSnackbar calls with dispatch(showSnackbar(...))
- Remove local Snackbar/Alert JSX (use global SnackbarProvider)
- Keep autoHideDuration={4000} behavior (handled by SnackbarProvider)
</action>
<verify>
- JobsPage imports useAppDispatch from app/hooks
- JobsPage imports showSnackbar from features/ui/uiSlice
- Local snackbar state removed
- Local Snackbar/Alert JSX removed
- Uses dispatch(showSnackbar(...)) for success notifications
- Success snackbar shown after job creation (SNACK-04)
</verify>
<done>
- JobsPage converted to use Redux snackbar (SNACK-04)
</done>
</task>

<task>
<files>client/src/features/resumes/components/ResumeBuilder.tsx</files>
<action>
Dispatch success snackbar after resume save.

Implementation:
- Import useAppDispatch from app/hooks
- Import showSnackbar from features/ui/uiSlice
- In handleSave, after successful save, dispatch:
  ```typescript
  dispatch(showSnackbar({ message: 'Resume saved successfully!', severity: 'success' }));
  ```
</action>
<verify>
- ResumeBuilder imports useAppDispatch from app/hooks
- ResumeBuilder imports showSnackbar from features/ui/uiSlice
- Success snackbar dispatched after successful save
- Uses message: 'Resume saved successfully!' and severity: 'success'
</verify>
<done>
- Resume builder shows success snackbar on save (SNACK-05)
</done>
</task>

## Must-Haves (Goal-Backward Verification)

1. User sees success snackbar after successful login (SNACK-01)
2. User sees success snackbar after successful registration (SNACK-02)
3. User sees success snackbar after bullet creation (SNACK-03)
4. User sees success snackbar after job creation (SNACK-04)
5. User sees success snackbar after resume save (SNACK-05)
6. All success snackbars auto-dismiss after 4 seconds (SNACK-06)
7. Snackbar displays checkmark icon with green color (MUI Alert severity="success")
8. Snackbar appears at bottom center of screen

## Verification Criteria

- [ ] LoginForm dispatches success snackbar on successful login
- [ ] RegisterForm dispatches success snackbar on successful registration
- [ ] BulletLibrary dispatches success snackbar on bullet creation
- [ ] JobsPage uses Redux snackbar instead of local state
- [ ] ResumeBuilder dispatches success snackbar on resume save
- [ ] All snackbars use severity="success" with green color
- [ ] All snackbars auto-dismiss after 4 seconds (autoHideDuration={4000})
