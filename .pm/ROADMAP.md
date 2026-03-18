# Roadmap: Resume Hub

**Last updated:** 2026-03-16

## Features

- [x] **Feature 90: Form Validation** — Add Zod-based inline validation to all user-facing forms (Implemented)
- [x] **Feature 91: Resume Builder Header Auto-Population** — Pre-populate header with user profile data (Implemented v3.13)
- [x] **Feature 92: E2E Testing with Playwright** — Add E2E tests for key user flows (Implemented - 9 E2E tests covering auth, resume, export)
- [x] **Feature 93: One-Paste Job Import** — Parse a pasted job description to prefill application fields and extract tailoring signals (Implemented - Phases 102-104)

---

## Feature Details

### Feature 90: Form Validation
**Goal**: Add Zod-based inline validation to all user-facing forms to prevent invalid data submission and provide clear error feedback
**Depends on**: Nothing
**Requirements**: [Form Validation from Horizon 1]
**Success Criteria** (what must be TRUE):
  1. All forms display inline validation errors when users submit invalid data
  2. Users cannot submit forms without filling required fields
  3. Form validation provides real-time feedback as users type
  4. Invalid email, phone, and URL formats are caught before submission

Tasks:
- [ ] 90-01: Install and configure Zod for form validation
- [ ] 90-02: Add validation schemas for Login and Register forms
- [ ] 90-03: Add validation schemas for Work History, Project, Skills, Education, Training forms
- [ ] 90-04: Add validation schemas for Job Form, Bullet Form, Application Form
- [ ] 90-05: Add inline error display components to all validated forms

---

### Feature 91: Resume Builder Header Auto-Population
**Goal**: Pre-populate resume builder header fields with user data already known from registration/profile
**Depends on**: Feature 90 (Form Validation)
**Success Criteria** (what must be TRUE):
  1. Resume builder header pre-fills name and email from user account data
  2. Users can edit pre-filled data if needed
  3. No duplicate data entry for info already in user's profile

Tasks:
- [ ] 91-01: Add API endpoint to fetch current user's profile data
- [ ] 91-02: Modify resume builder header component to accept pre-filled data
- [ ] 91-03: Wire up the builder flow to pass user data to header form

---

### Feature 92: E2E Testing with Playwright
**Goal**: Add end-to-end tests for critical user flows to catch integration issues before production
**Depends on**: Nothing
**Requirements**: [Horizon 1: E2E Testing]
**Success Criteria** (what must be TRUE):
  1. Login flow works end-to-end (register, login, logout)
  2. Create Resume flow works end-to-end (navigate, fill forms, save)
  3. Export PDF flow works end-to-end (generate, download)
  4. Tests run locally via `npm run e2e`
  5. Tests run on CI for PRs

Tasks:
- [x] 92-01: Install and configure Playwright
- [x] 92-02: Write E2E tests for Login flow (register, login, logout)
- [x] 92-03: Write E2E tests for Create Resume flow
- [x] 92-04: Write E2E tests for Export PDF flow
- [ ] 92-05: Configure CI to run E2E tests on PRs (Deferred to v3.15)

---

### Feature 93: One-Paste Job Import
**Goal**: Let users paste a job description once and have Resume Hub prefill the job/application form while extracting skills and keywords for resume tailoring
**Depends on**: Nothing
**Success Criteria** (what must be TRUE):
  1. Users can paste a full job description into one input and trigger import
  2. The system prefills obvious fields such as company, title, location, and salary when present
  3. The system extracts relevant keywords and skills for downstream resume tailoring
  4. The feature works without AI using deterministic parsing, with AI enhancement only when available behind the existing feature flag
  5. Users can review and edit all imported fields before saving

Tasks:
- [ ] 93-01: Add a one-paste import entry point in the job/application creation flow
- [ ] 93-02: Implement deterministic parsing for structured fields and keyword extraction
- [ ] 93-03: Add optional AI-assisted extraction behind the existing AI feature flag
- [ ] 93-04: Prefill the job/application form with imported values and confidence-aware fallbacks
- [ ] 93-05: Add validation and tests covering import success, partial extraction, and AI-disabled behavior

---

## Current State
A comprehensive resume building and job application tracking app for developers. Helps devs manage their work history, build tailored resumes, track applications, and analyze job descriptions for keyword matching. Currently at v3.10 with AI feature flag system.

## Competitive Landscape
| Competitor | Strengths | Gaps |
|-----------|-----------|------|
| Kickresume | AI tailoring, Career Map, many templates | No job tracking |
| Teal | Job tracking + resume + AI in one | Not developer-focused |
| Rezi | ATS optimization focus | No application tracking |
| Reactive Resume | Open source, public profiles | No AI features |

---

## Horizon 1 — Now (Next 2-4 weeks)
Quick wins and high-impact improvements.

### Form Validation
- **Why:** Users will submit invalid data and need clear feedback. Currently no inline validation exists on any forms.
- **Impact:** High · **Effort:** M
- **Details:** Add Zod-based inline validation to all forms: Login, Register, Job Form, Bullet Form, Application Form, Work History Form, Project Form, Skills Form, Education Form, Training Form
- **Depends on:** None

---

### E2E Testing with Playwright
- **Why:** Catch edge cases and bugs in critical user flows before they reach production. Unit tests miss integration issues.
- **Impact:** Medium · **Effort:** S
- **Details:** Add Playwright for E2E testing. Cover 3 key flows: Login, Create Resume, Export PDF. Run locally (`npm run e2e`) and on CI for PRs.
- **Depends on:** None

---

### One-Paste Job Import
- **Why:** Entering a target job is currently repetitive and slows down the core resume-tailoring flow. Users already paste job descriptions for analysis, so the app should reuse that input to eliminate duplicate entry.
- **Impact:** High · **Effort:** M
- **Details:** Add a paste-once import flow that parses a full job description into application fields and tailoring signals. Use deterministic parsing by default and optionally enhance extraction with AI behind the existing feature flag. No browser extension, URL scraping, or job-board integrations in this phase.
- **Depends on:** None

---

### Additional Resume Templates
- **Why:** Users want variety for different job types. Current 3 templates (Classic, Modern, Minimal) may not suit all industries.
- **Impact:** High · **Effort:** S
- **Details:** Add 3 more templates: Developer-focused (with GitHub/tech stack emphasis), Executive (clean, formal), Academic (publication-focused)
- **Depends on:** None

---

### Cover Letter Generation
- **Why:** Cover letters are a common pain point. Most competitors offer this feature. Users need to customize for each application.
- **Impact:** Medium · **Effort:** M
- **Details:** Add cover letter builder with templates, ability to customize per job, and optional AI enhancement using existing Ollama integration
- **Depends on:** None

---

## Horizon 2 — Next (1-3 months)
Expand the value proposition.

### ATS Scoring Simulator
- **Why:** ATS compatibility is a top concern for developers. Competitors like Rezi and Careerkit emphasize ATS scoring. Users want to know how their resume will be parsed before applying.
- **Impact:** High · **Effort:** L
- **Details:** Build a simulator that parses resumes the way major ATS systems (Greenhouse, Lever) do. Score formatting, keyword density, section structure. Provide optimization suggestions.
- **Depends on:** Form Validation (H1)

---

## Horizon 3 — Later (3-6 months)
Strategic bets.

*No features approved in this horizon.*

---

## Horizon 4 — Long-Term & Potential Ideas (6+ months)
Moonshots, major architectural shifts, or ideas that need more validation before planning.

### Monetization & Payment System
- **Concept:** Free tier + paid tier model with payment integration (Stripe or similar).
- **Why:** Need to cover hosting costs and generate revenue. Target: $30-50/mo break-even.
- **Hosting Costs:** Vercel (free), Railway (~$5/mo), Supabase (free), Groq API (~$5-20/mo)
- **Options:**
  - Simple one-time "Pro" unlock for advanced templates + AI features
  - Stripe integration with subscription tiers
  - Gumroad/Lemon Sqoosh for simple digital goods
- **Status:** Added to Horizon 4 — research pricing strategy post-launch
- **Depends on:** v1 launch and user validation

### Admin Dashboard
- **Concept:** Internal admin UI for managing users, updating NLP taxonomy, and other maintenance functions.
- **Hypothesis:** If we add this, we can fix user data issues without code deploys and support multi-tenant scenarios in v2.
- **Status:** Added to Horizon 4

### AI Interview Prep
- **Concept:** Practice mock technical interviews with AI. Generate questions based on user's target role and resume.
- **Hypothesis:** If we build this, we could become the all-in-one job search platform that guides users from resume to interview.

### Salary Negotiation Tool
- **Concept:** Data-driven salary insights based on user's experience, skills, and location. Integration with levels.fyi or similar data.
- **Hypothesis:** If we add this, users stay on platform longer and we become the complete career toolkit.

### Job Market Analytics
- **Concept:** Aggregate and visualize job market trends—what skills are in demand, salary trends by location, company hiring patterns.
- **Hypothesis:** If we surface this data, users check the app regularly for insights, increasing retention.

---

## Deferred (Not Planned)
- LinkedIn Import — Complex API; many users privacy-concerned
- Email Integration — High effort, requires OAuth, email parsing is messy
- Application Outreach Automation — Too spammy, better as separate product
- Template Marketplace — Revenue model complexity, better to curate first

---

## Progress

| Feature | Progress | Status |
|---------|----------|--------|
| 90. Form Validation | 13/13 | Implemented ✅ |
| 91. Resume Builder Header Auto-Population | 6/6 | Implemented ✅ |
| 92. E2E Testing with Playwright | 4/5 | Implemented ✅ |
| 93. One-Paste Job Import | 0/5 | Not started |

---

*Generated by PM Assistant. Run `/pm:roadmap --refresh` to update.*
