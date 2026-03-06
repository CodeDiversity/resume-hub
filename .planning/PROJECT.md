# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, and tracking outcomes to improve over time. Target users: all tech roles (engineers, PMs, designers, etc.).

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Current State

**Shipped Version:** v2.4 (2026-03-05)
**Delivery Status:** v3.0 implementation complete in repository; milestone audit and archival pending.

**Features:**
- **User Profile & Settings**: Full control over personal data, credentials, and data portability.
- **Job Analysis & Keyword Matching**: Users can analyze job descriptions, see keyword matches and gaps, and get actionable suggestions to tailor their resumes.
- **End-to-End Tailoring Workflow**: Seamlessly move from job analysis to resume building with a single click.
- **In-Flow Content Creation**: Create new bullets and skills directly within the resume building workflow.

## Next Milestone Goals: v3.0 Sharing, Intelligence & Technical Excellence (Planned)

**Goal:** Enable seamless resume sharing, enhance matching intelligence, and improve codebase maintainability.

**Target features:**
- **Resume Sharing & Analytics:** Public/Sharable resume links with custom slugs and view tracking.
- **Advanced Match Intelligence:** Skill normalization (synonyms), phrase extraction (N-grams), and implied skill suggestions.
- **Feedback & Growth:** Feedback solicitation from trusted peers/mentors.
- **Technical Excellence:** Refactor large components (`ResumeBuilder`, `ResumePDF`), and centralize routing and error handling.

<details>
<summary>Previous Milestones & Project Details</summary>

## Requirements (Historical)

- ✓ v1.0 MVP Core (Landing page, Auth, Bullet Library, JD Parser, Resume Assembler, Application Tracker)
- ✓ v1.1 UX Polish (Error boundaries, Skeleton loaders, Breadcrumbs, Form validation, Onboarding flow)
- ✓ v1.2 Persistent Navigation (Mobile-responsive nav bar)
- ✓ v2.0 Resume Builder Enhancement (Work History CRUD/Import, Multi-section resumes, PDF export)
- ✓ v2.1 Work History Integration (Selection in Builder, section management)
- ✓ v2.2 UX Foundation (Theme contract, IA rework, in-flow creation)
- ✓ v2.3 Job Analysis & Keyword Matching (Keyword extraction, match analysis, content gaps)
- ✓ v2.4 User Profile & Settings (Profile foundation, Email/Password change, Data export, Account deletion)
- ☐ v3.0 Sharing, Intelligence & Technical Excellence (Current Milestone)

## Context

- **Tech Stack:** Vite + React 19 (client), NestJS + Prisma (server), PostgreSQL
- **Lines of Code:** ~40,000+ TypeScript (added ~2,000 in v2.4)
- **Tests:** 266+ tests passing
- **Milestones:** v1.0 (2026-02-25), v1.1 (2026-02-26), v1.2 (2026-02-27), v2.0 (2026-03-01), v2.1 (2026-03-03), v2.2 (2026-03-03), v2.3 (2026-03-04), v2.4 (2026-03-05)
- **Status:** v3.0 delivery complete; audit and archival pending

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Metadata Stripping | Data export strips internal UUIDs for clean portability | ✓ Implemented v2.4 |
| High-Friction Deletion | Password + "DELETE" text confirmation for security | ✓ Implemented v2.4 |
| PDF export first | Simpler to implement than DOCX | ✓ Implemented with @react-pdf/renderer |
| Stack: Vite + React + NestJS | Better developer experience | ✓ Migrated from Next.js mid-project |
| Database: PostgreSQL + Prisma | Standard ORM, type-safe | ✓ Working with PrismaClient |
| MUI for UI | Rapid development | ✓ MUI v7 installed |
| Redux Toolkit for state | Global state management | ✓ RTK Query implemented |
| Feature-based organization | Co-locate state + UI | ✓ Features directories created |
| Work History as separate model | Avoid confusion with Job applications | ✓ Implemented WorkHistory model |
| Resume sections as JSON in Resume model | MVP approach, avoids migration | ✓ Working, can evolve later |
| Regex-based work history import | Lightweight parsing without AI | ✓ Confidence scoring implemented |
| Decimal phase numbering for gaps | Clear insertion semantics | ✓ Used for gap closure phases |
| Gap-closure phases | Close audit findings before milestone ship | ✓ Applied in v2.1 and v2.4 |

---

## [Archive] Milestone: v2.4 User Profile & Settings
**Status:** ✅ SHIPPED 2026-03-05
**Delivered:** Profile Foundation, Account Settings, Data Portability, Secure Deletion, UX Polish.

## [Archive] Milestone: v2.3 Job Analysis & Keyword Matching
**Status:** ✅ SHIPPED 2026-03-04
**Delivered:** Keyword Extraction, Weighted Match, Content Gaps, Tailoring Workflow, In-Flow Creation.

## [Archive] Milestone: v2.2 UX Foundation
**Status:** ✅ SHIPPED 2026-03-03
**Delivered:** Unified Theme, IA Rework, In-Flow Bullet Creation, Output Integrity.

## [Archive] Milestone: v2.1 Work History Integration
**Status:** ✅ SHIPPED 2026-03-03
**Delivered:** Selection in Builder, Section Management, PDF/Preview Integration.

## [Archive] Milestone: v2.0 Resume Builder Enhancement
**Status:** ✅ SHIPPED 2026-03-01
**Delivered:** Work History CRUD, Multi-section CRUD, Reordering, PDF export.

</details>
