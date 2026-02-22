# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, and tracking outcomes to improve over time. Target users: all tech roles (engineers, PMs, designers, etc.).

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Landing page with value proposition and email capture
- [ ] Email capture with 3 questions (role, volume, current tool)
- [ ] Concierge test with 5-10 users (guided bullet intake + tracker)
- [ ] Auth + user profile basics
- [ ] Bullet Library (create/edit bullets with tags)
- [ ] Guided Bullet Intake (templates + structured fields)
- [ ] Job capture (paste JD, save metadata)
- [ ] JD Parser (extract keywords, show coverage score)
- [ ] Resume Assembler (selection, ordering, export to PDF)
- [ ] Application Tracker (stages: applied → screened → rounds → offer/reject)

### Out of Scope

- DOCX export (Phase 1) — PDF first
- Chrome extension — Phase 2+
- AI-generated content — user-authored only
- Integrations (LinkedIn, ATS) — Phase 2+
- Multi-client/coach mode — separate pricing tier

## Context

- Empty directory — greenfield project
- No tech constraints specified
- No definite timeline
- Goal: validate problem/solution with concierge test before building MVP

## Constraints

- **No AI writing**: Users author their own bullets — credibility differentiator
- **Data portability**: Export to standard formats (PDF first, JSON later)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Start with landing page + concierge test | Validate before coding | — Pending |
| PDF export first | Simpler to implement | — Pending |
| No AI generation | Trust/privacy positioning | — Pending |
| **Stack: Vite + React + MUI + Styled Components** | User preference for frontend | — Pending |
| **Backend: Supabase (Auth, DB, Storage) + Prisma** | Simplified infrastructure; user preference | — Pending |
| **TanStack Query** | Server state management; replaces Redux | — Pending |
| **Static deploy** | Vite outputs static frontend; user preference | — Pending |

---

*Last updated: 2026-02-22 after stack decision*
