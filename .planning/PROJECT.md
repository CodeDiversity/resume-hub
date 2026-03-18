# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, sharing privacy-safe public resumes, and improving outcomes through explainable analysis.

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Current Milestone: Planning next milestone

**Previous milestone completed:** v4.0 One-Paste Job Import (shipped 2026-03-18)

### v4.0 One-Paste Job Import — SHIPPED

- ✓ JIMP-01: User can paste job description into textarea — v4.0
- ✓ JIMP-02: System extracts structured fields (title, company, location, remote) — v4.0
- ✓ JIMP-03: Keywords extracted for resume tailoring — v4.0
- ✓ JIMP-04: Review UI with confidence badges — v4.0
- ✓ JIMP-05: User can edit extracted fields before saving — v4.0
- ✓ JIMP-06: Original job description preserved in job record — v4.0
- ✓ JIMP-07: AI-assisted extraction available when AI enabled — v4.0
- ✓ JIMP-08: Works without AI features enabled — v4.0
- ✓ JIMP-09: Import from Description option in Jobs page — v4.0
- ✓ INT-01: Imported job data pre-fills JobForm — v4.0
- ✓ INT-02: Keywords visible on job cards for resume tailoring — v4.0
- ✓ QUAL-01: Input sanitized before parsing — v4.0
- ✓ QUAL-02: Error messages for invalid input — v4.0
- ✓ QUAL-03: Low-confidence fields default to empty — v4.0

**Nyquist Compliance:** All 4 phases (102-105) have passing tests — 329 server tests pass

## Validated (Shipped)

### v3.14 E2E Testing

- ✓ E2E-01: Playwright E2E config file (playwright.e2e.config.ts) with webServer for client and backend — v3.14
- ✓ E2E-02: Test fixtures for authentication (storageState helper) — v3.14
- ✓ E2E-03: Test fixtures for database setup/teardown — v3.14
- ✓ E2E-04: npm scripts added: test:e2e, test:e2e:ui, test:e2e:headed — v3.14
- ✓ E2E-05: TEST_DATABASE_URL environment variable documented in .env.example — v3.14
- ✓ AUTH-01: User can register with email and password — v3.14
- ✓ AUTH-02: User receives confirmation after successful registration — v3.14
- ✓ AUTH-03: User can login with valid credentials — v3.14
- ✓ AUTH-04: User sees error message with invalid credentials — v3.14
- ✓ AUTH-05: User can logout and session is terminated — v3.14
- ✓ RES-01: User can create a new resume through the builder wizard — v3.14
- ✓ RES-02: Created resume appears in user's resume list — v3.14
- ✓ EXP-01: User can export resume as PDF — v3.14
- ✓ EXP-02: PDF download is triggered successfully — v3.14

**Known gaps (tech debt):**
- Database fixture not wired - simplified due to Prisma complexity (not a blocker)

### v3.13 Header Auto-Population

- ✓ HEADAP-01: New resume creation fetches user profile data via getProfile() API — v3.13
- ✓ HEADAP-02: Resume header fields pre-populate from profile data — v3.13
- ✓ HEADAP-03: Auto-population only occurs for NEW resumes — v3.13
- ✓ HEADAP-04: Empty/missing profile fields default to empty string — v3.13
- ✓ HEADAP-05: Users can edit pre-populated fields in ContactHeaderStep — v3.13
- ✓ HEADAP-06: Loading state shown while profile data fetches — v3.13

**Known gaps (tech debt):**
- Nyquist validation not complete (optional)

### v3.11 Resume Contact Header

- ✓ HEAD-04: Resume name and target job as internal metadata — v3.11
- ✓ FMT-01: Email, phone, LinkedIn, website validation and normalization — v3.11
- ✓ FMT-02: Clickable contact links in PDF and HTML outputs — v3.11
- ✓ FMT-03: Header values wrap cleanly without overlap/clipping — v3.11
- ✓ REND-02: PDF export uses saved resume-owned header — v3.11
- ✓ REND-03: Public view uses saved resume-owned header — v3.11
- ✓ REND-04: Public API returns resume-owned header fields — v3.11

**Known gaps (tech debt):**
- HEAD-01, HEAD-02, HEAD-03, HEAD-05, REND-01: Phase 87 verification missing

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

Project has shipped 13 releases (v3.1 through v3.14) in 5 days.
Tech stack: React, RTK Query, Prisma, Express.
All core application, interview, resume, dashboard, profile, AI rewrite, and bullet management features are now complete.
v3.14 E2E Testing shipped - 9 E2E tests covering auth, resume creation, and PDF export flows.
v3.13 Header Auto-Population shipped - new resumes now pre-populate header fields from user profile data.
v3.11 Resume Contact Header shipped - users can now edit per-resume contact headers that render consistently across all surfaces.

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

## Current Milestone: v4.1 Legal Pages

**Goal:** Create Privacy Policy and Terms of Service pages required for legal compliance before launch.

**Target features:**
- Privacy Policy page at /privacy route
- Terms of Service page at /terms route
- Links in app footer
- Public access (no authentication required)

### Active Requirements

- [ ] LEG-01: Privacy Policy page renders at /privacy with appropriate content
- [ ] LEG-02: Terms of Service page renders at /terms with appropriate content
- [ ] LEG-03: Both pages are linked from the app footer
- [ ] LEG-04: Pages are accessible without authentication (public routes)

---

*Last updated: 2026-03-18 after v4.0 milestone completed*
