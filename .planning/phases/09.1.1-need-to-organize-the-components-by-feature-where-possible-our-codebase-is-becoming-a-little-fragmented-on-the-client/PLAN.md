---
phase: 09.1.1-component-reorganization
plan: '01'
wave: 1
depends_on:
  - 09.1
autonomous: false
type: implementation
files_modified:
  - client/src/features/auth/
  - client/src/features/bullets/
  - client/src/features/jobs/
  - client/src/features/resumes/
  - client/src/features/applications/
  - client/src/features/ui/
  - client/src/components/auth/
  - client/src/components/bullets/
  - client/src/components/jobs/
  - client/src/components/resume/
  - client/src/components/tracker/
  - client/src/components/ui/
requirements:
  - ARCH-01
  - ARCH-02
  - ARCH-03
must_haves:
  truths:
    - Each feature in features/ contains both Redux slice (state) AND UI components
    - No duplicate feature directories - auth, bullets, jobs, resumes, applications, ui each exist in only one location
    - components/common and components/forms remain as clearly distinguished shared directories
    - All imports updated and build passes without errors
    - All existing tests pass
  artifacts:
    - client/src/features/auth/components/ (LoginForm, RegisterForm, ProtectedRoute)
    - client/src/features/bullets/components/ (BulletCard, BulletForm, BulletLibrary, BulletPreview, BulletTemplateForm)
    - client/src/features/jobs/components/ (JobCard, JobForm, JobList)
    - client/src/features/resumes/components/ (BulletSelector, ResumeBuilder, ResumePDF, ResumePreview)
    - client/src/features/applications/components/ (ApplicationForm, ApplicationKanban, ApplicationList)
    - client/src/features/ui/components/ (LandingPage)
---

# Phase 09.1.1: Component Feature Reorganization

## Goal

Reorganize client components from type-based to feature-based structure. Move UI components from `components/` into their corresponding `features/` directories to co-locate state and UI.

## Requirements (from REQUIREMENTS.md)

| ID | Requirement | Status |
|----|-------------|--------|
| ARCH-01 | Components organized by feature where each feature has its own directory with state + UI | Pending |
| ARCH-02 | No duplicate feature presence - each feature exists in only one location | Pending |
| ARCH-03 | Shared components (common/, forms/, ui/) clearly distinguished from feature components | Pending |

## Current Structure Analysis

```
features/           | components/
--------------------|--------------------
auth/ (slice+API)   | auth/ (LoginForm, RegisterForm, ProtectedRoute)
bullets/ (slice+API)| bullets/ (BulletCard, BulletForm, BulletLibrary, etc)
jobs/ (slice+API)   | jobs/ (JobCard, JobForm, JobList)
resumes/ (slice+API)| resume/ (ResumeBuilder, BulletSelector, etc) [note: singular]
applications/      | tracker/ (ApplicationKanban, ApplicationForm, ApplicationList)
ui/ (slice)        | ui/ (LandingPage)
                    | common/ (shared - keep)
                    | forms/ (shared - keep)
                    | onboarding/ (standalone - keep)
                    | parser/ (standalone - keep)
```

## Tasks

<task id="1" requirement="ARCH-01,ARCH-02">
<name>Move auth components to features/auth/components/</name>
<files>
  - client/src/features/auth/components/ (new directory)
  - client/src/components/auth/LoginForm.tsx (moved)
  - client/src/components/auth/RegisterForm.tsx (moved)
  - client/src/components/auth/ProtectedRoute.tsx (moved)
</files>
<action>
## Move auth components to features/auth/components/

1. Create `client/src/features/auth/components/` directory
2. Move `client/src/components/auth/LoginForm.tsx` to `client/src/features/auth/components/`
3. Move `client/src/components/auth/RegisterForm.tsx` to `client/src/features/auth/components/`
4. Move `client/src/components/auth/ProtectedRoute.tsx` to `client/src/features/auth/components/`
5. Update any imports in the moved files (relative paths to Redux store/slices if needed)
6. Search for and update imports in all files that import from `../components/auth/` or `../../components/auth/`
7. Remove empty `client/src/components/auth/` directory

Note: Update import paths to reference the new location. For example, if a page imports `LoginForm from '../components/auth/LoginForm'`, it should now import from `'../features/auth/components/LoginForm'`.
</action>
<verify>
- features/auth/components/ directory exists with LoginForm, RegisterForm, ProtectedRoute
- components/auth/ directory removed (or empty)
- No broken imports - TypeScript build passes
- All tests pass
</verify>
<done>
- Auth components moved to feature directory
- Imports updated throughout codebase
</done>
</task>

<task id="2" requirement="ARCH-01,ARCH-02">
<name>Move bullets components to features/bullets/components/</name>
<files>
  - client/src/features/bullets/components/ (new directory)
  - client/src/components/bullets/BulletCard.tsx (moved)
  - client/src/components/bullets/BulletForm.tsx (moved)
  - client/src/components/bullets/BulletLibrary.tsx (moved)
  - client/src/components/bullets/BulletPreview.tsx (moved)
  - client/src/components/bullets/BulletTemplateForm.tsx (moved)
</files>
<action>
## Move bullets components to features/bullets/components/

1. Create `client/src/features/bullets/components/` directory
2. Move all bullet components from `client/src/components/bullets/` to the new location
3. Update any imports in the moved files
4. Search for and update imports in all files that reference the old location
5. Remove empty `client/src/components/bullets/` directory

Update import paths - for example:
- `import BulletCard from '../components/bullets/BulletCard'` becomes `import BulletCard from '../features/bullets/components/BulletCard'`
</action>
<verify>
- features/bullets/components/ directory exists with all bullet components
- components/bullets/ directory removed (or empty)
- No broken imports - TypeScript build passes
- All tests pass
</verify>
<done>
- Bullets components moved to feature directory
- Imports updated throughout codebase
</done>
</task>

<task id="3" requirement="ARCH-01,ARCH-02">
<name>Move jobs components to features/jobs/components/</name>
<files>
  - client/src/features/jobs/components/ (new directory)
  - client/src/components/jobs/JobCard.tsx (moved)
  - client/src/components/jobs/JobForm.tsx (moved)
  - client/src/components/jobs/JobList.tsx (moved)
</files>
<action>
## Move jobs components to features/jobs/components/

1. Create `client/src/features/jobs/components/` directory
2. Move all job components from `client/src/components/jobs/` to the new location
3. Update any imports in the moved files
4. Search for and update imports in all files that reference the old location
5. Remove empty `client/src/components/jobs/` directory
</action>
<verify>
- features/jobs/components/ directory exists with JobCard, JobForm, JobList
- components/jobs/ directory removed (or empty)
- No broken imports - TypeScript build passes
- All tests pass
</verify>
<done>
- Jobs components moved to feature directory
- Imports updated throughout codebase
</done>
</task>

<task id="4" requirement="ARCH-01,ARCH-02">
<name>Move resume components to features/resumes/components/</name>
<files>
  - client/src/features/resumes/components/ (new directory)
  - client/src/components/resume/BulletSelector.tsx (moved)
  - client/src/components/resume/ResumeBuilder.tsx (moved)
  - client/src/components/resume/ResumePDF.tsx (moved)
  - client/src/components/resume/ResumePreview.tsx (moved)
</files>
<action>
## Move resume components to features/resumes/components/

1. Create `client/src/features/resumes/components/` directory
2. Move all resume components from `client/src/components/resume/` to the new location (note: directory name changes from singular "resume" to plural "resumes")
3. Update any imports in the moved files
4. Search for and update imports in all files that reference `../components/resume/` or `../../components/resume/`
5. Remove empty `client/src/components/resume/` directory
</action>
<verify>
- features/resumes/components/ directory exists with all resume components
- components/resume/ directory removed (or empty)
- No broken imports - TypeScript build passes
- All tests pass
</verify>
<done>
- Resume components moved to feature directory
- Imports updated throughout codebase
</done>
</task>

<task id="5" requirement="ARCH-01,ARCH-02">
<name>Move tracker components to features/applications/components/</name>
<files>
  - client/src/features/applications/components/ (new directory)
  - client/src/components/tracker/ApplicationForm.tsx (moved)
  - client/src/components/tracker/ApplicationKanban.tsx (moved)
  - client/src/components/tracker/ApplicationList.tsx (moved)
</files>
<action>
## Move tracker components to features/applications/components/

1. Create `client/src/features/applications/components/` directory
2. Move all tracker components from `client/src/components/tracker/` to the new location (note: feature is "applications" not "tracker")
3. Update any imports in the moved files
4. Search for and update imports in all files that reference `../components/tracker/` or `../../components/tracker/`
5. Remove empty `client/src/components/tracker/` directory
</action>
<verify>
- features/applications/components/ directory exists with ApplicationForm, ApplicationKanban, ApplicationList
- components/tracker/ directory removed (or empty)
- No broken imports - TypeScript build passes
- All tests pass
</verify>
<done>
- Tracker components moved to applications feature directory
- Imports updated throughout codebase
</done>
</task>

<task id="6" requirement="ARCH-01,ARCH-02">
<name>Move ui component to features/ui/components/</name>
<files>
  - client/src/features/ui/components/ (new directory)
  - client/src/components/ui/LandingPage.tsx (moved)
</files>
<action>
## Move ui component to features/ui/components/

1. Create `client/src/features/ui/components/` directory
2. Move `LandingPage.tsx` from `client/src/components/ui/` to the new location
3. Update any imports in the moved file
4. Search for and update imports in all files that import LandingPage
5. Remove empty `client/src/components/ui/` directory (if no other files remain)
</action>
<verify>
- features/ui/components/ directory exists with LandingPage
- components/ui/ directory removed (or empty if no other files)
- No broken imports - TypeScript build passes
- All tests pass
</verify>
<done>
- UI component moved to feature directory
- Imports updated throughout codebase
</done>
</task>

<task id="7" requirement="ARCH-01,ARCH-02,ARCH-03">
<name>Final verification and testing</name>
<files>
  - All modified files (verified)
</files>
<action>
## Final verification and testing

After completing all component moves, run verification.

1. Run TypeScript compiler: `npm run build` (should compile without errors)
2. Run existing tests: `npm run test:run` (all tests should pass)
3. Start dev server and verify app loads without console errors
4. Verify directory structure matches the final structure:
   - features/auth/components/ has LoginForm, RegisterForm, ProtectedRoute
   - features/bullets/components/ has all bullet components
   - features/jobs/components/ has JobCard, JobForm, JobList
   - features/resumes/components/ has resume components
   - features/applications/components/ has application components
   - features/ui/components/ has LandingPage
   - components/common/ remains as shared components
   - components/forms/ remains as shared forms
   - components/onboarding/ remains standalone
   - components/parser/ remains standalone

Verify must_haves:
- Each feature in features/ contains both Redux slice (state) AND UI components
- No duplicate feature directories exist
- components/common and components/forms are clearly distinguished
- All imports updated and build passes without errors
- All existing tests pass
</action>
<verify>
- Build passes without errors
- All tests pass
- Final directory structure matches ARCH-01, ARCH-02, ARCH-03
- No remaining imports from old component locations
</verify>
<done>
- All component reorganization complete
- Phase 09.1.1 fully verified
</done>
</task>

## Final Structure

```
client/src/
  features/
    auth/
      authApi.ts
      authSlice.ts
      components/     <- NEW: LoginForm, RegisterForm, ProtectedRoute
    bullets/
      bulletsApi.ts
      bulletsSlice.ts
      components/     <- NEW: BulletCard, BulletForm, BulletLibrary, etc
    jobs/
      jobsApi.ts
      jobsSlice.ts
      components/     <- NEW: JobCard, JobForm, JobList
    resumes/
      resumesApi.ts
      resumesSlice.ts
      components/     <- NEW: BulletSelector, ResumeBuilder, ResumePDF, ResumePreview
    applications/
      applicationsApi.ts
      applicationsSlice.ts
      components/     <- NEW: ApplicationForm, ApplicationKanban, ApplicationList
    ui/
      uiSlice.ts
      components/     <- NEW: LandingPage
    onboarding/      <- Keep as-is (no Redux slice, standalone)
    parser/           <- Keep as-is (no Redux slice, standalone)
  components/
    common/           <- Keep: truly shared components
    forms/            <- Keep: truly shared forms
```

## Notes

- Onboarding and Parser remain in components/ as they have no Redux state (standalone features)
- This is a pure refactoring task - no functional changes
- Recommend incremental approach: move one feature, verify imports, then proceed
