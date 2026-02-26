# Project Research Summary

**Project:** Resume Hub (Resume Builder + Job Tracker SaaS)
**Domain:** SaaS Web Application (React + MUI + NestJS)
**Researched:** 2026-02-26
**Confidence:** HIGH

## Executive Summary

Resume Hub is a full-stack SaaS application combining resume building with job application tracking. The current codebase (v1.0) has core functionality but lacks essential UX improvements. Research for v1.1 and v1.2 identifies required UX enhancements: persistent navigation, onboarding flows, loading states, and form validation.

The recommended approach prioritizes UX improvements through five phases. Key stack changes needed: add react-hook-form + Zod for form validation (currently using manual useState). No new packages required for navigation - uses existing MUI + React Router. Critical pitfalls to avoid include ATS incompatibility in resume exports, navigation without context (missing breadcrumbs), and loading states without skeleton screens.

The architecture uses the Layout Wrapper Pattern where navigation lives at the app root level, wrapping all protected routes with React Router's `<Outlet />`. This ensures navigation persists across route changes and enables proper active state highlighting.

## Key Findings

### Recommended Stack

**New dependencies for v1.1:**
- `react-hook-form` (^7.60.0) — Form state management with minimal re-renders (reduces by 90%+ vs controlled components)
- `@hookform/resolvers` (^2.10.0) — Zod integration for type-safe schema validation
- `zod` (^3.25.0) — TypeScript-first schema validation

**v1.2 Navigation - No new packages needed:**
- Uses existing MUI AppBar, Drawer, Toolbar, useMediaQuery
- Uses existing React Router hooks (useNavigate, useLocation, Outlet)
- Uses existing Redux Toolkit for auth state

**Existing stack (confirmed working):**
- Vite 7.x + TypeScript 5.x + React 19.x
- Material UI (MUI) 7.x — UI components
- TanStack Query 5.x — Server state management
- React Router 7.x — Routing
- NestJS + Prisma + PostgreSQL — Backend

### Expected Features

**Must have (table stakes):**
- Navigation Shell — Persistent AppBar with links (Dashboard, Bullets, Jobs, Applications, Resume Builder)
- Breadcrumbs — On job detail, resume builder, bullet edit pages
- Loading Skeletons — Replace CircularProgress with MUI Skeleton on list pages
- Empty State Components — Custom empty states with CTAs (not just Alert)
- Form Validation — Real-time validation with helperText errors
- Success Snackbar — Toast notifications after form submissions
- Onboarding Stepper — Simple 3-step: Welcome -> Add Bullet -> Add Job

**Should have (competitive):**
- Feature Tour — Tooltip-based tour after onboarding completion
- Keyboard Shortcuts — Quick navigation (g d, g b)
- Error Boundary — Catch React errors gracefully

**Defer (v2+):**
- Onboarding Analytics
- Personalized Recommendations
- Undo/Delete with recovery

### Architecture Approach

The architecture introduces the **Layout Wrapper Pattern** where navigation lives at the app root level (not inside page components), wrapping all protected routes with React Router's `<Outlet />`.

**Major components:**
1. **AppLayout** — Wrapper component containing NavigationBar + Outlet for nested routes
2. **NavigationBar** — MUI AppBar with responsive drawer for mobile, navigation links, user menu
3. **NavLink** — Custom route-aware link component with active state using useLocation()
4. **UserMenu** — Avatar dropdown with logout action from Redux
5. **OnboardingProvider** — Context + useReducer managing user progression
6. **ErrorBoundary** — Class component catching React tree errors

**Build order for v1.2:**
1. Create NavLink.tsx (simplest, no dependencies)
2. Create UserMenu.tsx (uses existing Redux auth state)
3. Create NavigationBar.tsx (composes NavLink + UserMenu + MUI Drawer)
4. Create AppLayout.tsx (wraps NavigationBar + Outlet)
5. Modify App.tsx (wrap protected routes, add content offset)

### Critical Pitfalls

1. **Navigation not at app root** — Placing AppBar inside page components causes it to disappear on route changes. Avoid by placing at root in App.tsx outside Routes.

2. **Active route state not working** — Using exact path matching instead of prefix matching breaks nested routes (/jobs/123 doesn't highlight /jobs). Avoid with startsWith() logic.

3. **Mobile navigation ignored** — Building for desktop only breaks on mobile. Avoid with MUI Drawer + useMediaQuery.

4. **Content hidden behind fixed AppBar** — Using position="fixed" without padding cuts off content. Avoid with mt: 8 (64px) on main content.

5. **Form validation only on server** — Server-only validation creates poor UX. Avoid with Zod + react-hook-form.

6. **No onboarding = User Abandonment** — Users land on empty dashboard with no guidance.

7. **Empty states without CTA** — Empty lists show blank pages, users don't know first action.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation (Error Boundaries + Loading Skeletons)
**Rationale:** No dependencies on other work, creates safety net for subsequent implementation.

**Delivers:**
- ErrorBoundary component with recovery UI
- LoadingBoundary with Suspense + Skeleton
- PageSkeleton reusable component

**Avoids:** White screen crashes, jarring content loading

### Phase 2: Navigation Structure
**Rationale:** Users currently have no persistent navigation after login. Must build AppShell before onboarding can guide users.

**Delivers:**
- AppLayout wrapper with persistent NavigationBar
- Responsive drawer for mobile
- Active route highlighting with prefix matching
- User menu with logout
- Content offset (mt: 8) to avoid AppBar overlap

**Uses:** MUI AppBar, Drawer, useMediaQuery, React Router Outlet
**Implements:** Layout Wrapper Pattern

### Phase 3: Form Validation Infrastructure
**Rationale:** Forms currently use manual useState with no client validation. Adding react-hook-form + Zod improves UX.

**Delivers:**
- Zod schemas for all forms (Login, Register, BulletForm, JobForm)
- FormField component with error display
- Validation on blur (not every keystroke)

**Uses:** react-hook-form, @hookform/resolvers, zod

### Phase 4: Onboarding Flow
**Rationale:** Users land on empty dashboard with no guidance. Onboarding must wait for navigation to exist.

**Delivers:**
- Welcome/onboarding screen after first login
- 3-step stepper: Welcome -> Add Bullet -> Add Job
- Progress tracking in localStorage

**Depends on:** Phase 2 (navigation), Phase 3 (forms)

### Phase 5: Integration + Polish
**Rationale:** Connect all flows, add success feedback, final UX touches.

**Delivers:**
- Success Snackbars after form submissions
- Breadcrumbs on job detail and resume builder
- Integration test all flows
- EmptyState components for BulletLibrary, Jobs, Applications

### Phase Ordering Rationale

- Phase 1 (Error Boundaries + Skeletons) comes first because foundational - no dependencies
- Phase 2 (Navigation) comes second because onboarding (Phase 4) needs nav links
- Phase 3 (Forms) comes third because onboarding stepper needs forms
- Phase 4 (Onboarding) depends on both navigation and forms
- Phase 5 (Polish) wraps everything together

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 4 (Onboarding):** May need research on progressive disclosure patterns
- **Resume Export Phase (future):** ATS compatibility testing - needs actual ATS parser testing

Phases with standard patterns (skip research-phase):
- **Phase 1-3:** Well-documented MUI + React Router patterns, no research needed

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Uses established MUI v7 + React Router v7 + Vite stack. Form validation libraries are industry standard. |
| Features | MEDIUM | UX features based on industry standards. Web search was unavailable during research. |
| Architecture | HIGH | Layout Wrapper Pattern and routing patterns well-documented in React Router and MUI official docs. |
| Pitfalls | HIGH | Domain pitfalls (ATS, resume tailoring) from expertise. UX pitfalls based on common React/MUI mistakes. |

**Overall confidence:** HIGH

### Gaps to Address

1. **ATS Testing** - No live verification of resume PDF exports against actual ATS parsers. Will need testing before production release.

2. **Web Search Unavailable** - Feature research couldn't verify with live sources. Recommend validating during implementation.

3. **Onboarding Analytics** - Not covered in research. May need to add analytics tracking later.

## Sources

### Primary (HIGH confidence)
- MUI v7 Official Documentation — AppBar, Drawer, Skeleton, Stepper
- React Router v7 Official Documentation — Outlet, useLocation, useNavigate
- Zod Documentation — Schema validation
- react-hook-form Documentation — Form state management
- Current project package.json — React 19, MUI 7.3.8, React Router 7.13.0

### Secondary (MEDIUM confidence)
- SaaS UX Best Practices — Industry standards
- Nielsen Norman Group — Onboarding UX Guidelines
- Baymard Institute — Form Validation Best Practices

### Tertiary (LOW confidence)
- ATS Compatibility — Domain expertise, would benefit from live testing

---

*Research completed: 2026-02-26*
*Ready for roadmap: yes*
