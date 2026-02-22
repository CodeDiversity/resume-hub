# Project Research Summary

**Project:** Resume Hub
**Domain:** Resume Builder + Job Application Tracker SaaS
**Researched:** 2026-02-22
**Confidence:** MEDIUM (Stack HIGH, Features/Architecture/Pitfalls MEDIUM)

## Executive Summary

Resume Hub is a SaaS product that combines resume building with job application tracking, differentiated by a Bullet Library system that enables users to build reusable accomplishment statements and tailor them to specific job descriptions. Unlike competitors who focus purely on templates or tracking in isolation, Resume Hub's core value proposition is data-driven resume tailoring through JD keyword extraction, match scoring, and outcome analytics.

The recommended stack leverages modern, industry-standard technologies: Next.js 16 with App Router for the full-stack framework, PostgreSQL with Prisma for type-safe data persistence, Tailwind CSS with shadcn/ui for accessible styling, and Stripe/Resend for payments and transactional email. The architecture follows domain-driven design with clear service boundaries: Auth, Bullet Library, Job Tracker, Resume Assembler, JD Parser, and Analytics.

The critical risks identified are ATS incompatibility (resumes must parse correctly in applicant tracking systems), data lock-in (users must be able to export all content), and poor outcome tracking (analytics must link resume versions to application results). These must be addressed in Phase 1, not added later. The feature dependency chain is clear: Auth -> Bullet Library -> JD Parser -> Tailored Resume Generation -> Analytics.

## Key Findings

### Recommended Stack

**Confidence: HIGH** — Based on current official documentation for all technologies listed.

The stack leverages Next.js 16 as the full-stack framework with App Router for server components and API routes. PostgreSQL 16+ with Prisma 7 provides type-safe relational data modeling ideal for users, resumes, bullets, and applications. Tailwind CSS 4.x with shadcn/ui delivers accessible, customizable components without npm dependency overhead. Authentication uses NextAuth.js 5.x with database adapter. Form handling combines React Hook Form with Zod validation. State management splits between Zustand for client state and TanStack Query for server state. Payments via Stripe, email via Resend, deployment on Vercel.

**Core technologies:**
- Next.js 16.x — Full-stack React framework with App Router, server components, and API routes
- PostgreSQL 16+ — Relational database with ACID compliance and JSON support
- Prisma 7.x — Type-safe ORM with excellent developer experience
- Tailwind CSS 4.x — Zero-runtime utility-first styling
- shadcn/ui — Accessible component library built on Radix UI primitives
- NextAuth.js 5.x — Authentication with OAuth, email, and password support
- Zustand + TanStack Query — Client and server state management
- Stripe + Resend — Payments and transactional email

### Expected Features

**Must have (table stakes):**
- Resume Templates/Editor — Core creation interface, PDF export is critical
- Bullet Library — Reusable accomplishment statements (core differentiator)
- Job Application Tracker — Basic stage tracking (applied, screening, interview, offer)
- PDF Export — Must be ATS-compatible
- User Authentication — Required for data persistence

**Should have (competitive):**
- JD Keyword Extraction — Parse job descriptions, extract requirements
- Resume-Job Fit Scoring — Quantified match percentage showing keyword coverage
- Outcome Tracking Analytics — Connect application data to results
- Tailored Resume Generation — Create variant resumes from base + job requirements
- Progress Dashboard — Visual overview of job search health

**Defer (v2+):**
- Interview Question Suggestions — Based on resume + JD
- ATS Compatibility Analysis — Detailed formatting checks
- Chrome Extension — Import helpers
- Integrations — LinkedIn, ATS platforms

### Architecture Approach

**Confidence: MEDIUM** — Standard SaaS patterns with domain-driven design.

The architecture follows a layered pattern with clear domain boundaries:

**Major components:**
1. **Auth Service** — User registration, login, session management, password reset
2. **Bullet Service** — CRUD for resume bullets, tagging, versioning (core differentiator)
3. **Job/Application Service** — Job postings, stage tracking with state machine
4. **Resume Assembler** — Combine bullets into resume format, template engine, PDF generation
5. **JD Parser** — Keyword extraction, match scoring against resume content
6. **Analytics Service** — Track outcomes, calculate success metrics, generate insights

Key architectural patterns: Repository pattern for testable data access, State machine for application pipeline stages (saved -> applied -> screening -> interview -> offer), Optimistic UI updates for responsive interactions.

### Critical Pitfalls

1. **ATS Incompatibility** — Resumes must parse correctly in applicant tracking systems. Build ATS-friendly templates as default, include ATS preview mode, test against common parsers (Greenhouse, Lever, Workday).

2. **One-Size-Fits-All Resume Generation** — Users must be able to tailor content per application. Design bullet library with tagging, build JD parser for keyword extraction, show match scores.

3. **Poor Application Outcome Tracking** — Analytics must link resume versions to results. Track which resume was sent with each application, capture match scores at time of application, build analytics for conversion rates.

4. **Resume Data Lock-in** — Users must be able to export all content. Use open formats (JSON, standard PDF), provide bulk export, never use proprietary formats.

5. **Template Uniformity** — All resumes look the same reduces differentiation. Offer variety by industry/role, meaningful customization options, both modern and traditional templates.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation + Core Features
**Rationale:** Without authentication and core data models, nothing else is possible. This phase establishes the foundation.

**Delivers:**
- User authentication (NextAuth.js)
- Bullet Library with CRUD, tagging, versioning
- Job Application Tracker with basic stages
- Resume Assembler (select bullets, order, export)
- Data architecture supporting portability (open formats from start)

**Addresses:** Features: Bullet Library, Application Tracker, User Auth | Pitfalls: Data Lock-in (architect in from day one)

### Phase 2: JD Integration + Tailoring
**Rationale:** The core Resume Hub value proposition requires JD parsing and match scoring. This builds on Phase 1 data.

**Delivers:**
- Job Description capture/paste
- JD Keyword Extraction parser
- Resume-Job Fit Scoring (coverage %)
- Tailored Resume Generation (variants per job)

**Addresses:** Features: JD Keyword Extraction, Resume Customization per Job, Tailored Resume Generation | Pitfalls: One-Size-Fits-All, JD Integration

### Phase 3: Analytics + Optimization
**Rationale:** Outcome tracking requires applications to exist. Analytics provides the data-driven improvement loop that differentiates Resume Hub.

**Delivers:**
- Outcome tracking (what worked, what didn't)
- Analytics dashboard (response rates, conversion by resume version)
- Progress dashboard (job search health overview)
- Multiple resume version storage

**Addresses:** Features: Outcome Tracking & Analytics, Progress Dashboard | Pitfalls: Poor Application Outcome Tracking

### Phase 4: Polish + Scale
**Rationale:** Final refinements after core loop is validated.

**Delivers:**
- ATS Compatibility Analysis
- Template variety expansion
- Performance optimizations
- PDF generation improvements

**Addresses:** Pitfalls: ATS Incompatibility, Template Uniformity

### Phase Ordering Rationale

- Phase 1 first because Auth is prerequisite and Bullet Library/Job Tracker are foundational
- Phase 2 builds on existing job data to add JD parsing and matching
- Phase 3 requires existing applications to track outcomes
- Phase 4 is polish that benefits from user feedback on earlier phases
- This ordering directly addresses all critical pitfalls in the foundational phases, not as afterthoughts

### Research Flags

**Phases likely needing deeper research during planning:**
- **Phase 1:** PDF generation with ATS compatibility — need to verify export libraries and test with actual ATS parsers
- **Phase 2:** JD keyword extraction algorithm — may need research into NLP approaches for extracting requirements from unstructured JD text
- **Phase 3:** Analytics data modeling — need to design event schema for outcome tracking

**Phases with standard patterns (skip research-phase):**
- **Phase 1:** Authentication (NextAuth.js patterns well-documented)
- **Phase 1:** Basic CRUD for bullets and jobs (standard patterns)
- **Phase 4:** Template variety (design work, not technical research)

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Based on official Next.js, Prisma, Tailwind documentation; verified versions and compatibility |
| Features | MEDIUM | Domain knowledge, competitor analysis; web verification was limited |
| Architecture | MEDIUM | Standard SaaS patterns; domain-driven design principles well-established |
| Pitfalls | MEDIUM | Domain expertise; web search verification limited due to tool issues |

**Overall confidence:** MEDIUM

### Gaps to Address

- **ATS compatibility testing:** Research doesn't include live testing against actual ATS parsers. Recommend validation phase with mock ATS systems.
- **JD parsing algorithm:** The keyword extraction approach needs specification — could be simple keyword matching or more complex NLP. Recommend technical spike in Phase 2 planning.
- **Analytics schema:** Event tracking model for outcomes needs detailed design. Recommend data modeling session before Phase 3.
- **User interview validation:** Features and pitfalls based on domain knowledge; recommend concierge phase to validate assumptions with real users.

## Sources

### Primary (HIGH confidence)
- Next.js Official Docs (v16) — https://nextjs.org/docs — Core framework, App Router, Server Actions
- Prisma Documentation — https://www.prisma.io/docs — ORM, database best practices
- Tailwind CSS v4 Docs — https://tailwindcss.com/docs — Styling configuration
- shadcn/ui Documentation — https://ui.shadcn.com/ — Component library
- NextAuth.js Documentation — https://next-auth.js.org/ — Authentication

### Secondary (MEDIUM confidence)
- STACK.md — Comprehensive technology recommendations with version compatibility
- FEATURES.md — Feature landscape, competitor analysis, prioritization matrix
- ARCHITECTURE.md — Component structure, patterns, data flow diagrams
- PITFALLS.md — Critical pitfalls, technical debt, recovery strategies

### Tertiary (LOW confidence)
- Web search verification was limited; confidence based on training data and domain expertise
- Recommend user interviews during concierge phase to validate feature priorities

---

*Research completed: 2026-02-22*
*Ready for roadmap: yes*
