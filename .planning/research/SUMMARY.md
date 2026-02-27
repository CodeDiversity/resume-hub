# Project Research Summary

**Project:** Resume Hub
**Domain:** Resume Builder + Job Tracker SaaS
**Researched:** 2026-02-27
**Confidence:** HIGH

## Executive Summary

Resume Hub is a SaaS application combining a resume builder with job application tracking. Research for v2.0 (Work History + Resume Sections) confirms the existing stack (React 19, MUI 7, NestJS, Prisma, PostgreSQL) is fully capable - no new npm packages required, only Prisma schema changes. The key architectural decision is the clear separation between `Job` (target positions being applied to) and `WorkHistory` (user's employment history), implemented via a join table pattern for bullet associations.

The recommended approach prioritizes MVP features: Work History CRUD, bullet-work history associations, and four resume sections (Projects, Skills, Education, Training) stored as JSON in the existing Resume model. Critical pitfalls include ATS incompatibility (resumes must parse correctly in applicant tracking systems), feature creep, and neglecting the bullet library (the core differentiator). Phase structure follows: Foundation (database schema), Core Features (frontend + associations), Resume Sections (editor + PDF), then Navigation + Polish.

## Key Findings

### Recommended Stack

**No new packages for v2.0** - Only Prisma schema changes required.

**Existing stack (confirmed working):**
- Vite 7.x + TypeScript 5.x + React 19.x — Build tool + UI
- Material UI (MUI) 7.x — UI components (AppBar, Drawer, DatePicker, Autocomplete)
- TanStack Query 5.x — Server state management
- React Router 7.x — Routing with nested layout support
- NestJS + Prisma 6.x + PostgreSQL — Backend framework + ORM
- @react-pdf/renderer 4.x — PDF generation (existing)

**v1.1 additions (UX improvements):**
- react-hook-form 7.x + Zod 3.x — Form validation

### Expected Features

**Must have (table stakes):**
- Work History CRUD — Create, read, update, delete employment entries with standard fields (company, title, dates, location, description)
- Work History-Bullet Association — Link bullets to work history entries (many-to-many via join table)
- Projects Section — Name, description, dates, URL, highlights
- Skills Section — Keywords, optional level
- Education Section — Institution, degree, field, dates, GPA
- Training Section — Course name, provider, date, credential
- Section Integration with Resume Export — Sections appear in PDF

**Should have (competitive):**
- Section Reordering — Drag-drop or explicit order control
- Default Bullet Assignment — Auto-link new bullets to current work history
- Section Visibility Toggle — Per-resume include/exclude

**Defer (v2+):**
- Skills Gap Analysis — Compare JD skills to user skills
- Work History Import — Parse pasted resume text
- Section Templates — Role-based presets

### Architecture Approach

The system uses a **feature-based architecture** with clear boundaries:
- Frontend: Redux Toolkit with RTK Query for server state
- Backend: NestJS modules with Controller-Service-Prisma pattern
- Navigation: Layout wrapper pattern with React Router Outlet
- Data: JSON storage for resume sections (MVP), join table for bullet associations

**Major components:**
1. **WorkHistory Feature** — CRUD for employment history, bullet associations via WorkHistoryBullet join table
2. **Resume Section Editor** — Projects, Skills, Education, Training management stored in Resume.sections JSON
3. **Navigation Bar** — Persistent app shell with MUI AppBar + Drawer (existing v1.2 work)

### Critical Pitfalls

1. **ATS Incompatibility** — Resumes must parse correctly in applicant tracking systems. Avoid multi-column layouts, tables, graphics. Provide ATS Preview mode and two export modes: "Visual" and "ATS-Optimized".

2. **One-Size-Fits-All Resume Generation** — Different roles require different formats. Allow section customization, reordering, and visibility toggles.

3. **Feature Creep** — v2.0 scope should remain focused on MVP. Additional features dilute team focus and delay launch.

4. **Bullet Library Neglect** — The bullet library is the core differentiator (user-authored, not AI-generated). All features should enhance, not replace, manual bullet creation.

5. **Privacy and Data Security** — User resume data is sensitive. Ensure secure storage, no public data scraping.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation
**Rationale:** Database schema must precede all frontend work. This establishes the core data model.
**Delivers:** Prisma schema with WorkHistory and WorkHistoryBullet models, backend module with CRUD endpoints
**Addresses:** FEATURES.md - Work History CRUD (P1)
**Avoids:** ARCHITECTURE.md - Anti-pattern: Mixing Job with WorkHistory (separate concepts)

### Phase 2: Work History UI + Bullet Associations
**Rationale:** Frontend work depends on backend API. Bullet associations depend on Work History existing.
**Delivers:** WorkHistory page, bullet association UI, filter bullets by workHistoryId
**Addresses:** FEATURES.md - Job-Bullet Association (P1), Default Bullet Assignment (P2)
**Avoids:** ARCHITECTURE.md - Anti-pattern: Duplicating Bullet Data (use join table)

### Phase 3: Resume Sections
**Rationale:** Depends on work history data for experience section. JSON storage approach minimizes backend changes.
**Delivers:** Section editor for Projects, Skills, Education, Training; integration with Resume Builder
**Addresses:** FEATURES.md - All four section types (P1), Section in Resume Export (P1)
**Avoids:** PITFALLS.md - One-Size-Fits-All (provide customization)

### Phase 4: Navigation + Polish
**Rationale:** Navigation update can be done anytime. Final polish depends on all features working.
**Delivers:** Persistent navigation bar with Work History link, section reordering, visibility toggle
**Addresses:** FEATURES.md - Section Reordering (P2), Section Visibility Toggle (P2)
**Avoids:** PITFALLS.md - Feature Creep (stay within v2.0 scope), ATS Incompatibility (test PDF exports)

### Phase Ordering Rationale

- **Database before UI:** Phase 1 establishes the data model that all subsequent phases depend on
- **Associations after CRUD:** Phase 2 adds bullet associations only after work history entries exist
- **Sections after Experience:** Phase 3 builds on work history data for experience section, then adds standalone sections
- **Navigation last:** Adding nav item is trivial; focus resources on core features first
- **Avoids ATS pitfall:** Reserve time in Phase 4 for ATS testing and any needed template fixes

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3 (Resume Sections):** May need research on @react-pdf/renderer section rendering if issues arise
- **Phase 4 (Polish):** ATS compatibility testing - verify PDF exports parse correctly in common ATS systems (Greenhouse, Lever, Workday)

Phases with standard patterns (skip research-phase):
- **Phase 1 (Foundation):** Standard Prisma schema patterns, well-documented
- **Phase 2 (Work History UI):** Follows existing feature patterns (bullets, jobs)
- **Phase 4 (Navigation):** Standard MUI AppBar + Drawer, documented in ARCHITECTURE.md

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Existing stack verified, v2.0 requires only schema changes |
| Features | HIGH | Based on JSON Resume schema standard and existing codebase patterns |
| Architecture | HIGH | Feature-based architecture documented, join table pattern clear |
| Pitfalls | MEDIUM | Domain expertise, tool limitations prevented live ATS verification |

**Overall confidence:** HIGH

### Gaps to Address

- **ATS Testing:** No live verification of PDF export compatibility with ATS systems. Recommend testing with sample exports before Phase 4 completion.
- **Skills Gap Analysis:** Deferred to v3, but JD Parser integration needs verification when revisited.
- **Work History Import:** Deferred to v3, may need research on text parsing libraries at that time.

## Sources

### Primary (HIGH confidence)
- STACK.md - Current project package.json, existing Prisma schema
- FEATURES.md - JSON Resume Schema (https://jsonresume.org/schema/)
- ARCHITECTURE.md - React Router v7 documentation, MUI v7 components
- PITFALLS.md - Domain expertise, industry patterns

### Secondary (MEDIUM confidence)
- PITFALLS.md - ATS compatibility testing recommendations (needs live verification)
- FEATURES.md - Competitor feature comparison (ResumeBuilder.com)

---

*Research completed: 2026-02-27*
*Ready for roadmap: yes*
