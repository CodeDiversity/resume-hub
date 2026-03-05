# Roadmap: Resume Hub v2.4 User Profile & Settings

## Milestone

- **v2.4 User Profile & Settings** — Phases 42-44

## Phases

- [x] **Phase 42: Profile Foundation** - Create the basic profile page with view and edit capabilities for user information. (completed 2026-03-05)
- [x] **Phase 43: Account Settings** - Implement email and password change functionality. (completed 2026-03-05)
- [x] **Phase 44: Data Management** - Implement data portability (download) and account deletion. (completed 2026-03-05)

## Phase Details

### Phase 42: Profile Foundation
**Goal**: User can view and edit their basic profile information.
**Depends on**: Nothing
**Requirements**: PROFILE-01, PROFILE-02
**Plans:** 4/4 plans complete

Plans:
- [x] 42-01-PLAN.md — Create UserProfile interface and API service in client.
- [x] 42-02-PLAN.md — Implement ProfilePage UI and basic information display.
- [x] 42-03-PLAN.md — Implement profile editing logic and form validation.
- [x] 42-04-PLAN.md — Implement profile update backend and integration.

### Phase 43: Account Settings
**Goal**: User can manage their account credentials.
**Depends on**: Phase 42
**Requirements**: SETTINGS-01, SETTINGS-02
**Plans:** 4/4 plans complete

Plans:
- [x] 43-01-PLAN.md — Implement secure email-change backend contract (DTO, endpoint, service, backend tests).
- [x] 43-02-PLAN.md — Implement `/settings` email frontend UX (route/navigation, email card, auth sync, frontend tests).
- [x] 43-03-PLAN.md — Implement secure password-change backend contract and credential-redaction hardening.
- [x] 43-04-PLAN.md — Implement `/settings` password frontend UX with forced logout/redirect and regressions.

### Phase 44: Data Management
**Goal**: User can download their data and delete their account.
**Depends on**: Phase 42
**Requirements**: SETTINGS-03, SETTINGS-04
**Plans:** 3/3 plans complete

Plans:
- [x] 44-01-PLAN.md — Implement backend "Clean Portable" JSON data export. (completed 2026-03-05)
- [x] 44-02-PLAN.md — Implement backend account deletion with secure password verification. (completed 2026-03-05)
- [x] 44-03-PLAN.md — Implement frontend Data Management and Danger Zone UI. (completed 2026-03-05)
