# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, sharing privacy-safe public resumes, and improving outcomes through explainable analysis.

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Current Milestone: v3.11 Resume Contact Header

**Goal:** Replace the rendered resume header with actual resume contact information and make it editable as a dedicated builder section.

**Target features:**
- New builder section for per-resume header/contact details
- Rendered resume header shows name, optional professional title, phone, LinkedIn, email, location, and website
- Resume name and job being applied for remain internal metadata, not rendered in the resume header
- Header displays consistently across builder preview, PDF export, and public/shared resume views

## Current State

**Last shipped:** v3.10 AI Feature Flag — 2026-03-15

## Active Requirements

- [ ] User can edit per-resume resume header details in a dedicated builder section
- [ ] Rendered resume header shows standard contact information instead of internal resume metadata
- [ ] Resume header supports name, optional professional title, phone, LinkedIn, email, location, and website
- [ ] Resume name and job-applied-for remain available for internal organization but are not rendered in resume output
- [ ] Header content renders consistently in builder preview, PDF export, and public/shared resume views

## Validated (Shipped)

### v3.10 AI Feature Flag

- ✓ FLAG-01: Server environment variable AI_ENABLED controls backend AI API availability — v3.10
- ✓ FLAG-02: Client environment variable VITE_AI_ENABLED controls frontend UI rendering — v3.10
- ✓ FLAG-03: Environment variables documented in .env.example files — v3.10
- ✓ FLAG-04: Backend API guard blocks AI endpoints when AI_ENABLED=false (503) — v3.10
- ✓ FLAG-05: API guard applied to all AI-related endpoints — v3.10
- ✓ FLAG-06: useFeatureFlag hook provides consistent flag access — v3.10
- ✓ FLAG-07: AiFlagWrapper component for DRY conditional rendering — v3.10
- ✓ FLAG-08: AI rewrite button in WorkHistorySelector hidden when AI disabled — v3.10
- ✓ FLAG-09: AiRewriteDialog hidden when AI disabled — v3.10
- ✓ FLAG-10: All AI-related badges, tooltips hidden when AI disabled — v3.10
- ✓ FLAG-11: App fully functional when AI disabled — v3.10
- ✓ FLAG-12: Non-AI resume building flows work unchanged — v3.10

### v3.9 Global AI Bullet Rewrites

- ✓ AI-08: Two-step accept flow with confirmation — v3.9
- ✓ AI-09: Propagation after reload — v3.9
- ✓ AI-10: Draft/saved visual markers — v3.9
- ✓ AI-12: Cross-surface consistency — v3.9

**Known gaps (tech debt):**
- AI-07: Accept AI rewrite → canonical text (Phase 79 verification missing)
- AI-11: Ownership enforcement (Phase 79 verification missing)

### v3.8 AI & Resume Enhancement

- ✓ AI-01 through AI-06 — v3.8

### v3.7 Profile UX Refresh

- ✓ PROF-01: View profile in labeled sections — v3.7
- ✓ PROF-02: Scan with visual hierarchy — v3.7
- ✓ PROF-03: Empty-state cues — v3.7
- ✓ EDIT-01: Edit in grouped sections — v3.7
- ✓ EDIT-02: Mobile-width editing — v3.7
- ✓ EDIT-03: Clear save/cancel affordances — v3.7
- ✓ SAFE-01: In-page save feedback — v3.7
- ✓ SAFE-02: URL validation preserved — v3.7
- ✓ SAFE-03: Unsaved-change protection — v3.7

### v3.6 Multiple Resume Templates

- ✓ TPL-01 through TPL-13 — v3.6

### v3.5 Dashboard Improvements & Resume Management

- ✓ DASH-01: User sees application overview with counts by stage — v3.5
- ✓ DASH-02: User sees quick stats (total applications, response rate, interview rate) — v3.5
- ✓ DASH-03: User sees recent activity feed — v3.5
- ✓ DASH-04: User sees upcoming interviews widget — v3.5
- ✓ RESM-01: User can edit resume from dashboard — v3.5
- ✓ RESM-02: User can delete resume from dashboard (with confirmation) — v3.5
- ✓ RESM-03: Delete checks for linked applications and nullifies resumeId — v3.5

### v3.4 Interview Tracking

- ✓ INTM-01 through INTM-09 — v3.4
- ✓ INTCRUD-01 through INTCRUD-05 — v3.4
- ✓ IND-01 — v3.4 (indicators)
- ✓ INSTATS-01 through INSTATS-03 — v3.4

### v3.3 Applications Refresh

- ✓ APP-01 through APP-22 — v3.3

### v3.2 Documentation

- ✓ DOCS-01 through DOCS-07 — v3.2

### v3.1 Analysis Convergence

- ✓ ANLY-01 through RELY-02 — v3.1

---

## Context

Project has shipped 9 releases (v3.1 through v3.9) in 4 days.
Tech stack: React, RTK Query, Prisma, Express.
All core application, interview, resume, dashboard, profile, AI rewrite, and bullet management features are now complete.
Phase 79 (AI-07, AI-11) requires verification before full closure.

---

## Out of Scope

| Feature | Reason |
|---------|--------|
| AI actionable recommendations | Too complex, needs ML pipeline |
| Job alerts/notifications | Out of scope |
| Resume comparison tool | Low priority |
| Custom stages | Keep 5 fixed stages for simplicity |
| Persisting every generated AI suggestion attempt | This milestone only stores accepted rewrites, not all transient model outputs |
| Automatic AI overwrite without user confirmation | User trust requires explicit review and acceptance before changing canonical bullet content |
| Resume-specific AI overrides | This milestone now makes accepted rewrites global to the user's bullet instead of per-resume |
| Broad resume-builder redesign | This milestone extends the existing AI rewrite flow rather than reworking the full builder UX |
| Multi-bullet or section-wide AI rewrites | Keep scope on one accepted bullet rewrite at a time |

---

*Last updated: 2026-03-15 after starting v3.11 milestone*
