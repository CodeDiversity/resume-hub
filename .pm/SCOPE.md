# Scope: Resume Hub

## Core Flow
A developer signs up, adds their work history and skills, creates a resume, pastes a job description to analyze match score, tailors their resume based on gaps, exports as PDF, and tracks the application in a Kanban board. AI features enhance bullet points and resume content but are optional.

## In Scope (v4.0 Next)
- ✅ **AI Feature Flag System** — System-wide toggle to enable/disable all AI features
  - Backend: `server/src/feature-flags/`
  - Frontend: `client/src/features/feature-flags/`
  - Graceful degradation when AI disabled
- ✅ **Feature 94: Legal Pages** — Privacy Policy and Terms of Service pages with shared LegalFooter
  - `client/src/features/legal/` - Privacy policy, terms of service, LegalFooter component
  - `/privacy` and `/terms` routes registered in `client/src/routes.tsx`
  - Both pages are public (accessible without auth)
  - LegalFooter composed into PublicLayout and MainLayout
- ✅ **Error Handling** — Error boundaries and skeleton loaders → `client/src/components/common/ErrorBoundary.tsx`
- ✅ **Navigation** — Breadcrumbs on key pages → `client/src/components/common/BreadcrumbsNav.tsx`
- ✅ **Onboarding** — 3-step guided setup for new users → `client/src/components/onboarding/`
- ✅ **Success Feedback** — Snackbar notifications on form submissions → `client/src/features/ui/components/SnackbarProvider.tsx`
- ✅ **Phase 87: Builder Contact Editing and Preview** — New Contact Header step for editing resume contact fields
  - `ContactHeaderStep.tsx`, `templateHeader.ts`, `builderSlice.ts`
- ✅ **Feature 90: Form Validation** — Zod-based inline validation on all forms
  - Auth forms: `shared/src/forms/auth.schema.ts`
  - Profile forms: `shared/src/forms/profile.schema.ts`
  - Application forms: `client/src/features/applications/components/forms/`
  - Resume builder forms: Work History, Project, Education, Training
- ✅ **Feature 91: Header Auto-Population** — Pre-populate resume header from user profile when creating new resumes
  - `BuildResumeWorkflow.tsx` (profile fetch on new resume)
  - `ContactHeaderStep.tsx` (loading state with skeletons)
  - Graceful degradation when profile fetch fails
- ✅ **Feature 92: E2E Testing with Playwright** — End-to-end test infrastructure and test coverage
  - `playwright.e2e.config.ts` — Playwright config with webServer support
  - `client/tests/e2e/auth.spec.ts` — 5 auth tests (register, login, logout, errors)
  - `client/tests/e2e/resume.spec.ts` — 4 resume tests (create, list, export PDF)
  - Test fixtures for auth and database setup
  - npm scripts: `test:e2e`, `test:e2e:ui`, `test:e2e:headed`
- ✅ **Feature 93: One-Paste Job Import** — Parse job description to prefill application fields
  - ✅ Phase 102: Core Job Import (deterministic parsing + review UI)
  - ✅ Phase 103: AI-Assisted Extraction (optional AI behind feature flag)
  - ✅ Phase 104: Job Form Integration (prefill + keyword integration)
  - UI: `JobImportModal.tsx` component for paste + preview
  - Backend: POST `/parser/extract-job` endpoint
  - Parsing: wink-nlp + regex for deterministic extraction
  - Keywords displayed on `JobCard.tsx` with "Tailor Resume" button

## Out of Scope
- OAuth/social login — email + password sufficient for v1
- Admin dashboard
- Team/collaboration features
- Public resume hosting/sharing
- Multiple user roles
- Advanced analytics

## Later (Post-v1.1)
- AI-powered bullet point generation
- Resume templates (more than current 3)
- Cover letter generation
- Application outreach automation
- LinkedIn integration

## Non-Goals
- Mobile app (responsive web is enough)
- Multi-language support
- Real-time notifications

## Risks
1. **Form validation scope creep** — Phase 8 has many forms to validate; may need to prioritize
2. **PDF compatibility** — ATS systems parse PDFs differently; may need template adjustments

## Assumptions
- Users have work history to input (not building from scratch)
- Job market context is US-based
- PDF export is the primary output format
