# PO Onboarding: Resume Hub

## 1. Application Overview

Resume Hub is a comprehensive resume building and job application tracking platform designed specifically for software developers. The app helps developers manage their professional documents, build tailored resumes for specific job applications, track opportunities through a Kanban pipeline, and analyze job descriptions for keyword matching to improve application success rates.

The primary value proposition is consolidating three essential job-search activities—resume building, job tracking, and job description analysis—into a single, developer-focused tool with optional AI enhancements.

## 2. Target Audience

**Primary Users:** Software developers and engineers who are:
- Actively job hunting and need to manage multiple applications
- Maintaining professional documents for future opportunities
- Looking to tailor resumes for specific job applications
- Wanting to understand how their skills match job requirements

**Key Pain Points:**
- Managing multiple versions of resumes for different roles
- Tracking applications across various stages (Applied → Interview → Offer → Rejected)
- Identifying keywords missing from their resume when applying to jobs
- Re-entering the same bullet points and achievements across multiple resume versions

## 3. Market Research & Competitor Landscape

| Competitor | Strengths | Gaps |
|-----------|-----------|------|
| Kickresume | AI tailoring, Career Map, many templates | No job tracking |
| Teal | Job tracking + resume + AI in one | Not developer-focused |
| Rezi | ATS optimization focus | No application tracking |
| Reactive Resume | Open source, public profiles | No AI features |

**Unique Positioning:** Resume Hub combines all three core functions (resume building, job tracking, and job description analysis) with a developer-focused approach. The AI features are currently behind a feature flag system, allowing for graceful degradation when AI is disabled.

**Areas for Further Research:**
- Developer community preferences for resume formats and ATS compatibility
- Emerging AI features in competitor products
- Pricing strategies for developer-focused career tools
- Integration opportunities (GitHub, LinkedIn)

## 4. Core Workflows

### Workflow 1: Resume Creation
1. User signs up and completes 3-step onboarding
2. User adds work history, projects, skills, and education
3. User enters resume builder and selects a template
4. User fills in contact header, experience, education sections
5. User exports resume as PDF

### Workflow 2: Job Application Tracking
1. User creates a new job application entry
2. User pastes job description for keyword analysis
3. System shows match score and missing keywords
4. User tailors resume content based on gaps
5. User tracks application status in Kanban board (Applied → Phone Screen → Interview → Offer → Rejected)

### Workflow 3: AI Enhancement (Feature Flagged)
1. User enables AI features via feature flag
2. AI assists with bullet point improvement
3. AI provides resume content suggestions
4. All AI features gracefully degrade when disabled

## 5. Technical Constraints & Architecture

### Tech Stack
- **Frontend:** React 19, Redux Toolkit, Material UI 7, React Router 7
- **Backend:** NestJS 11, PostgreSQL, Prisma 6
- **Authentication:** JWT with Passport (email/password only—no OAuth for v1)
- **NLP:** wink-nlp for job description parsing and keyword extraction
- **PDF:** @react-pdf/renderer + react-pdf-tailwind for resume export
- **Testing:** Vitest

### Key Technical Constraints
- Single-user focus (no team or collaboration features)
- PostgreSQL database required (no other database options)
- Email/password authentication only for v1
- AI features are optional and can be disabled system-wide via feature flag
- Currently 3 resume templates (Classic, Modern, Minimal)

### Architecture Highlights
- Feature flag system at both backend and frontend for AI toggle
- Redux Toolkit for centralized state management
- Zod-based form validation in progress (Feature 90)

## 6. Glossary

| Term | Definition |
|------|------------|
| **ATS** | Applicant Tracking System - software used by employers to filter resumes |
| **Feature Flag** | System-wide toggle to enable/disable AI features with graceful degradation |
| **Bullet Points** | Achievement statements in work history entries |
| **Kanban Board** | Visual application tracking with columns: Applied, Phone Screen, Interview, Offer, Rejected |
| **wink-nlp** | Lightweight NLP library used for keyword extraction from job descriptions |
| **Resume Builder** | Multi-step form flow for creating resumes from profile data |
| **Match Score** | Percentage indicating how well user's skills match job description keywords |

## 7. Recommended Reading/Research

### Immediate Priorities for New PO
1. **Competitor Analysis:** Deep dive into Kickresume, Teal, and Rezi to understand feature gaps and opportunities
2. **User Research:** Interview developers about resume pain points and job search workflows
3. **ATS Compatibility:** Research how major ATS systems (Greenhouse, Lever, Workday) parse resumes

### External Resources
- r/cscareerquestions - Understand developer resume preferences
- Indeed/LinkedIn Job Search trends - Common job description patterns
- ATS vendor documentation - Understand parsing limitations

### Internal Documentation
- `.pm/PROJECT.md` - Full project context and technical decisions
- `.pm/SCOPE.md` - Current MVP boundaries and in-progress features
- `.pm/ROADMAP.md` - Future feature roadmap and competitive landscape

---

*Generated by `/pm:po-onboard`*
