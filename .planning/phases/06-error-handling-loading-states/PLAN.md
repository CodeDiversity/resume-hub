---
phase: 06-error-handling-loading-states
plan: Error Handling & Loading States
type: implementation
autonomous: true
depends_on: []
wave: 1
files_modified:
  - client/src/App.tsx
  - client/src/components/common/ErrorBoundary.tsx
  - client/src/components/common/ErrorFallback.tsx
  - client/src/components/bullets/BulletLibrary.tsx
  - client/src/components/jobs/JobList.tsx
  - client/src/pages/ApplicationsPage.tsx
  - client/src/components/resume/ResumeBuilder.tsx
requirements:
  - ERR-01
  - ERR-02
  - ERR-03
  - LOAD-01
  - LOAD-02
  - LOAD-03
  - LOAD-04
must_haves:
  - Error Boundary Component Exists
  - Error Fallback UI Works
  - App Wrapped with ErrorBoundary
  - Bullet Library Has Skeletons
  - Job List Has Skeletons
  - Applications Page Has Skeletons
  - Resume Builder Has Skeletons
---

# Phase 6 Plan: Error Handling & Loading States

## Overview

This phase implements error boundaries and skeleton loaders to improve user experience. The project uses React 19.2.0 with MUI 7.3.8, which provides built-in Skeleton components with shimmer animation.

## Requirements Covered

| ID | Requirement | Status |
|----|-------------|--------|
| ERR-01 | User sees error boundary UI when component crashes (not white screen) | Pending |
| ERR-02 | User can retry from error boundary | Pending |
| ERR-03 | Error boundary logs error details for debugging | Pending |
| LOAD-01 | User sees skeleton loaders on Bullet Library page | Pending |
| LOAD-02 | User sees skeleton loaders on Jobs list page | Pending |
| LOAD-03 | User sees skeleton loaders on Applications page | Pending |
| LOAD-04 | User sees skeleton loaders on Resume Builder | Pending |

## Must-Haves (Goal-Backward Verification)

1. **Error Boundary Component Exists**: A reusable `ErrorBoundary` class component is created in `client/src/components/common/`
2. **Error Fallback UI Works**: Full-page overlay with user-friendly message, "Try Again" button, and retry limit handling
3. **App Wrapped with ErrorBoundary**: The main App component is wrapped with ErrorBoundary for global error catching
4. **Bullet Library Has Skeletons**: The loading state in BulletLibrary.tsx uses MUI Skeleton with shimmer instead of CircularProgress
5. **Job List Has Skeletons**: The loading state in JobList.tsx uses MUI Skeleton with shimmer instead of CircularProgress
6. **Applications Page Has Skeletons**: The loading state in ApplicationsPage.tsx uses MUI Skeleton with shimmer instead of "Loading..." text
7. **Resume Builder Has Skeletons**: The loading state in ResumeBuilder.tsx uses MUI Skeleton with shimmer instead of CircularProgress

---

<task id="1" name="Create Error Boundary Components" requirement="ERR-01, ERR-02, ERR-03">
<files>
  - client/src/components/common/ErrorBoundary.tsx
  - client/src/components/common/ErrorFallback.tsx
  - client/src/App.tsx
</files>
<action>
## Create Error Boundary Components

### ErrorBoundary.tsx (Create)
- Must be a class component (React requirement for error boundaries)
- Implement `static getDerivedStateFromError()` to set `hasError: true`
- Implement `componentDidCatch()` to log errors to console.error with:
  - Timestamp (ISO format)
  - Error message
  - Stack trace
  - Component stack (from React ErrorInfo)
  - Current URL/route (user journey context)
- Provide `onRetry` callback for reset
- Accept `fallback` prop for custom fallback UI

### ErrorFallback.tsx (Create)
- Full-page overlay using fixed positioning (top: 0, left: 0, right: 0, bottom: 0)
- Center content using flexbox
- User-friendly message: "Something went wrong" + "We encountered an unexpected error. Please try again."
- No icons/illustrations (minimal design)
- "Try Again" button that calls `onRetry`
- Track retry count, show "Reload Page" and "Go to Dashboard" buttons after 3 attempts
- Use MUI Paper, Typography, Button components

### App.tsx Integration (Modify)
- Add `retryCount` state in App component
- Wrap all Routes with ErrorBoundary
- Use React key on ErrorBoundary to enable component remount on retry
</action>
<verify>
- ErrorBoundary class component exists and catches render errors
- ErrorFallback shows full-page overlay with user-friendly message
- "Try Again" button triggers component remount via key change
- After 3 retries, shows "Reload Page" and "Go to Dashboard" buttons
- Errors are logged to console.error with timestamp, message, stack, componentStack, and URL
- White screen never shown - always shows fallback UI on error
</verify>
<done>
- Error Boundary Component Exists
- Error Fallback UI Works
- App Wrapped with ErrorBoundary
</done>
</task>

---

<task id="2" name="Add Skeleton Loaders to Bullet Library" requirement="LOAD-01">
<files>
  - client/src/components/bullets/BulletLibrary.tsx
</files>
<action>
## Add Skeleton Loaders to Bullet Library

1. Replace CircularProgress with MUI Skeleton components
2. Use `animation="shimmer"` for the shimmer effect
3. Match skeleton layout to actual BulletCard layout:
   - Grid container with 3 columns (xs:12, sm:6, md:4)
   - Each skeleton: Paper with border, title text skeleton, content text skeletons, chip/tag skeletons
4. Use brand/primary color for skeleton background (MUI default uses grey, override with primary.light)
</action>
<verify>
- BulletLibrary shows skeleton loaders when loading=true
- Skeleton uses shimmer animation
- Skeleton layout matches BulletCard layout (title, content lines, tags)
- No "Loading..." text shown
- Skeleton uses primary/brand color
</verify>
<done>
- Bullet Library Has Skeletons
</done>
</task>

---

<task id="3" name="Add Skeleton Loaders to Job List" requirement="LOAD-02">
<files>
  - client/src/components/jobs/JobList.tsx
</files>
<action>
## Add Skeleton Loaders to Job List

1. Replace CircularProgress with MUI Skeleton components
2. Use `animation="shimmer"` for the shimmer effect
3. Match skeleton layout to actual JobCard layout:
   - Grid container with 3 columns (xs:12, sm:6, md:4)
   - Each skeleton: Paper with company title skeleton, job title skeleton, metadata line skeletons
4. Use brand/primary color for skeleton background
</action>
<verify>
- JobList shows skeleton loaders when loading=true
- Skeleton uses shimmer animation
- Skeleton layout matches JobCard layout (company, title, metadata)
- No "Loading..." text shown
</verify>
<done>
- Job List Has Skeletons
</done>
</task>

---

<task id="4" name="Add Skeleton Loaders to Applications Page" requirement="LOAD-03">
<files>
  - client/src/pages/ApplicationsPage.tsx
</files>
<action>
## Add Skeleton Loaders to Applications Page

1. Replace "Loading applications..." text with MUI Skeleton components
2. Use `animation="shimmer"` for the shimmer effect
3. Match skeleton layout to Kanban board structure:
   - Show 5 skeleton columns (matching STAGES: APPLIED, INTERVIEW, OFFER, REJECTED, GHOSTED)
   - Each column has 2-3 skeleton cards with job title, company, date
4. Use brand/primary color for skeleton background
</action>
<verify>
- ApplicationsPage shows skeleton loaders when isLoading=true
- Skeleton uses shimmer animation
- Skeleton layout matches Kanban board structure (5 columns with cards)
- No "Loading..." text shown
</verify>
<done>
- Applications Page Has Skeletons
</done>
</task>

---

<task id="5" name="Add Skeleton Loaders to Resume Builder" requirement="LOAD-04">
<files>
  - client/src/components/resume/ResumeBuilder.tsx
</files>
<action>
## Add Skeleton Loaders to Resume Builder

1. Replace CircularProgress with MUI Skeleton components (line 262-265)
2. Use `animation="shimmer"` for the shimmer effect
3. Match skeleton layout to BulletSelector component layout:
   - Left panel: List of bullet skeletons matching BulletSelector list items
   - Each skeleton: text line, content preview
4. Use brand/primary color for skeleton background
</action>
<verify>
- ResumeBuilder shows skeleton loaders when bulletsLoading=true
- Skeleton uses shimmer animation
- Skeleton layout matches BulletSelector layout
- No CircularProgress spinner shown
</verify>
<done>
- Resume Builder Has Skeletons
</done>
</task>

---

## Execution Order

### Wave 1 (Parallel Execution)
1. **Task 1**: Create ErrorBoundary and ErrorFallback components, integrate in App.tsx
2. **Task 2**: Add skeletons to BulletLibrary
3. **Task 3**: Add skeletons to JobList
4. **Task 4**: Add skeletons to ApplicationsPage
5. **Task 5**: Add skeletons to ResumeBuilder

All skeleton tasks can be done in parallel after Task 1 is complete (since they modify different files).

---

## Design Constraints (Locked from CONTEXT.md)

- Error boundary UI: Full-page overlay (not inline)
- Error message: User-friendly only (no technical details shown to user)
- No visual icon/illustration - minimal text + retry button
- Skeleton animation: Shimmer (gradient sweep left to right)
- Skeleton color: Brand color (primary palette)
- Skeleton layout: Layout match (rough shapes matching content structure)
- No "Loading..." text - just visual skeleton shapes
- Error logging: console.error with timestamp
- Retry button: "Try Again"
- Retry mechanism: Component remount via React key
- Retry limit: 3 attempts
- After max retries: "Reload Page" and navigation to dashboard
