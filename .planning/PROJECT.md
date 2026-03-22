# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, sharing privacy-safe public resumes, and improving outcomes through explainable analysis.

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Validated (Shipped)

### v4.4 Cover Letters (in progress)

- ✓ CL-01: User can create a cover letter template — phase 120
- ✓ CL-02: User can view a list of all their cover letter templates — phase 120 + 121 (UI)
- ✓ CL-03: User can edit an existing cover letter template — phase 120 + 121 (UI)
- ✓ CL-04: User can delete a cover letter template — phase 120 + 121 (UI)
- ✓ CL-06: Cover letter templates support categories — phase 120 + 121 (UI)
- ✓ APP-01: Application model includes optional coverLetterId reference — phase 120
- ✓ APP-02: User can select a cover letter template from a dropdown when creating/editing an application — phase 122
- ✓ APP-03: User can view which cover letter template is linked to an application from the list view — phase 122
- ✓ APP-04: User can remove/unlink a cover letter by selecting "No cover letter" option — phase 122
- ✓ CL-05: Cover letter template library UI (list, create/edit/delete dialogs, routing) — phase 121
- ✓ PER-01: {{company}} placeholder substitution — phase 124
- ✓ PER-02: {{jobTitle}} placeholder substitution — phase 124
- ✓ PER-03: {{hiringManager}} placeholder with "Hiring Manager" fallback — phase 124
- ✓ PER-04: Live preview modal shows personalized cover letter with substituted values — phase 125
- ✓ PER-05: Validation error shown when {{company}}/{{jobTitle}} placeholders are unfilled — phase 125

### v4.3 Template Variety

- ✓ TPL-19: Executive template with centered header, full-width accent line, formal serif name — v4.3
- ✓ TPL-20: Bold PDF template with 12px left accent bar, 28px bold name, high-contrast headers — v4.3
- ✓ TPL-21: Bold HTML template matching Bold PDF layout exactly, semantic HTML for ATS — v4.3
- ✓ TPL-22: Bold template registered in template system and verified ATS-compliant — v4.3
- ✓ TPL-24: Executive and Bold templates integrated into ALLOWED_TEMPLATE_IDS — v4.3
- ✓ TPL-25: Executive and Bold visible in visual template picker (6 templates, 2x3 grid) — v4.3
- ✓ TPL-26: Arial added to FONT_OPTIONS (8 fonts total) — v4.3
- ✓ Two-Column template (TPL-16, TPL-17, TPL-18) — v4.3

### v4.2 Template Experience

- ✓ TPL-01: Modern template visual design improved — clean typography header, accent underlines — v4.2
- ✓ TPL-02: Visual template picker shows actual template preview thumbnails — v4.2
- ✓ TPL-03: Font family selection from 7 options — v4.2
- ✓ TPL-04: Section reordering via Up/Down buttons — v4.2
- ✓ TPL-05: Template customization persists via auto-save — v4.2
- ✓ LINT-01: ESLint configured with sensible warn-level rules for client/ — v4.2

### v4.1 Legal Pages + Password Reset

- ✓ Privacy Policy page with footer links — v4.1
- ✓ Terms of Service page with footer links — v4.1
- ✓ Forgot password flow with rate limiting — v4.1
- ✓ Reset password with token (bcrypt, 1-hour expiry) — v4.1

### v4.0 One-Paste Job Import

- ✓ JIMP-01 through JIMP-09 — v4.0
- ✓ INT-01, INT-02 — v4.0
- ✓ QUAL-01, QUAL-02, QUAL-03 — v4.0

### v3.14 E2E Testing

- ✓ E2E-01 through E2E-05 — v3.14
- ✓ AUTH-01 through AUTH-05 — v3.14
- ✓ RES-01, RES-02 — v3.14
- ✓ EXP-01, EXP-02 — v3.14

### v3.13 Header Auto-Population

- ✓ HEADAP-01 through HEADAP-06 — v3.13

### v3.11 Resume Contact Header

- ✓ HEAD-04, FMT-01 through FMT-03, REND-02 through REND-04 — v3.11

### v3.10 AI Feature Flag

- ✓ FLAG-01 through FLAG-12 — v3.10

### v3.9 Global AI Bullet Rewrites

- ✓ AI-08, AI-09, AI-10, AI-12 — v3.9

### v3.8 AI & Resume Enhancement

- ✓ AI-01 through AI-06 — v3.8

### v3.7 Profile UX Refresh

- ✓ PROF-01 through PROF-03, EDIT-01 through EDIT-03, SAFE-01 through SAFE-03 — v3.7

### v3.6 Multiple Resume Templates

- ✓ TPL-01 through TPL-13 — v3.6

### v3.5 Dashboard Improvements & Resume Management

- ✓ DASH-01 through DASH-04, RESM-01 through RESM-03 — v3.5

### v3.4 Interview Tracking

- ✓ INTM-01 through INTM-09, INTCRUD-01 through INTCRUD-05, IND-01, INSTATS-01 through INSTATS-03 — v3.4

### v3.3 Applications Refresh

- ✓ APP-01 through APP-22 — v3.3

### v3.2 Documentation

- ✓ DOCS-01 through DOCS-07 — v3.2

### v3.1 Analysis Convergence

- ✓ ANLY-01 through RELY-02 — v3.1

---

## Context

Project has shipped 15 releases (v3.1 through v4.3) in 7 days.
Tech stack: React, RTK Query, Prisma, Express.
v4.3 shipped: 3 new templates (Two-Column, Executive, Bold), 6 templates total in visual picker, Arial font, stale workflowUtils config fixed.
v4.2 shipped: Template visual improvements, visual template picker, template customization with auto-save, BuildResumeWorkflow refactor, ESLint sensible rules.
v4.1 shipped: Privacy Policy and Terms of Service pages, password reset flow.
v4.0 shipped: One-paste job import with AI extraction.

---

## Current Milestone: v4.4 Cover Letters

**Goal:** Let users build, store, and reuse cover letter templates linked to job applications.

**Target features:**
- Cover letter template library with multiple variants (e.g., Technical, Management)
- CRUD for cover letter templates with title and content
- Integration with Application flow — select cover letter alongside resume when applying
- Edit and update cover letter templates from library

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

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd:transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

---

*Last updated: 2026-03-22 (Phase 124 complete)*

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---

*Last updated: 2026-03-22 after phase 122 (application integration) complete*
