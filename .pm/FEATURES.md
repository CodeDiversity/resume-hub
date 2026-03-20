# Features: Resume Hub

**Last synced:** 2026-03-19
**Feature:** 94 (Legal Pages - COMPLETE)

## Implemented ✅

### Authentication & User Management
- **User Registration** — Sign up with email and password
  - Files: `client/src/features/auth/components/RegisterForm.tsx`, `server/src/auth/auth.controller.ts`
- **User Login** — Email/password authentication with JWT
  - Files: `client/src/features/auth/components/LoginForm.tsx`, `server/src/auth/`
- **Profile Management** — View and edit user profile
  - Files: `client/src/pages/ProfilePage.tsx`, `server/src/users/`

### Data Management

#### Work History
- **Work History CRUD** — Add, edit, delete work experience
  - Files: `client/src/features/work-history/`, `server/src/work-history/`

#### Projects
- **Project Management** — Add, edit, delete personal projects
  - Files: `client/src/features/projects/`, `server/src/projects/`

#### Skills
- **Skill Management** — Add, edit, delete technical skills
  - Files: `client/src/features/skills/`, `server/src/skills/`

#### Education
- **Education History** — Add, edit, delete education entries
  - Files: `client/src/features/education/`, `server/src/education/`

#### Training
- **Training Records** — Add, edit, delete training/certifications
  - Files: `client/src/features/training/`, `server/src/training/`

### Bullet Library
- **Bullet Point Management** — Create, edit, delete achievement bullets
  - Files: `client/src/features/bullets/`, `server/src/bullets/`
- **Bullet Templates** — Reusable bullet point templates
  - Files: `server/src/bullets/bullets.controller.ts` (BulletTemplate model)

### Job Management
- **Job Listings** — View saved job postings
  - Files: `client/src/features/jobs/components/JobList.tsx`, `server/src/jobs/`
- **Job Detail View** — View individual job posting details
  - Files: `client/src/pages/JobDetailPage.tsx`

### Job Analysis (AI Feature)
- **Job Description Parser** — NLP-based extraction of keywords and requirements
  - Files: `server/src/parser/`, uses wink-nlp
- **Match Scoring Algorithm** — Weighted scoring (0-100) based on user profile vs job
  - Files: `client/src/features/jobs/components/MatchGauge.tsx`, `client/src/features/jobs/components/MatchComparison.tsx`
- **Priority Recommendations** — Ranked suggestions for resume tailoring
  - Files: `client/src/features/jobs/components/ScoreFactorBreakdown.tsx`, `client/src/features/jobs/components/EnhancedSuggestionItem.tsx`

### Resume Building
- **Multi-step Resume Builder** — Step-by-step resume creation workflow
  - Files: `client/src/features/resumes/components/build-resume/`, `client/src/pages/BuildResumePage.tsx`
- **Contact Header Step** — Dedicated step for editing resume contact fields (Full Name, Professional Title, Email, Phone, LinkedIn, Website, Location)
  - Files: `client/src/features/resumes/components/build-resume/steps/ContactHeaderStep.tsx`, `client/src/features/resumes/utils/templateHeader.ts`
- **Resume Templates** — Classic, Modern, Minimal templates
  - Files: `client/src/features/resumes/components/templates/`
- **PDF Export** — Generate downloadable PDF resumes
  - Files: `client/src/features/resumes/components/ResumePDF.tsx`, `@react-pdf/renderer`
- **Tailoring Panel** — Incorporate matched/missing keywords into resume
  - Files: `client/src/features/resumes/components/build-resume/TailoringPanel.tsx`

### Application Tracking
- **Kanban Board** — Drag-and-drop pipeline (APPLIED, INTERVIEW, OFFER, REJECTED, GHOSTED)
  - Files: `client/src/features/applications/components/ApplicationKanban.tsx`
- **Application List View** — Tabular application overview
  - Files: `client/src/features/applications/components/ApplicationList.tsx`
- **Interview Rounds** — Track interview stages with dates and notes
  - Files: `client/src/features/interviews/`, `server/src/interviews/`
- **Application Stats** — Dashboard with response rate, interview count, offers
  - Files: `client/src/features/applications/components/ApplicationStats.tsx`

### Public Features
- **Public Resume View** — Share resume via unique slug
  - Files: `client/src/features/resumes/components/PublicResumeView.tsx`, `server/src/resumes/public-resumes.controller.ts`

### UX/UI Infrastructure

#### Error Handling
- **Error Boundaries** — Catch component crashes with recovery UI
  - Files: `client/src/components/common/ErrorBoundary.tsx`
- **Skeleton Loaders** — Loading placeholders for async content
  - Files: Used in `BulletLibrary.tsx`, `JobList.tsx`, `ApplicationsPage.tsx`, `BuildResumePage.tsx`

#### Navigation
- **Breadcrumbs** — Hierarchical navigation context
  - Files: `client/src/components/common/BreadcrumbsNav.tsx`

#### Onboarding
- **3-Step Onboarding** — Guided setup for new users (Welcome → Add Job → Add Bullet)
  - Files: `client/src/components/onboarding/`, `client/src/pages/OnboardingPage.tsx`

#### Feedback
- **Snackbar Notifications** — Success/error feedback on form submissions
  - Files: `client/src/features/ui/components/SnackbarProvider.tsx`

#### Legal Compliance
- **Privacy Policy Page** — Public legal disclosure at /privacy route
  - Files: `client/src/features/legal/pages/PrivacyPolicyPage.tsx`, `client/src/features/legal/content/privacyPolicyContent.ts`
- **Terms of Service Page** — Public terms at /terms route
  - Files: `client/src/features/legal/pages/TermsOfServicePage.tsx`, `client/src/features/legal/content/termsOfServiceContent.ts`
- **Legal Footer** — Shared footer with legal links in both PublicLayout and MainLayout
  - Files: `client/src/features/legal/components/LegalFooter.tsx`

### AI Features (Feature Flag Protected)
- **AI Bullet Rewriting** — Rewrite bullets with AI for better impact
  - Files: `client/src/features/resumes/components/build-resume/__tests__/AiRewriteDialog.test.tsx`, `server/src/resumes/resume-ai.controller.ts`
- **AI Resume Enhancement** — AI-powered suggestions for resume content
  - Files: `server/src/resumes/resume-ai.controller.ts`
- **Feature Flag System** — System-wide toggle for AI features
  - Files: `server/src/feature-flags/`, `client/src/features/feature-flags/`

### Form Validation (v3.12)
- **Zod-based Validation** — Inline validation on all forms using Zod schemas
  - Files: `shared/src/forms/auth.schema.ts`, `shared/src/forms/profile.schema.ts`, `shared/src/forms/application.schema.ts`
- **Client-side Validation** — React Hook Form with zodResolver for real-time feedback
  - Files: All form components in `client/src/features/*/components/forms/`
- **Server-side Validation** — NestJS ZodValidationPipe for API validation
  - Files: `server/src/decorators/zod-validation.decorator.ts`

### Resume Building (v3.13)
- **Header Auto-Population** — Pre-populate resume header with user profile data when creating new resumes
  - Files: `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`, `client/src/features/resumes/components/build-resume/steps/ContactHeaderStep.tsx`
  - Fetches profile via getProfile() API, maps to header fields (name, email, phone, LinkedIn, website, location)
  - Shows loading skeletons during fetch
  - Graceful degradation: empty fields if profile fetch fails

### One-Paste Job Import (v4.0)
- **Job Import Modal** — Paste job description to extract structured fields
  - Files: `client/src/features/jobs/components/JobImportModal.tsx`, `client/src/features/jobs/services/jobImport.ts`
  - Two-step flow: paste → review with editable fields
- **Deterministic Parser** — Extract title, company, location, remote status using regex patterns
  - Files: `server/src/parser/parser.service.ts`, `server/src/parser/parser.controller.ts`
  - Confidence scoring with visual badges (HIGH/MEDIUM/LOW)
- **Keyword Extraction** — Extract skills/keywords for resume tailoring
  - Uses existing `ParserService.extractKeywords()`
  - Keywords displayed on JobCard as chips with "+N more" overflow
- **AI-Assisted Extraction** — Optional AI enhancement behind feature flag
  - Files: `server/src/ai/job-extraction.service.ts`, `server/src/ai/job-extraction.prompt.ts`
  - Quiet fallback to deterministic when AI disabled or fails
- **Job Form Integration** — Imported job prefills JobForm automatically
  - Files: `client/src/pages/JobsPage.tsx`, `client/src/features/jobs/components/JobCard.tsx`
  - Keywords visible on job cards
  - "Tailor Resume" button navigates to build-resume with job ID

### Testing
- **Component Tests** — Vitest tests for key components
- **Test Coverage** — 60+ test files across features
  - Files: `**/*.test.tsx`
- **E2E Testing (v3.14)** — Playwright test suite for critical user flows
  - Files: `playwright.e2e.config.ts`, `client/tests/e2e/auth.spec.ts`, `client/tests/e2e/resume.spec.ts`
  - Coverage: Registration, Login, Logout, Create Resume, List Resume, Export PDF

---

## Partially Implemented ⚠️

- **Feature 95: Password Reset Flow** — Forgot/reset password with token-based flow
  - Files: `client/src/pages/ForgotPasswordPage.tsx`, `client/src/pages/ResetPasswordPage.tsx`, `server/src/auth/auth.service.ts`
  - Backend: forgotPassword() and resetPassword() with bcrypt token hashing
  - Routes: /forgot-password and /reset-password/:token (public)
  - Status: Backend + pages + routes done. Token expiry and one-time use verified.
  - Missing: Integration tests (95-07)

---

## Feature 94: Legal Pages (Complete ✅)
- **Feature:** Add Privacy Policy and Terms of Service pages required for legal compliance
- **Goal:** Meet legal requirements for launch, provide transparency about data handling
- **Scope:** Privacy Policy page, Terms of Service page, LegalFooter component, public routes
- **Status:** Implemented in v4.0 (Phases 106-01, 106-02)
- **Verified:** LEG-01, LEG-02, LEG-03, LEG-04 all verified
- **Files:**
  - `client/src/features/legal/content/privacyPolicyContent.ts` - Privacy policy content module
  - `client/src/features/legal/content/termsOfServiceContent.ts` - Terms of service content module
  - `client/src/features/legal/components/LegalPageLayout.tsx` - Shared page shell with accordions
  - `client/src/features/legal/components/LegalFooter.tsx` - Shared footer with legal links
  - `client/src/features/legal/pages/PrivacyPolicyPage.tsx` - Privacy policy route component
  - `client/src/features/legal/pages/TermsOfServicePage.tsx` - Terms of service route component
  - `client/src/routes.tsx` - Public route registration (/privacy, /terms)
- **Key Features:**
  - Accordion-based layout for scannable long-form legal text
  - Content modules separate legal copy from presentation
  - LegalFooter shared between PublicLayout and MainLayout
  - Both routes are public (no auth required)

---

## Not Started ❌

- Feature 96: Additional Resume Templates — More template options (Developer, Executive, Academic)

---

## Feature 90: Form Validation (Complete ✅)
- **Feature:** Add Zod-based inline validation to all user-facing forms
- **Goal:** Prevent invalid data submission and provide clear error feedback
- **Scope:** Login, Register, Job Form, Bullet Form, Application Form, Work History Form, Project Form, Skills Form, Education Form, Training Form
- **Status:** Implemented in v3.12

---

## Feature 91: Header Auto-Population (Complete ✅)
- **Feature:** Pre-populate resume builder header from user profile
- **Goal:** Eliminate duplicate data entry when creating resumes
- **Scope:** Fetch profile data, map to header fields, handle new vs existing resumes
- **Status:** Implemented in v3.13 (Phase 98)
- **Verified:** 6/6 truths verified - profile fetch, field mapping, loading state, graceful degradation

---

## Feature 92: E2E Testing (Complete ✅)
- **Feature:** Add Playwright E2E tests for key user flows
- **Goal:** Catch integration issues before production
- **Scope:** Authentication, Resume creation, PDF export flows
- **Status:** Implemented in v3.14 (Phases 99-101)
- **Verified:** 14/14 requirements satisfied (AUTH-01 through EXP-02)
- **Files:** `playwright.e2e.config.ts`, `client/tests/e2e/auth.spec.ts`, `client/tests/e2e/resume.spec.ts`
- **CI:** Deferred to v3.15

---

## Feature 93: One-Paste Job Import (Complete ✅)
- **Feature:** Paste job description to prefill application fields and extract keywords
- **Goal:** Eliminate duplicate entry, extract tailoring signals from job postings
- **Scope:** Import modal, deterministic parsing, optional AI extraction, form prefill
- **Status:** Implemented in v4.0 (Phases 102-104)
- **Verified:** 11/11 truths (Phase 102), 7/7 truths (Phase 103), integration verified (Phase 104)
- **Files:**
  - Client: `JobImportModal.tsx`, `JobCard.tsx`, `jobImport.ts`, `ConfidenceBadge.tsx`
  - Server: `parser.service.ts`, `parser.controller.ts`, `job-extraction.service.ts`
- **Key Features:**
  - Two-step modal: paste → review with editable fields
  - Confidence badges (HIGH/MEDIUM/LOW)
  - Keywords extracted and displayed on job cards
  - AI extraction optional behind feature flag
  - Quiet fallback from AI to deterministic
  - "Tailor Resume" button for keyword handoff

---

## Unplanned (Bonus)

- **Lead Tracking** — Lead management functionality
  - Files: `server/src/leads/`

---

*Synced by PM Assistant. Run `/pm:sync` to update.*
