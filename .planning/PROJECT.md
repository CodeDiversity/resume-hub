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
- **Lines of Code:** ~20,000+ TypeScript
- **Tests:** 266+ tests passing
- **Milestones:** v1.0 (2026-02-25), v1.1 (2026-02-26), v1.2 (2026-02-27)
- **Status:** v1.2 shipped — Ready for next milestone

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

---

## Current Milestone: v2.0 Resume Builder Enhancement

**Goal:** Add work history tracking and additional resume sections (projects, skills, education, training).

**Target features:**
- Work History: Track prior jobs with company, title, dates, location
- Job-Bullet Association: Link bullets to jobs, with default assignment
- Resume Sections: Projects, Skills, Education, Training

---

*Last updated: 2026-02-27 after v1.2 milestone*
