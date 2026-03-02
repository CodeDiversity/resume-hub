---
phase: 09.1-redux-toolkit
plan: '01'
wave: 1
depends_on: []
autonomous: false
type: implementation
files_modified:
  - client/src/main.tsx
  - client/src/App.tsx
requirements: []
must_haves:
  truths:
    - Redux store configured with all slices (auth, jobs, bullets, resumes, applications, ui)
    - RTK Query API slices for all CRUD operations
    - Typed hooks (useAppSelector, useAppDispatch) exported from store
    - App wrapped with Redux Provider showing loading screen until ready
    - All old hooks replaced with Redux patterns in components
    - Optimistic updates implemented for mutations
    - State resets on logout
  artifacts:
    - client/src/app/store.ts (new file)
    - client/src/app/hooks.ts (new file)
    - client/src/features/auth/authSlice.ts (new file)
    - client/src/features/auth/authApi.ts (new file)
    - client/src/features/jobs/jobsSlice.ts (new file)
    - client/src/features/jobs/jobsApi.ts (new file)
    - client/src/features/bullets/bulletsSlice.ts (new file)
    - client/src/features/bullets/bulletsApi.ts (new file)
    - client/src/features/resumes/resumesSlice.ts (new file)
    - client/src/features/resumes/resumesApi.ts (new file)
    - client/src/features/applications/applicationsSlice.ts (new file)
    - client/src/features/applications/applicationsApi.ts (new file)
    - client/src/features/ui/uiSlice.ts (new file)
  key_links:
    - Existing: client/src/hooks/useAuth.ts
    - Existing: client/src/hooks/useJobs.ts
    - Existing: client/src/hooks/useBullets.ts
    - Existing: client/src/hooks/useResumes.ts
    - Existing: client/src/hooks/useApplications.ts
---

# Phase 09.1: Implement Redux Toolkit Migration

## Goal

Migrate all application state management from scattered `useState`-based custom hooks to Redux Toolkit with RTK Query. This addresses the antipatterns where each component instance has isolated state (useAuth, useJobs, useResumes, useBullets) instead of shared global state.

## Wave 1: Foundation & Infrastructure

<task id="1.1" requirement="RTK-01">
<name>Install Redux Toolkit dependencies</name>
<files>
  - client/package.json (modified)
</files>
<action>
## Install Redux Toolkit dependencies

Install @reduxjs/toolkit and react-redux packages. Verify installation in package.json.

Run: `npm install @reduxjs/toolkit react-redux`
</action>
<verify>
- @reduxjs/toolkit installed
- react-redux installed
- Versions visible in package.json
</verify>
<done>
- @reduxjs/toolkit package added to dependencies
- react-redux package added to dependencies
</done>
</task>

<task id="1.2" requirement="RTK-02">
<name>Create Redux store infrastructure</name>
<files>
  - client/src/app/store.ts (new file)
  - client/src/app/hooks.ts (new file)
</files>
<action>
## Create Redux store infrastructure

Create the core Redux store files: store.ts and hooks.ts with typed hooks.

1. Create directory: `client/src/app/`
2. Create `client/src/app/store.ts` with configureStore combining all slices
3. Create `client/src/app/hooks.ts` with typed useAppSelector and useAppDispatch
4. Export RootState and AppDispatch types
</action>
<verify>
- store.ts exists with configureStore
- hooks.ts exports useAppSelector and useAppDispatch
- Types properly exported
</verify>
<done>
- store.ts created with Redux store configuration
- hooks.ts created with typed Redux hooks
- RootState and AppDispatch types exported
</done>
</task>

<task id="1.3" requirement="RTK-03">
<name>Create auth slice and API</name>
<files>
  - client/src/features/auth/authSlice.ts (new file)
  - client/src/features/auth/authApi.ts (new file)
</files>
<action>
## Create auth slice and API

Create auth Redux slice and RTK Query API for authentication.

1. Create directory: `client/src/features/auth/`
2. Create `client/src/features/auth/authSlice.ts` with user, token, loading, error state
3. Create `client/src/features/auth/authApi.ts` with RTK Query endpoints for login, register, logout
4. Include prepareHeaders to add auth token to requests
5. Implement loginSuccess, loginFailure, logout actions
</action>
<verify>
- authSlice.ts handles user, token, loading, error
- authApi.ts has login, register, logout endpoints
- Token automatically added to API headers
</verify>
<done>
- authSlice created with user state management
- authApi created with RTK Query endpoints
</done>
</task>

<task id="1.4" requirement="RTK-04">
<name>Create jobs slice and API</name>
<files>
  - client/src/features/jobs/jobsSlice.ts (new file)
  - client/src/features/jobs/jobsApi.ts (new file)
</files>
<action>
## Create jobs slice and API

Create jobs Redux slice and RTK Query API for job management.

1. Create directory: `client/src/features/jobs/`
2. Create `client/src/features/jobs/jobsSlice.ts` with list, selected, filters, loading state
3. Create `client/src/features/jobs/jobsApi.ts` with RTK Query endpoints:
   - getJobs, getJob (queries)
   - createJob, updateJob, deleteJob (mutations)
4. Add tagTypes for cache invalidation
5. Implement optimistic updates for mutations
</action>
<verify>
- jobsApi.ts provides getJobs, getJob, createJob, updateJob, deleteJob hooks
- Cache tags properly configured
- Optimistic updates work for mutations
</verify>
<done>
- jobsSlice created with job state management
- jobsApi created with RTK Query endpoints and optimistic updates
</done>
</task>

<task id="1.5" requirement="RTK-05">
<name>Create bullets slice and API</name>
<files>
  - client/src/features/bullets/bulletsSlice.ts (new file)
  - client/src/features/bullets/bulletsApi.ts (new file)
</files>
<action>
## Create bullets slice and API

Create bullets Redux slice and RTK Query API for bullet management.

1. Create directory: `client/src/features/bullets/`
2. Create `client/src/features/bullets/bulletsSlice.ts` with items, selected, loading state
3. Create `client/src/features/bullets/bulletsApi.ts` with RTK Query endpoints:
   - getBullets, getBullet, getTemplates (queries)
   - createBullet, updateBullet, deleteBullet, createFromTemplate (mutations)
4. Add tagTypes for cache invalidation
</action>
<verify>
- bulletsApi.ts provides all CRUD endpoints
- Cache invalidation works after mutations
</verify>
<done>
- bulletsSlice created with bullet state management
- bulletsApi created with RTK Query endpoints
</done>
</task>

<task id="1.6" requirement="RTK-06">
<name>Create resumes slice and API</name>
<files>
  - client/src/features/resumes/resumesSlice.ts (new file)
  - client/src/features/resumes/resumesApi.ts (new file)
</files>
<action>
## Create resumes slice and API

Create resumes Redux slice and RTK Query API for resume management.

1. Create directory: `client/src/features/resumes/`
2. Create `client/src/features/resumes/resumesSlice.ts` with items, selected, loading state
3. Create `client/src/features/resumes/resumesApi.ts` with RTK Query endpoints:
   - getResumes, getResume (queries)
   - createResume, updateResume, deleteResume (mutations)
4. Add tagTypes for cache invalidation
</action>
<verify>
- resumesApi.ts provides all CRUD endpoints
- Cache invalidation works after mutations
</verify>
<done>
- resumesSlice created with resume state management
- resumesApi created with RTK Query endpoints
</done>
</task>

<task id="1.7" requirement="RTK-07">
<name>Create applications slice and API</name>
<files>
  - client/src/features/applications/applicationsSlice.ts (new file)
  - client/src/features/applications/applicationsApi.ts (new file)
</files>
<action>
## Create applications slice and API

Create applications Redux slice and RTK Query API (migrating from React Query).

1. Create directory: `client/src/features/applications/`
2. Create `client/src/features/applications/applicationsSlice.ts` with items, selected, filters, loading state
3. Create `client/src/features/applications/applicationsApi.ts` with RTK Query endpoints:
   - getApplications, getApplication (queries)
   - createApplication, updateApplication, deleteApplication, updateStage (mutations)
4. Add tagTypes for cache invalidation
</action>
<verify>
- applicationsApi.ts provides all CRUD endpoints
- Migrated from React Query to RTK Query
</verify>
<done>
- applicationsSlice created with application state management
- applicationsApi created with RTK Query endpoints
</done>
</task>

<task id="1.8" requirement="RTK-08">
<name>Create UI slice</name>
<files>
  - client/src/features/ui/uiSlice.ts (new file)
</files>
<action>
## Create UI slice

Create UI slice for non-persisted UI state.

1. Create directory: `client/src/features/ui/`
2. Create `client/src/features/ui/uiSlice.ts` with:
   - isSidebarOpen
   - activeModal
   - globalLoading
   - snackbar (message, severity)
3. Add reducers for toggleSidebar, openModal, closeModal, setGlobalLoading, showSnackbar
</action>
<verify>
- uiSlice.ts exists with UI state management
- Snackbar state managed in Redux
</verify>
<done>
- uiSlice created with UI state management
- Snackbar and other UI state managed in Redux
</done>
</task>

## Wave 2: Integration & Migration

<task id="2.1" requirement="RTK-09">
<name>Update main.tsx with Redux Provider</name>
<files>
  - client/src/main.tsx (modified)
</files>
<action>
## Update main.tsx with Redux Provider

Wrap application with Redux Provider and add loading barrier.

1. Import Provider from react-redux
2. Import store from app/store
3. Wrap App with Provider
4. Add loading fallback while Redux initializes
</action>
<verify>
- main.tsx wraps App with Provider
- Loading screen shows until store ready
</verify>
<done>
- main.tsx updated with Redux Provider
- Loading barrier implemented
</done>
</task>

<task id="2.2" requirement="RTK-10">
<name>Migrate auth usage in components</name>
<files>
  - client/src/pages/Login.tsx (modified)
  - client/src/pages/Register.tsx (modified)
  - client/src/components/auth/ProtectedRoute.tsx (modified)
</files>
<action>
## Migrate auth usage in components

Replace useAuth hook with Redux patterns throughout codebase.

1. Update Login.tsx to use authApi RTK Query hooks
2. Update Register.tsx to use authApi RTK Query hooks
3. Update ProtectedRoute.tsx to use useAppSelector for auth state
4. Update any components using useAuth, useLogin, useLogout hooks
</action>
<verify>
- Login component uses useLoginMutation
- Register component uses useRegisterMutation
- ProtectedRoute uses useAppSelector
</verify>
<done>
- Login.tsx migrated to use Redux auth
- Register.tsx migrated to use Redux auth
- ProtectedRoute migrated to use Redux auth
</done>
</task>

<task id="2.3" requirement="RTK-11">
<name>Migrate jobs usage in components</name>
<files>
  - client/src/pages/JobsPage.tsx (modified)
  - client/src/pages/JobDetailPage.tsx (modified)
</files>
<action>
## Migrate jobs usage in components

Replace useJobs, useJob hooks with Redux patterns.

1. Update JobsPage.tsx to use useGetJobsQuery
2. Update JobDetailPage.tsx to use useGetJobQuery
3. Update any components using useCreateJob, useUpdateJob, useDeleteJob
</action>
<verify>
- JobsPage uses useGetJobsQuery
- JobDetailPage uses useGetJobQuery
</verify>
<done>
- JobsPage migrated to use Redux jobs
- JobDetailPage migrated to use Redux jobs
</done>
</task>

<task id="2.4" requirement="RTK-12">
<name>Migrate bullets usage in components</name>
<files>
  - client/src/pages/BulletLibraryPage.tsx (modified)
  - client/src/pages/AddBulletPage.tsx (modified)
  - client/src/pages/EditBulletPage.tsx (modified)
</files>
<action>
## Migrate bullets usage in components

Replace useBullets, useBullet hooks with Redux patterns.

1. Update BulletLibraryPage.tsx to use useGetBulletsQuery
2. Update AddBulletPage.tsx to use useCreateBulletMutation
3. Update EditBulletPage.tsx to use useGetBulletQuery, useUpdateBulletMutation
4. Update any components using bullet hooks
</action>
<verify>
- BulletLibraryPage uses useGetBulletsQuery
- AddBulletPage uses useCreateBulletMutation
- EditBulletPage uses useGetBulletQuery and useUpdateBulletMutation
</verify>
<done>
- BulletLibraryPage migrated to use Redux bullets
- AddBulletPage migrated to use Redux bullets
- EditBulletPage migrated to use Redux bullets
</done>
</task>

<task id="2.5" requirement="RTK-13">
<name>Migrate resumes usage in components</name>
<files>
  - client/src/pages/Dashboard.tsx (modified)
  - client/src/pages/BuildResumePage.tsx (modified)
</files>
<action>
## Migrate resumes usage in components

Replace useResumes, useResume hooks with Redux patterns.

1. Update Dashboard.tsx to use useGetResumesQuery
2. Update BuildResumePage.tsx to use useGetResumeQuery and mutations
3. Update any components using resume hooks
</action>
<verify>
- Dashboard uses useGetResumesQuery
- BuildResumePage uses useGetResumeQuery
</verify>
<done>
- Dashboard migrated to use Redux resumes
- BuildResumePage migrated to use Redux resumes
</done>
</task>

<task id="2.6" requirement="RTK-14">
<name>Migrate applications usage in components</name>
<files>
  - client/src/pages/ApplicationsPage.tsx (modified)
</files>
<action>
## Migrate applications usage in components

Replace React Query hooks with RTK Query patterns.

1. Update ApplicationsPage.tsx to use applicationsApi hooks
2. Update any components using useApplications, useCreateApplication
</action>
<verify>
- ApplicationsPage uses RTK Query hooks
- No more React Query imports for applications
</verify>
<done>
- ApplicationsPage migrated to use Redux applications
</done>
</task>

## Wave 3: Testing & Verification

<task id="3.1" requirement="RTK-15">
<name>Write unit tests for reducers</name>
<files>
  - client/src/features/auth/authSlice.test.ts (new file)
  - client/src/features/jobs/jobsSlice.test.ts (new file)
  - client/src/features/bullets/bulletsSlice.test.ts (new file)
  - client/src/features/resumes/resumesSlice.test.ts (new file)
  - client/src/features/ui/uiSlice.test.ts (new file)
</files>
<action>
## Write unit tests for reducers

Create unit tests for all Redux slices.

1. Test authSlice reducer actions
2. Test jobsSlice reducer actions
3. Test bulletsSlice reducer actions
4. Test resumesSlice reducer actions
5. Test uiSlice reducer actions
</action>
<verify>
- Auth reducer tests pass
- Jobs reducer tests pass
- Bullets reducer tests pass
</verify>
<done>
- Unit tests created for all Redux slices
</done>
</task>

<task id="3.2" requirement="RTK-16">
<name>Integration testing</name>
<files>
  - Integration tests (new files)
</files>
<action>
## Integration testing

Verify state changes work correctly across the application.

1. Test login flow: user and token set in state
2. Test logout: state cleared
3. Test CRUD operations: data reflected in store
4. Test cache invalidation after mutations
</action>
<verify>
- Login/logout works
- Create/update/delete operations reflect in UI
- Cache properly invalidated
</verify>
<done>
- Integration tests pass for all flows
</done>
</task>

<task id="3.3" requirement="RTK-17">
<name>Final verification</name>
<files>
  - All modified components (verified)
</files>
<action>
## Final verification

Verify all old hooks removed and application works correctly.

1. Confirm all useAuth, useJobs, useBullets, useResumes, useApplications hooks removed
2. Confirm React Query no longer used for API data
3. Run application and verify functionality
4. Check for console errors
</action>
<verify>
- Old hooks no longer imported in components
- Application loads without errors
- All features work with Redux Toolkit
</verify>
<done>
- All old hooks removed from codebase
- Application verified working with Redux Toolkit
</done>
</task>
