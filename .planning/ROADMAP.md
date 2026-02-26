# Roadmap: Resume Hub

## Milestones

- ✅ **v1.0 MVP** — Phases 0-1.4 (shipped 2026-02-25)
- 🚧 **v1.1 V1 Completion** — Phases 6-11 (in progress)

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 0-1.4) — SHIPPED 2026-02-25</summary>

- [x] Phase 0: Validation (1/1 plan) — completed 2026-02-22
- [x] Phase 00.1: Stack Migration (5/5 plans) — completed 2026-02-22
- [x] Phase 1.1: Auth & Bullet Library (4/4 plans) — completed 2026-02-22
- [x] Phase 1.2: Job Capture & JD Parser (4/4 plans) — completed 2026-02-22
- [x] Phase 1.3: Resume & Tracker (3/3 plans) — completed 2026-02-25
- [x] Phase 1.4: Testing (4/4 plans) — completed 2026-02-25

See [.planning/milestones/v1.0-ROADMAP.md](./milestones/v1.0-ROADMAP.md) for full details.

</details>

---

### v1.1 V1 Completion (Phases 6-11)

- [x] **Phase 6: Error Handling & Loading States** - Implement error boundaries and skeleton loaders
- [x] **Phase 7: Navigation & Breadcrumbs** - Add breadcrumbs to key pages
- [ ] **Phase 8: Form Validation** - Add inline validation to all forms
- [x] **Phase 9: Onboarding Flow** - Implement 3-step onboarding for new users
- [x] **Phase 10: Success Feedback** - Add success snackbars to form submissions
- [x] **Phase 11: Polish & Integration** - Final integration and UX improvements (completed 2026-02-26)

---

## Phase Details

### Phase 6: Error Handling & Loading States

**Goal:** Users experience graceful error recovery and smooth loading feedback

**Depends on:** Nothing (first phase of milestone)

**Requirements:** ERR-01, ERR-02, ERR-03, LOAD-01, LOAD-02, LOAD-03, LOAD-04

**Success Criteria** (what must be TRUE):
1. User sees error boundary UI (not white screen) when any component crashes
2. User can click "Retry" button on error boundary to attempt recovery
3. User sees skeleton loaders on Bullet Library page while content loads
4. User sees skeleton loaders on Jobs list page while content loads
5. User sees skeleton loaders on Applications page while content loads
6. User sees skeleton loaders on Resume Builder while content loads
7. Error boundary logs error details to console for debugging

**Plans:** 2/2 (06-01, 06-02 complete)

---

### Phase 7: Navigation & Breadcrumbs

**Goal:** Users can navigate with context and understand their location in the app

**Depends on:** Phase 6

**Requirements:** NAV-01, NAV-02, NAV-03, NAV-04

**Success Criteria** (what must be TRUE):
1. User sees breadcrumbs on job detail page (/jobs/:id)
2. User sees breadcrumbs on resume builder page (/resumes/build)
3. User sees breadcrumbs on bullet edit page (/bullets/:id)
4. User can click breadcrumb links to navigate back to parent pages
5. Breadcrumbs display current page name and parent hierarchy

**Plans:** 1/1 (07-01 complete)

---

### Phase 8: Form Validation

**Goal:** Users receive immediate, clear validation feedback on all forms

**Depends on:** Phase 6

**Requirements:** VAL-01, VAL-02, VAL-03, VAL-04, VAL-05

**Success Criteria** (what must be TRUE):
1. User receives inline validation error on login form (invalid email format, missing password)
2. User receives inline validation error on registration form (invalid email format, password mismatch)
3. User receives inline validation error on bullet creation form (content required, max length exceeded)
4. User receives inline validation error on job creation form (company required, title required)
5. All validation errors display below the input field using MUI helperText
6. Form prevents submission until validation passes

**Plans:** 1/1 (08-01 complete)

---

### Phase 9: Onboarding Flow

**Goal:** New users are guided through creating their first content within the app

**Depends on:** Phase 7 (navigation context), Phase 8 (forms)

**Requirements:** ONBOARD-01, ONBOARD-02, ONBOARD-03, ONBOARD-04, ONBOARD-05, ONBOARD-06

**Success Criteria** (what must be TRUE):
1. User sees welcome screen immediately after first successful login
2. User can progress through 3-step onboarding: Welcome → Add Bullet → Add Job
3. User can skip onboarding at any time via skip button
4. Onboarding stepper displays current step (1 of 3, 2 of 3, 3 of 3)
5. Onboarding guides user to create first bullet with form
6. Onboarding guides user to add first job with form
7. User is redirected to dashboard after completing onboarding
8. User skips to dashboard if they choose to skip

**Plans:** 3/3 (09-01, 09-02, 09-03 complete)

---

### Phase 09.1: implement redux toolkit to manage our state as we have some antipatterns with state management (INSERTED)

**Goal:** Migrate from scattered useState hooks to Redux Toolkit with RTK Query for global state management
**Requirements**: RTK-01 through RTK-17
**Depends on:** Phase 09
**Plans:** 2/2 (complete)

Plans:
- [x] 09.1-01: Redux Toolkit Migration (complete)
- [x] 09.1-02: Redux Gap Closure (complete)

### Phase 09.1.1: Organize components by feature (INSERTED)

**Goal:** Reorganize client components from type-based to feature-based structure, co-locating UI components with their Redux slices in features/ directories
**Requirements**: ARCH-01, ARCH-02, ARCH-03
**Depends on:** Phase 9.1
**Plans:** 1/1 plans complete

Plans:
- [x] TBD (run /gsd:plan-phase 09.1.1 to break down) (completed 2026-02-26)

### Phase 10: Success Feedback

**Goal:** Users receive confirmation after completing actions

**Depends on:** Phase 8 (forms complete), Phase 9 (onboarding done)

**Requirements:** SNACK-01, SNACK-02, SNACK-03, SNACK-04, SNACK-05, SNACK-06

**Success Criteria** (what must be TRUE):
1. User sees success snackbar after successful login
2. User sees success snackbar after successful registration
3. User sees success snackbar after bullet creation
4. User sees success snackbar after job creation
5. User sees success snackbar after resume save
6. All success snackbars auto-dismiss after 4 seconds
7. Success snackbars display checkmark icon with green color

**Plans:** 2/0 plans complete

---

### Phase 11: Polish & Integration

**Goal:** Final integration and UX refinements across all features

**Depends on:** Phases 6, 7, 8, 9, 10

**Requirements:** All previous phases complete

**Success Criteria** (what must be TRUE):
1. All pages have consistent loading states (no jarring content pops)
2. All forms have validation and success feedback working together
3. New users complete onboarding without errors
4. Navigation breadcrumbs work on all specified pages
5. Error boundaries catch all component-level errors gracefully

**Plans:** 1/1 plans complete

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 6. Error Handling & Loading States | 2/2 | Complete | 2026-02-25 |
| 7. Navigation & Breadcrumbs | 1/1 | Complete | 2026-02-25 |
| 8. Form Validation | 1/1 | Complete | 2026-02-26 |
| 9. Onboarding Flow | 3/3 | Complete | 2026-02-26 |
| 09.1. Redux Toolkit Migration | 2/2 | Complete | 2026-02-26 |
| 10. Success Feedback | 2/2 | Complete | 2026-02-26 |
| 11. Polish & Integration | 1/1 | Complete    | 2026-02-26 |

---

*Roadmap created: 2026-02-25*
*Next: /gsd:plan-phase 6*
