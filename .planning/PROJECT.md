# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, sharing privacy-safe public resumes, and improving outcomes through explainable analysis.

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Current Milestone: v3.8 (TBD)

**Goal:** To be defined.

**Target features:**
- Run `/gsd:new-milestone` to define next milestone

## Current State

**Last shipped:** v3.7 Profile UX Refresh — 2026-03-13

## Active Requirements

- [ ] User can view profile information in a layout that feels polished and easy to scan
- [ ] User can edit profile details in sections that are grouped clearly and behave well on smaller screens
- [ ] User gets clearer visual cues around primary actions, saved state, and incomplete profile content

## Validated (Shipped)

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

Project has shipped 3 major releases (v3.3, v3.4, v3.5) in 2 days.
Tech stack: React, RTK Query, Prisma, Express.
All core application, interview, resume, and dashboard features are now complete.
The dedicated profile page exists and supports read-only and edit modes, but its presentation is still function-first rather than intentionally designed.

---

## Out of Scope

| Feature | Reason |
|---------|--------|
| AI actionable recommendations | Too complex, needs ML pipeline |
| Job alerts/notifications | Out of scope |
| Resume comparison tool | Low priority |
| Custom stages | Keep 5 fixed stages for simplicity |
| Broad account/settings redesign | This milestone is focused on the main profile page experience |
| New profile schema fields | The goal is UX/UI polish, not expanding profile data |

---

*Last updated: 2026-03-13 after v3.7 milestone shipped*
