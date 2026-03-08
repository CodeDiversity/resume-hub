# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, sharing privacy-safe public resumes, and improving outcomes through explainable analysis.

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Current State

**Shipped Version:** v3.1 (2026-03-08)
**Delivery Status:** Milestone complete. All requirements satisfied. No active milestone defined.

**Features:**
- **Unified Analysis Experience:** Single analysis surface from every entry point (JobDetailPage, ParseJDPage both route to /jobs/:id/analysis)
- **Canonical Server Contract:** One server-side analysis generation path with stable saved-job results
- **Shared Client Hook:** useSharedJobAnalysis provides consistent loading/empty/error/retry states
- **Enhanced Explainability:** Layered explanations (matched, missing, partial, advisory), tooltips with evidence
- **Priority-Based Recommendations:** Suggestions sorted by actionability with priority badges and rationale
- **Score Factor Breakdown:** Interactive tooltip shows what drove the score
- **Gap Type Visuals:** Phrase partials distinguished with dashed border and "+" badge
- **Seamless Tailoring:** URL-driven handoff from analysis to builder with job context restoration
- **Legacy Path Removed:** ParseJDPage now redirects to canonical analysis route

## Requirements

### Validated (Shipped)

- ✓ ANLY-01 — User can open the same explainable analysis experience from every supported entry point — v3.1
- ✓ ANLY-02 — User receives one canonical analysis result for a saved job — v3.1
- ✓ ANLY-03 — User sees consistent analysis terminology, score semantics — v3.1
- ✓ EVID-01 — User can see job match summarized with layered explanation — v3.1
- ✓ EVID-02 — User can inspect highlighted job-description evidence — v3.1
- ✓ EVID-03 — User can understand which factors most influenced the score — v3.1
- ✓ ACTN-01 — User can act on analysis gaps from the unified experience — v3.1
- ✓ ACTN-02 — User can move from analysis into resume tailoring without losing context — v3.1
- ✓ QUAL-01 — User receives recommendations prioritized by actionability — v3.1
- ✓ QUAL-02 — User sees phrase partials surfaced distinctly from exact matches — v3.1
- ✓ RELY-01 — User gets reliable loading, empty, error, and retry states — v3.1
- ✓ RELY-02 — User sees stable analysis results for the same saved job — v3.1

### Active (Next Milestone)

(Define next milestone with `/gsd:new-milestone`)

### Out of Scope

| Feature | Reason |
|---------|--------|
| AI-written resume bullets | Changes trust model from explainable analysis to generated authorship |
| New analysis infrastructure | Convergence should happen on existing stack |
| Parallel legacy parser UI | Preserves product drift this milestone removed |
| Broad sharing expansion | Custom slugs, analytics, password protection not part of analysis |

<details>
<summary>Previous Milestones & Project Details</summary>

## Requirements (Historical)

- ✓ v1.0 MVP Core
- ✓ v1.1 UX Polish
- ✓ v1.2 Persistent Navigation
- ✓ v2.0 Resume Builder Enhancement
- ✓ v2.1 Work History Integration
- ✓ v2.2 UX Foundation
- ✓ v2.3 Job Analysis & Keyword Matching
- ✓ v2.4 User Profile & Settings
- ✓ v3.0 Sharing, Intelligence & Technical Excellence (archived with accepted gaps)
- ✓ v3.1 Analysis Convergence & Upgrade

## Context

- **Tech Stack:** Vite + React 19 (client), NestJS + Prisma (server), PostgreSQL
- **Lines of Code:** ~41,000 TypeScript/TSX
- **Tests:** 554+ passing
- **Status:** Ready for next milestone definition

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Privacy-first public sharing | Shared resumes should not leak contact details | ✓ Implemented in v3.0 |
| Explainable matching | Users need breakdowns they can act on | ✓ Implemented in v3.0 |
| Unified analysis entry | Single canonical route /jobs/:id/analysis | ✓ Implemented in v3.1 |
| Priority-based recommendations | Actionability over alphabetical | ✓ Implemented in v3.1 |
| URL-driven handoff | Stateless navigation between analysis and builder | ✓ Implemented in v3.1 |

---

## [Archive] Milestone: v3.1 Analysis Convergence & Upgrade
**Status:** ✅ SHIPPED 2026-03-08
**Delivered:** Unified Analysis Experience, Canonical Contracts, Priority Recommendations, Score Factor Breakdown, Seamless Tailoring.

## [Archive] Milestone: v3.0 Sharing, Intelligence & Technical Excellence
**Status:** ✅ SHIPPED 2026-03-06 (accepted known gaps)
**Delivered:** Public Resume Sharing, Explainable Match Intelligence, Refactor Foundations, Planning Recovery, Ownership Hardening.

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

---
*Last updated: 2026-03-08 after v3.1 milestone completion*
