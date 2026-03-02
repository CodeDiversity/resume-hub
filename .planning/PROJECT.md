# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, and tracking outcomes to improve over time. Target users: all tech roles (engineers, PMs, designers, etc.).

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Requirements

### Validated

- ✓ Landing page with value proposition and email capture — v1.0
- ✓ Email capture with 3 questions (role, volume, current tool) — v1.0
- ✓ Auth + user profile basics — v1.0
- ✓ Bullet Library (create/edit bullets with tags) — v1.0
- ✓ Guided Bullet Intake (templates + structured fields) — v1.0
- ✓ Job capture (paste JD, save metadata) — v1.0
- ✓ JD Parser (extract keywords, show coverage score) — v1.0
- ✓ Resume Assembler (selection, ordering, export to PDF) — v1.0
- ✓ Application Tracker (stages: applied → screened → rounds → offer/reject) — v1.0
- ✓ Error boundaries with retry functionality — v1.1
- ✓ Skeleton loaders on all data pages — v1.1
- ✓ Breadcrumb navigation on key pages — v1.1
- ✓ Inline form validation on all forms — v1.1
- ✓ 3-step onboarding flow for new users — v1.1
- ✓ Redux Toolkit for global state management — v1.1
- ✓ Feature-based component organization — v1.1
- ✓ Success snackbar feedback system — v1.1
- ✓ Polish and integration fixes — v1.1
- ✓ Persistent navigation bar with links to all main pages — v1.2
- ✓ Mobile-responsive navigation with drawer for smaller screens — v1.2
- ✓ Work History tracking with CRUD + date overlap validation — v2.0
- ✓ Work History import from text/LinkedIn — v2.0
- ✓ Job-Bullet Association (link bullets to work history) — v2.0
- ✓ Projects section with full CRUD — v2.0
- ✓ Skills section with categories and proficiency — v2.0
- ✓ Education section with full CRUD — v2.0
- ✓ Training section with full CRUD — v2.0
- ✓ Section visibility toggles (show/hide per resume) — v2.0
- ✓ Section drag-drop reordering — v2.0
- ✓ PDF export with all sections — v2.0

### Active

- [ ] Concierge test with 5-10 users (guided bullet intake + tracker)
- [ ] Resume versioning (multiple versions per application)
- [ ] Analytics (screen rate, interview rate, response time, ghost rate)

### Out of Scope

- DOCX export — PDF sufficient for v1, prioritize simpler implementation
- AI-generated content — user-authored only
- Chrome extension — Phase 2+
- LinkedIn integration — API restrictions, manual entry with suggestions
- ATS integration — Phase 2+
- Multi-client/coach mode — separate pricing tier

## Context

- **Tech Stack:** Vite + React 19 (client), NestJS + Prisma (server), PostgreSQL
- **Lines of Code:** ~36,000+ TypeScript (added ~16,000 in v2.0)
- **Tests:** 266+ tests passing
- **Milestones:** v1.0 (2026-02-25), v1.1 (2026-02-26), v1.2 (2026-02-27), v2.0 (2026-03-01)
- **Status:** v2.0 shipped — Resume Builder Enhancement complete
- **v2.0 Changes:** Added Work History, Job-Bullet Association, Projects, Skills, Education, Training sections with full CRUD and PDF export

## Constraints

- **No AI writing**: Users author their own bullets — credibility differentiator
- **Data portability**: Export to standard formats (PDF first, JSON later)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Start with landing page + concierge test | Validate before coding | ✓ Built landing page, concierge test deferred |
| PDF export first | Simpler to implement | ✓ Implemented with @react-pdf/renderer |
| No AI generation | Trust/privacy positioning | ✓ User-authored only |
| Stack: Vite + React + NestJS | Better developer experience | ✓ Migrated from Next.js mid-project |
| Database: PostgreSQL + Prisma | Standard ORM, type-safe | ✓ Working with PrismaClient |
| MUI for UI | Rapid development | ✓ MUI v7 installed |
| Redux Toolkit for state | Global state management | ✓ RTK Query implemented |
| Feature-based organization | Co-locate state + UI | ✓ Features directories created |
| Work History as separate model | Avoid confusion with Job applications | ✓ Implemented WorkHistory model |
| Resume sections as JSON in Resume model | MVP approach, avoids migration | ✓ Working, can evolve later |
| Regex-based work history import | Lightweight parsing without AI | ✓ Confidence scoring implemented |
| Decimal phase numbering for gaps | Clear insertion semantics | ✓ Used for gap closure phases |

---

## Current Milestone: v2.1 Work History Integration

**Goal:** Connect Work History to Resume Builder so users can select which jobs and bullets to include in their resume.

**Target features:**
- Work History appears as selectable section in Resume Builder
- User can select which Work History entries to include
- User can select which bullets to include under each job
- Selected work history renders in PDF output

---

## Previous Milestone: v2.0 Resume Builder Enhancement

**Status:** ✅ SHIPPED 2026-03-01

**Delivered:**
- Work History: CRUD + date validation + import from text/LinkedIn
- Job-Bullet Association: Link bullets to jobs
- Resume Sections: Projects, Skills, Education, Training (full CRUD)
- Section Management: Visibility toggles, drag-drop reordering, PDF export

---

*Last updated: 2026-03-02 after v2.1 milestone started*
