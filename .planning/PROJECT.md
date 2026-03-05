# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, and tracking outcomes to improve over time. Target users: all tech roles (engineers, PMs, designers, etc.).

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Current State

**Shipped Version:** v2.4 (2026-03-05)

**Features:**
- **User Profile & Settings**: Full control over personal data, credentials, and data portability.
- **Job Analysis & Keyword Matching**: Users can analyze job descriptions, see keyword matches and gaps, and get actionable suggestions to tailor their resumes.
- **End-to-End Tailoring Workflow**: Seamlessly move from job analysis to resume building with a single click.
- **In-Flow Content Creation**: Create new bullets and skills directly within the resume building workflow.

## Next Milestone Goals: v3.0 Resume Performance & Sharing (Planned)

**Goal:** Provide insights into resume performance and enable seamless sharing with recruiters.

**Target features:**
- Resume view tracking and analytics.
- Public/Sharable resume links with custom slugs.
- Quick-apply integrations for popular job boards.
- Feedback solicitation from trusted peers/mentors.

<details>
<summary>Previous Milestones & Project Details</summary>

## Requirements

### Validated

- ✓ Landing page with value proposition and email capture — v1.0
- ✓ Email capture with 3 questions (role, volume, current tool) — v1.0
- ✓ Auth + user profile basics — v1.0
- ✓ Bullet Library (create/edit bullets with tags) — v1.0
- ✓ Guided Bullet Intake (templates + structured fields) — v1.0
- ✓ Job capture (paste JD, save metadata) — v1.0
- ✓ JD Parser (extract keywords, show coverage score) — v1.0
- ✓ Resume Assembler (selection, ordering, export to PDF) — v1.0
- ✓ Application Tracker (stages: applied → screened → rounds → offer/reject) — v1.0
- ✓ Error boundaries with retry functionality — v1.1
- ✓ Skeleton loaders on all data pages — v1.1
- ✓ Breadcrumb navigation on key pages — v1.1
- ✓ Inline form validation on all forms — v1.1
- ✓ 3-step onboarding flow for new users — v1.1
- ✓ Redux Toolkit for global state management — v1.1
- ✓ Feature-based component organization — v1.1
- ✓ Success snackbar feedback system — v1.1
- ✓ Polish and integration fixes — v1.1
- ✓ Persistent navigation bar with links to all main pages — v1.2
- ✓ Mobile-responsive navigation with drawer for smaller screens — v1.2
- ✓ Work History tracking with CRUD + date overlap validation — v2.0
- ✓ Work History import from text/LinkedIn — v2.0
- ✓ Job-Bullet Association (link bullets to work history) — v2.0
- ✓ Projects section with full CRUD — v2.0
- ✓ Skills section with categories and proficiency — v2.0
- ✓ Education section with full CRUD — v2.0
- ✓ Training section with full CRUD — v2.0
- ✓ Section visibility toggles (show/hide per resume) — v2.0
- ✓ Section drag-drop reordering — v2.0
- ✓ PDF export with all sections — v2.0
- ✓ Work History selection in Resume Builder — v2.1
- ✓ Work History section management (reorder, visibility) — v2.1
- ✓ Work History in PDF output — v2.1
- ✓ Work History in Resume Preview — v2.1
- ✓ Job Analysis & Keyword Matching — v2.3
- ✓ User Profile & Settings — v2.4

### Out of Scope

- DOCX export — PDF sufficient for v1, prioritize simpler implementation
- AI-generated content — user-authored only
- Chrome extension — Phase 2+
- LinkedIn integration — API restrictions, manual entry with suggestions
- ATS integration — Phase 2+
- Multi-client/coach mode — separate pricing tier

## Context

- **Tech Stack:** Vite + React 19 (client), NestJS + Prisma (server), PostgreSQL
- **Lines of Code:** ~38,000+ TypeScript (added ~2,000 in v2.1)
- **Tests:** 266+ tests passing
- **Milestones:** v1.0 (2026-02-25), v1.1 (2026-02-26), v1.2 (2026-02-27), v2.0 (2026-03-01), v2.1 (2026-03-03), v2.2 (2026-03-03), v2.3 (2026-03-04), v2.4 (2026-03-05)
- **Status:** v3.0 planning in progress

## Constraints

- **No AI writing**: Users author their own bullets — credibility differentiator
- **Data portability**: Export to standard formats (PDF first, JSON later)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Start with landing page + concierge test | Validate before coding | ✓ Built landing page, concierge test deferred |
| PDF export first | Simpler to implement | ✓ Implemented with @react-pdf/renderer |
| No AI generation | Trust/privacy positioning | ✓ User-authored only |
| Stack: Vite + React + NestJS | Better developer experience | ✓ Migrated from Next.js mid-project |
| Database: PostgreSQL + Prisma | Standard ORM, type-safe | ✓ Working with PrismaClient |
| MUI for UI | Rapid development | ✓ MUI v7 installed |
| Redux Toolkit for state | Global state management | ✓ RTK Query implemented |
| Feature-based organization | Co-locate state + UI | ✓ Features directories created |
| Work History as separate model | Avoid confusion with Job applications | ✓ Implemented WorkHistory model |
| Resume sections as JSON in Resume model | MVP approach, avoids migration | ✓ Working, can evolve later |
| Regex-based work history import | Lightweight parsing without AI | ✓ Confidence scoring implemented |
| Decimal phase numbering for gaps | Clear insertion semantics | ✓ Used for gap closure phases |
| Gap-closure phases | Close audit findings before milestone ship | ✓ Phases 26-29 added for fixes |
| No AI writing for Keywords | Matching against existing bullet/skill library only | ✓ Good |

---

## Previous Milestone: v2.4 User Profile & Settings

**Status:** ✅ SHIPPED 2026-03-05

**Delivered:**
- User Profile Foundation (fullName, email, phone, city, state, links)
- Account Settings (Email/Password change with bcrypt)
- Data Management (Clean Portable JSON Export)
- Secure Account Deletion (Prisma Cascade)
- UX Polish (Skeleton loaders, robust error states)

---

## Previous Milestone: v2.3 Job Analysis & Keyword Matching

**Status:** ✅ SHIPPED 2026-03-04

**Delivered:**
- Keyword Extraction & Highlighting
- Weighted Match Analysis
- Intelligent Content Gaps
- Seamless Resume Tailoring
- In-Flow Content Creation
- Existing Skill Suggestions

---

## Previous Milestone: v2.2 UX Foundation

**Status:** ✅ SHIPPED 2026-03-03

**Delivered:**
- Unified Theme Foundation: Centralized semantic theme contract and interaction states with automated a11y/visual regression gates.
- Task-Oriented Navigation IA: Reorganized navigation for faster discovery with full desktop/mobile parity.
- In-Flow Bullet Creation: Seamless inline bullet creation and work-history linking within the Build Resume workflow.
- Output Integrity: Standardized Resume Preview and PDF parity, and hardened user feedback.

---

## Previous Milestone: v2.1 Work History Integration

**Status:** ✅ SHIPPED 2026-03-03

**Delivered:**
- Work History Selection: Checkbox list, bullet selection per job
- Section Management: Drag-drop reordering, visibility toggles
- PDF Rendering: Work History section in PDF output
- Preview Integration: ResumePreview displays Work History with selected bullets

**Key Fixes:**
- Fixed WorkHistorySelector/BulletSelector independent selection
- Fixed ResumePreview bullet filtering to match PDF
- Fixed visual alignment in WorkHistorySelector

---

## Previous Milestone: v2.0 Resume Builder Enhancement

**Status:** ✅ SHIPPED 2026-03-01

**Delivered:**
- Work History: CRUD + date validation + import from text/LinkedIn
- Job-Bullet Association: Link bullets to jobs
- Resume Sections: Projects, Skills, Education, Training (full CRUD)
- Section Management: Visibility toggles, drag-drop reordering, PDF export

</details>
