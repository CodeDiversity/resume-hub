# Project Research Summary

**Project:** Resume Hub
**Domain:** Resume Builder + Job Application Tracker SaaS
**Researched:** 2026-02-25
**Confidence:** MEDIUM

## Executive Summary

Resume Hub is a SaaS application combining a resume builder with job application tracking. Research for v1.1 focuses on completing the MVP through UX improvements: onboarding flows, navigation structure, loading states, form validation, and error handling. The recommended approach builds on the existing React 19 + MUI v7 + NestJS + PostgreSQL stack by adding react-hook-form + Zod for validation and implementing the AppShell pattern for consistent navigation.

Key risks include: (1) ATS incompatibility in resume generation causing users to fail automated screening, (2) poor onboarding leading to user abandonment, and (3) fragmented navigation without breadcrumbs causing users to feel lost. These must be addressed in early phases to establish product-market fit. The research identifies clear implementation patterns using MUI components that integrate seamlessly with the existing architecture.

## Key Findings

### Recommended Stack

**New dependencies for v1.1:**
- `react-hook-form` (^7.60.0) — Form state management with minimal re-renders
- `@hookform/resolvers` (^2.10.0) — Zod integration for type-safe schema validation
- `zod` (^3.25.0) — TypeScript-first schema validation

**Existing stack (confirmed working):**
- Vite 7.x + TypeScript 5.x + React 19.x
- Material UI (MUI) 7.x — UI component library
- TanStack Query 5.x — Server state management
- React Router 7.x — Routing
- NestJS + Prisma + PostgreSQL — Backend

The new additions address the current gap where forms use manual useState + onChange, causing excessive re-renders and poor validation UX.

### Expected Features

**Must have (table stakes):**
- Navigation Shell — AppBar with persistent links (Dashboard, Bullets, Jobs, Applications, Resume)
- Breadcrumbs — On job detail, resume builder, bullet edit pages
- Loading Skeletons — Replace CircularProgress with MUI Skeleton on list pages
- Empty State Components — Custom empty states with CTAs to guide first actions
- Form Validation — Real-time validation with helperText errors
- Success Snackbar — Toast notifications after form submissions
- Onboarding Stepper — Simple 3-step: Welcome → Add Bullet → Add Job

**Should have (competitive):**
- Feature Tour — Tooltip-based tour triggered after onboarding completion
- Keyboard Shortcuts — Quick navigation (g d = dashboard, g b = bullets)
- Error Boundary — Catch React errors gracefully

**Defer (v2+):**
- Onboarding Analytics — Track drop-off rates
- Personalized Recommendations — "Add a bullet about X" based on job search
- Undo/Delete — Soft delete with recovery period

### Architecture Approach

The recommended architecture introduces route groups with nested layouts using React Router's `<Outlet />` pattern. The AppShell component wraps protected routes with consistent navigation (AppBar + Drawer + Breadcrumbs). Onboarding uses a useReducer-based state machine with localStorage persistence. Form validation follows a pattern of Zod schemas + react-hook-form + MUI Controller integration.

**Major components:**
1. **AppShell** — Persistent navigation wrapper with breadcrumbs and user menu
2. **OnboardingProvider** — Context + useReducer managing user progression through onboarding steps
3. **LoadingBoundary** — Suspense wrapper with MUI Skeleton fallback for async content
4. **ErrorBoundary** — Class component catching React tree errors with recovery UI
5. **FormValidator** — Schema-based validation using Zod + react-hook-form-MUI integration

### Critical Pitfalls

1. **No Onboarding = User Abandonment** — Users land on dashboard with no guidance. Implement state-based onboarding with "Get Started" checklist visible on first login.

2. **Missing Breadcrumbs = Navigation Confusion** — Users navigate to `/jobs/123/parse` with no context. Add MUI Breadcrumbs to all protected pages.

3. **Loading States Without Skeletons** — Data fetches show no feedback until complete, then content "pops" in. Replace spinners with MUI Skeleton for perceived performance.

4. **Form Validation Only on Server** — Users submit invalid data, wait for response, then see errors. Add client-side validation with Zod + react-hook-form.

5. **Empty States Without Call-to-Action** — Empty lists show blank pages. Create reusable EmptyState component with descriptive message and action button.

6. **No Error Boundaries** — Single component error crashes entire app. Wrap routes with ErrorBoundary to prevent white screen of death.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation (Error Boundaries + Loading Skeletons)
**Rationale:** No dependencies on other work, creates safety net for subsequent implementation. These are foundational patterns that prevent crashes and improve perceived performance.

**Delivers:**
- ErrorBoundary component with recovery UI
- LoadingBoundary with Suspense + Skeleton
- PageSkeleton reusable component

**Addresses:** Pitfalls #3, #6 (loading states, error handling)
**Avoids:** White screen crashes, jarring content loading

### Phase 2: Navigation Structure (Layout + Breadcrumbs)
**Rationale:** Depends on Phase 1, required for onboarding flow. Users need context before guided onboarding.

**Delivers:**
- AppShell component with AppBar + Drawer + Breadcrumbs
- Route groups: PublicLayout, ProtectedLayout, OnboardingLayout
- useBreadcrumbs hook for dynamic crumb generation

**Addresses:** Pitfall #2 (missing breadcrumbs)
**Avoids:** Users feeling lost in navigation

### Phase 3: Form Validation Infrastructure
**Rationale:** Depends on Phase 1, needed by onboarding forms. Provides validation foundation for all forms.

**Delivers:**
- Shared Zod validation schemas
- FormField reusable component
- useFormValidation hook
- Update LoginForm, RegisterForm, BulletForm with validation

**Addresses:** Pitfall #4 (server-only validation), Feature requirement (form validation)
**Avoids:** Poor UX from server-side only validation

### Phase 4: Onboarding Flow
**Rationale:** Depends on Phase 2 (layouts) and Phase 3 (forms). Guides new users to first success.

**Delivers:**
- OnboardingProvider with state machine
- 3-step onboarding: Welcome → Add Bullet → Add Job
- OnboardingLayout with Stepper
- Integration with auth flow (first-login detection)

**Addresses:** Pitfall #1 (no onboarding)
**Avoids:** User abandonment on first visit

### Phase 5: Integration + Polish
**Rationale:** Depends on all above phases. Final integration and UX touches.

**Delivers:**
- EmptyState components for BulletLibrary, Jobs, Applications
- Success Snackbar notifications after form submissions
- Mobile responsive navigation
- Final UX polish

**Addresses:** Pitfall #5 (empty states without CTA)
**Avoids:** Blank pages with no guidance

### Phase Ordering Rationale

- **Error boundaries first** — No dependencies, provides safety net for all subsequent work
- **Navigation second** — Required context for onboarding, breadcrumbs needed across all pages
- **Form validation third** — Needed by onboarding forms, provides foundation for all user input
- **Onboarding fourth** — Depends on navigation (where to send users) and forms (profile setup)
- **Polish last** — Depends on all components being built, fills remaining UX gaps

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 4 (Onboarding):** May need user research to validate first-action prompts and step order. Consider A/B testing onboarding flow variations.

Phases with standard patterns (skip research-phase):
- **Phase 1 (Error/Loading):** Well-documented MUI + React patterns, no research needed
- **Phase 2 (Navigation):** Standard AppShell pattern, no research needed
- **Phase 3 (Validation):** Zod + react-hook-form documented patterns, no research needed

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Uses existing technologies with clear documentation; new additions (react-hook-form + Zod) are industry standard |
| Features | HIGH | UX patterns well-documented by MUI and industry standards; clear MVP vs v2+ separation |
| Architecture | MEDIUM | Route patterns and component structures are established, but implementation details need validation |
| Pitfalls | HIGH | Domain pitfalls (ATS, tailoring) from expertise; UX pitfalls identified from codebase analysis |

**Overall confidence:** MEDIUM — Research is comprehensive but some implementation details (mobile responsive nav, onboarding analytics) would benefit from user validation.

### Gaps to Address

- **Mobile responsive navigation:** Research noted MUI drawer pattern needed but not detailed. Address during Phase 2 planning.
- **Onboarding analytics:** Deferred feature but would help measure onboarding effectiveness. Consider adding basic tracking in Phase 4.
- **Accessibility audit:** MUI handles most WCAG compliance but new components should be tested. Add to Phase 5 verification.

## Sources

### Primary (HIGH confidence)
- MUI v7 Component Documentation — https://mui.com/material-ui/
- React Router v7 Documentation — https://reactrouter.com/docs
- react-hook-form Documentation — https://react-hook-form.com/docs/useform
- Zod Documentation — https://zod.dev/
- Current project package.json — React 19, MUI 7.3.8, React Router 7.13.0

### Secondary (MEDIUM confidence)
- Baymard Institute: Form Validation Best Practices
- Nielsen Norman Group: Onboarding UX Guidelines
- React 19 Documentation: Suspense, Error Boundaries

### Tertiary (LOW confidence)
- Industry ATS parsing requirements — derived from patterns, not verified against specific systems
- SaaS UX patterns — based on established patterns but not verified with user research

---

*Research completed: 2026-02-25*
*Ready for roadmap: yes*
