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

### Active

- [ ] Concierge test with 5-10 users (guided bullet intake + tracker)
- [ ] Resume versioning (multiple versions per application)
- [ ] Analytics (screen rate, interview rate, response time, ghost rate)
- [ ] Nudges (follow-up reminders, outcome prompts)

### Out of Scope

- DOCX export — PDF sufficient for v1, prioritize simpler implementation
- AI-generated content — user-authored only
- Chrome extension — Phase 2+
- LinkedIn integration — API restrictions, manual entry with suggestions
- ATS integration — Phase 2+
- Multi-client/coach mode — separate pricing tier

## Context

- **Tech Stack:** Vite + React 19 (client), NestJS + Prisma (server), PostgreSQL
- **Lines of Code:** ~12,000 TypeScript
- **Tests:** 266 tests passing
- **Timeline:** v1.0 shipped in 3 days (2026-02-22 to 2026-02-25)
- **Status:** MVP shipped with core features functional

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

---

## Current Milestone: v1.1 V1 Completion

**Goal:** Complete V1 by improving user flows, navigation structure, loading states, and form validation.

**Target features:**
- Onboarding flow (Landing → Auth → Dashboard → Bullets/Jobs)
- Navigation structure (missing pages, route organization, breadcrumbs)
- Loading & empty states (empty states, loading indicators, error boundaries)
- Form validation (input validation, confirmations, feedback messages)

---

## Requirements

### Active

- [ ] Onboarding flow improvements
- [ ] Navigation structure improvements
- [ ] Loading & empty states
- [ ] Form validation & feedback

---

*Last updated: 2026-02-25 after v1.1 milestone started*
