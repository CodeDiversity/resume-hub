# Roadmap: Resume Hub

**Last updated:** 2026-03-18 (Feature 95 added - Password Reset)

## Current State
A comprehensive resume building and job application tracking app for developers at v4.0. Core flows working: resume building, job tracking, AI-powered tailoring, PDF export. Legal pages (Privacy Policy, Terms of Service) implemented. Ship-check audit completed with 2 remaining launch blockers identified.

---

## 🚨 Launch Blockers (Must Fix Before Ship)

*(None - Legal Pages COMPLETE)*

---

## Quality Warnings (Should Fix Before Launch)

*(Password Reset Flow elevated to Feature 95)*
*(Fix README elevated to Feature 96 — COMPLETE)*

### Deployment Config
- **Why:** No deployment docs = hard to ship.
- **Impact:** Medium · **Effort:** S
- **Details:** Add Dockerfile or vercel.json, document deployment steps.
- **Depends on:** None

### 404 Page
- **Why:** Unmatched routes redirect to home silently. Users confused when URL is wrong.
- **Impact:** Low · **Effort:** S
- **Details:** Create dedicated 404 page component with navigation back.
- **Depends on:** None

---

## Features Implemented

- [x] **Feature 90: Form Validation** — Zod-based inline validation (Implemented)
- [x] **Feature 91: Resume Builder Header Auto-Population** — Pre-populate from profile (Implemented v3.13)
- [x] **Feature 92: E2E Testing with Playwright** — 9 E2E tests covering auth, resume, export
- [x] **Feature 93: One-Paste Job Import** — Parse job descriptions to prefetch fields (Phases 102-104 complete)
- [x] **Feature 95: Password Reset Flow** — Forgot/reset password with email tokens (Implemented)
- [x] **Feature 96: Fix README** — Replace boilerplate README with proper setup docs (Implemented)

---

## Feature Details

### Feature 94: Legal Pages ✅ COMPLETE
**Goal**: Create Privacy Policy and Terms of Service pages required for legal compliance before launch.

**Depends on**: Nothing

**Requirements**:
- Privacy Policy page at /privacy route ✅
- Terms of Service page at /terms route ✅
- Links in app footer ✅

**Success Criteria** (what must be TRUE):
1. ✅ Privacy Policy page renders at /privacy with appropriate content
2. ✅ Terms of Service page renders at /terms with appropriate content
3. ✅ Both pages are linked from the app footer (LegalFooter in both layouts)
4. ✅ Pages are accessible without authentication (public routes)

**Implementation:** GSD Phases 106-01 (pages), 106-02 (footer)
**Files:** `client/src/features/legal/`

Tasks:
- [x] 94-01: Create Privacy Policy page component
- [x] 94-02: Create Terms of Service page component
- [x] 94-03: Add routes for /privacy and /terms
- [x] 94-04: Add footer links to both pages
- [x] 94-05: Ensure routes are public (no auth required)

---

### Feature 95: Password Reset Flow ✅ COMPLETE
**Goal**: Add forgot password / reset password flow so users can recover their accounts when they forget passwords.

**Depends on**: Nothing (独立功能)

**Requirements**:
- Forgot Password page at /forgot-password route ✅
- Reset Password page at /reset-password route (with token) ✅
- Email token generation and validation ✅
- Password reset email delivery (or console log for dev) ✅ (console.log dev mode)
- Token expiry after set time (e.g., 1 hour) ✅

**Success Criteria** (what must be TRUE):
1. User can request password reset by entering email ✅ (forgotPassword in auth.service.ts)
2. User receives reset token (or sees console log in dev) ✅ (console.log at auth.service.ts:145)
3. User can set new password using valid token ✅ (resetPassword in auth.service.ts)
4. Invalid/expired tokens are rejected with clear error ✅ (BadRequestException at auth.service.ts:168)
5. Old password no longer works after reset ✅ (passwordChangedAt updated)

**Implementation Status:**
- Backend: auth.service.ts has forgotPassword() and resetPassword() ✅
- Client: ForgotPasswordPage, ResetPasswordPage ✅
- Routes: /forgot-password, /reset-password/:token registered ✅
- "Forgot Password?" link on LoginForm ✅
- v4.1 audit: 15/15 requirements SATISFIED

Tasks:
- [x] 95-01: Add ForgotPasswordPage component with email input ✅
- [x] 95-02: Add ResetPasswordPage component with new password input ✅
- [x] 95-03: Add auth routes for /forgot-password and /reset-password/:token ✅
- [x] 95-04: Add password reset token generation and storage ✅
- [x] 95-05: Add reset password endpoint in backend ✅
- [x] 95-06: Add token expiry validation ✅
- [ ] 95-07: Add integration tests for reset flow (pending)

**Note:** Phase 01-03 (client pages and routing) verified as done per v4.1 audit, but Plan 01-03 was not formally executed.

---

### Feature 96: Fix README
**Goal**: Replace boilerplate README with proper Resume Hub setup documentation.

**Depends on**: Nothing

**Requirements**:
- Setup instructions (npm install, database setup, env config)
- Running dev server instructions
- Brief feature overview for new users

**Success Criteria**:
1. README contains step-by-step setup for local development
2. README documents all required environment variables
3. README includes how to run the dev server

Tasks:
- [ ] 96-01: Replace boilerplate README with proper setup docs
- [ ] 96-02: Document environment variables from .env.example
- [ ] 96-03: Add "Getting Started" section with run commands

---

## Competitive Landscape

| Competitor | Strengths | Gaps |
|-----------|-----------|------|
| Kickresume | AI tailoring, many templates | No job tracking |
| Teal | Job tracking + resume + AI | Not developer-focused |
| Rezi | ATS optimization focus | No application tracking |
| Reactive Resume | Open source, public profiles | No AI features |

---

## Horizon 1 — Now (Next 2-4 weeks)
Quick wins and high-impact improvements.

### Additional Resume Templates
- **Why:** Users want variety for different job types.
- **Impact:** High · **Effort:** S
- **Details:** Add 3 more templates: Developer-focused (GitHub/tech stack), Executive (formal), Academic (publications)
- **Depends on:** None

### Cover Letter Generation
- **Why:** Common pain point. Most competitors offer this.
- **Impact:** Medium · **Effort:** M
- **Details:** Add cover letter builder with templates, per-job customization, optional AI enhancement
- **Depends on:** None

---

## Horizon 2 — Next (1-3 months)
Expand the value proposition.

### ATS Scoring Simulator
- **Why:** ATS compatibility is a top developer concern. Competitors emphasize this.
- **Impact:** High · **Effort:** L
- **Details:** Build simulator that parses resumes like major ATS systems (Greenhouse, Lever). Score formatting, keyword density, structure. Provide optimization suggestions.
- **Depends on:** Form Validation (done)

---

## Horizon 3 — Later (3-6 months)
Strategic bets.

*No features approved in this horizon.*

---

## Horizon 4 — Long-Term & Potential Ideas (6+ months)
Moonshots and ideas needing validation.

### Monetization & Payment System
- **Concept:** Free tier + paid tier with Stripe integration.
- **Hypothesis:** If we add payments, we cover hosting costs and generate revenue.

### AI Interview Prep
- **Concept:** Practice mock technical interviews with AI based on target role and resume.
- **Hypothesis:** If we build this, we become the all-in-one job search platform.

### Salary Negotiation Tool
- **Concept:** Data-driven salary insights based on experience, skills, location.
- **Hypothesis:** If we add this, users stay on platform longer.

### Job Market Analytics
- **Concept:** Aggregate job market trends—skills in demand, salary trends, company hiring patterns.
- **Hypothesis:** If we surface this, users check app regularly for insights.

---

## Deferred (Not Planned)
- LinkedIn Import — Complex API, privacy concerns
- Email Integration — High effort, requires OAuth
- Application Outreach Automation — Too spammy
- Template Marketplace — Revenue complexity

---

## Progress

| Feature | Status |
|---------|--------|
| 90. Form Validation | ✅ Implemented |
| 91. Resume Builder Header Auto-Population | ✅ Implemented |
| 92. E2E Testing with Playwright | ✅ Implemented |
| 93. One-Paste Job Import | ✅ Implemented |
| 94. Legal Pages (Privacy, Terms) | ✅ Implemented |
| 95. Password Reset Flow | ✅ Implemented |
| 96. Fix README | ✅ Implemented |
| Quality Fixes (Deployment, 404) | 🟡 Not started |

---

*Generated by PM Assistant. Run `/pm:roadmap --refresh` to update.*
