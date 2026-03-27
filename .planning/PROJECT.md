# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, sharing privacy-safe public resumes, and improving outcomes through explainable analysis.

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Validated (Shipped)

### v4.6 Streamlined Builder Flow

- ✓ QS-01: Quick Setup renders as first step when !resumeId && !jobId — phase 137
- ✓ QS-06: Resume name auto-fills from job.company when job selected, manual override available — phase 137
- ✓ INT-01: setDraft(preconfiguredDraft) + setStep('review-export') dispatched on Start Building — phase 137
- ✓ INT-02: Contact info pre-fills from user profile via getProfile() — phase 137
- ✓ NAV-03: Draft selections contain empty arrays for workHistoryBulletIds, skillIds, projectIds — phase 137
- ✓ QS-02: Quick Setup displays toggles for Work History, Projects, Skills, Cover Letter — phase 138
- ✓ QS-03: User can toggle off any section to deselect all items — phase 138
- ✓ QS-04: User can expand collapsed section to deselect specific items inline — phase 138
- ✓ QS-05: User can toggle Cover Letter on/off and select Auto-Pilot or Manual mode — phase 138
- ✓ ORG-02: Empty sections are collapsed but visible with "Add" affordance — phase 138
- ✓ ORG-01: New drafts use standard resume order: Work History, Education, Skills, Projects — phase 139
- ✓ ORG-03: User can drag sections to reorder them in OrganizeSectionsStep — phase 139
- ✓ REV-01: After confirming Quick Setup, summary shows: skill count, bullet count, project count, cover letter status — phase 141
- ✓ REV-02: User has 30 seconds to undo Quick Setup selections via "Undo" button — phase 141
- ✓ REV-03: After Quick Setup confirmation, user lands on Review & Export step — phase 141
- ✓ NAV-01: Streamlined flow has maximum 3 steps: Quick Setup → (optional Cover Letter) → Review & Export — phase 141
- ✓ NAV-02: No separate Experience, Projects, or Skills steps — content selected on Quick Setup page — phase 141
- ✓ QS-07: Start Fresh button resets all Quick Setup state without confirmation dialog — phase 142
- ✓ INT-03: Tailoring Insights button visible when jobId set, hidden when null — phase 142

### v4.5 AI Auto-Pilot Cover Letters

- ✓ APLT-03: Resume bullets passed to generateDraft when auto-pilot triggers — phase 132
- ✓ APLT-04: Bullet selection — keyword-based (AI flag OFF) and LLM-assisted (AI flag ON) — phase 132
- ✓ APLT-05: Per-block review UI shows generated content before committing — phase 133
- ✓ APLT-06: Block-level confidence indicator displayed — phase 133
- ✓ APLT-07: User can regenerate individual blocks — phase 133
- ✓ APLT-09: Accept All applies draft to all blocks with one click — phase 134
- ✓ APLT-10: Reject All / Discard clears draft and resets — phase 134
- ✓ APLT-11: Diff visibility per block (before/after) — phase 134
- ✓ APLT-12: Fabrication warnings for AI-invented facts — phase 134
- ✓ APLT-13: Accept All blocked when any block has low confidence — phase 134
- ✓ APLT-14: Ollama errors throw instead of returning fallback — phase 135
- ✓ APLT-15: Error alert with Retry + Dismiss, Accept All gated on error, error clears on edit — phase 135

### v4.4 Cover Letters

- ✓ CL-01: User can create a cover letter template — phase 120
- ✓ CL-02: User can view a list of all their cover letter templates — phase 120 + 121
- ✓ CL-03: User can edit an existing cover letter template — phase 120 + 121
- ✓ CL-04: User can delete a cover letter template — phase 120 + 121
- ✓ CL-05: Cover letter template library UI (list, create/edit/delete dialogs, routing) — phase 121
- ✓ CL-06: Cover letter templates support categories (Technical, Management, Creative) — phase 120 + 121
- ✓ APP-01: Application model includes optional coverLetterId reference — phase 120
- ✓ APP-02: User can select a cover letter template from a dropdown when creating/editing an application — phase 122
- ✓ APP-03: User can view which cover letter template is linked to an application from the list view — phase 122
- ✓ APP-04: User can remove/unlink a cover letter by selecting "No cover letter" option — phase 122
- ✓ PER-01: {{company}} placeholder substitution — phase 124
- ✓ PER-02: {{jobTitle}} placeholder substitution — phase 124
- ✓ PER-03: {{hiringManager}} placeholder with "Hiring Manager" fallback — phase 124
- ✓ PER-04: Live preview modal shows personalized cover letter with substituted values — phase 125
- ✓ PER-05: Validation error shown when placeholders are unfilled before PDF generation — phase 125
- ✓ PDF-01: User can download a cover letter as PDF — phase 126
- ✓ PDF-02: Cover letter PDF uses same design tokens (font, theme color) as paired resume — phase 126 + 130
- ✓ PDF-03: Cover letter PDF is ATS-friendly — phase 126
- ✓ BRW-01: User can include or skip cover-letter authoring inside Build Resume via explicit checkbox — phase 128
- ✓ BRW-02: User can start from a saved cover-letter template and edit structured block content — phase 128
- ✓ BRW-03: Build Resume cover-letter authoring shows job-linked prompts without auto-generating — phase 128
- ✓ CL-08: AI-generated cover letter drafts from job description (explicitly added) — phase 129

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

Project has shipped 17 releases (v3.1 through v4.5) in under a week.
Tech stack: React, RTK Query, Prisma, Express, Ollama (local AI).
v4.5 shipped: AI Auto-Pilot Cover Letters — single-click full draft generation, resume-aware personalization, per-block review UI with confidence indicators, Accept All/Reject All, fabrication warnings, explicit error handling. 5 phases, 8 plans. Tech debt: edit-lock not wired, per-block reject stub, LLM bullet selection stub.
v4.4 shipped: Full cover letter system — template library, CRUD, clone, personalization ({{company}}, {{jobTitle}}, {{hiringManager}}), preview with substitution, PDF generation, Build Resume workflow integration, and AI assistance (keywords + draft generation). 11 phases, 25+ plans.
v4.3 shipped: 3 new templates (Two-Column, Executive, Bold), 6 templates total in visual picker, Arial font.
v4.2 shipped: Template visual improvements, visual template picker, template customization with auto-save, ESLint sensible rules.

---

## Current Milestone: v4.6 Streamlined Builder Flow

**Goal:** Reduce builder steps from 8 to 3 max by replacing click-through with smart defaults.

**Target features:**
- Quick Setup Page — single first page with all toggles (Work History, Projects, Skills, Cover Letter)
- Inline deselection — no separate step for simple bullet/project deselection
- Auto-organize — standard resume order by default, Organize step collapsed/optional
- Cover Letter step only when enabled, with Auto-Pilot inline

**Result:** Users go from 8 steps → 1-3 steps. Most users accept defaults and finish in 1 click.

---

## Previous Milestone: v4.5 AI Auto-Pilot Cover Letters

**Shipped:** 2026-03-24
**Goal:** Make cover letter creation quicker and easier with AI auto-pilot — full draft generation with resume-aware personalization, single-click trigger, and Accept All review UX.

**Delivered:**
- Full draft auto-generation (all blocks in one call) ✓
- Resume bullets wiring for personalized content ✓
- Accept All / Reject All with diff visibility and fabrication prevention ✓
- Confidence-conditional Accept All gate ✓
- Explicit error handling (no silent Ollama failures) ✓

**Known gaps (tech debt):**
- APLT-08: `canAutoPilot` doesn't check `hasUserEdited` — edit-lock not gating button
- APLT-05: Per-block `handleRejectBlock` is empty stub
- LLM-assisted bullet selection not wired (stubbed)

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
| Keyword highlighting in cover letter preview | Needs keyword extraction integration (CL-07) |
| Additional placeholders ({{senderName}}, {{date}}, {{companyAddress}}) | PER-06 deferred to future release |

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

*Last updated: 2026-03-27 after phase 142 shipped*

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---

*Last updated: 2026-03-22 after phase 122 (application integration) complete*
