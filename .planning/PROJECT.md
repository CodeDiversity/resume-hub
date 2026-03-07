# Resume Hub

## What This Is

A SaaS tool that helps tech job seekers build better resumes faster by maintaining a bullet library, tailoring resumes per application, sharing privacy-safe public resumes, and improving outcomes through explainable analysis.

## Core Value

Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## Current State

**Shipped Version:** v3.0 (2026-03-06)  
**Delivery Status:** Archived by user approval with accepted audit and convergence gaps. No active milestone is currently defined.

**Features:**
- **User Profile & Settings:** Full control over personal data, credentials, and data portability.
- **Public Resume Sharing:** Public/private resume toggles, slug-based guest access, PII-safe public views, and dashboard sharing controls.
- **Explainable Match Intelligence:** Synonym-aware and phrase-aware analysis with richer breakdowns and advisory suggestions.
- **End-to-End Tailoring Workflow:** Seamless movement from job analysis to resume building with in-flow content creation.
- **Technical Foundation Hardening:** Shared schema contracts, centralized routing/error handling, modular PDF rendering, and decomposed builder workflow.

## Next Milestone Goals: v3.1 Analysis Convergence & Upgrade

**Goal:** Unify Resume Hub's analysis experience across every entry point while improving both the usefulness of the UI and the quality of the underlying analysis behavior.

**Target features:**
- **One Analysis Experience:** Remove the split between `JobDetailPage` and `ParseJDPage` so users see one explainable analysis surface regardless of where they start.
- **Better Analysis UX:** Improve how users inspect results, understand gaps, and act on recommendations from a single workflow.
- **Stronger Analysis Engine:** Upgrade scoring and recommendation behavior where needed so the unified experience is meaningfully better, not just visually consistent.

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

## Context

- **Tech Stack:** Vite + React 19 (client), NestJS + Prisma (server), PostgreSQL
- **Lines of Code:** 40,952 TypeScript/TSX
- **Tests:** 554 passing (366 client, 188 server)
- **Status:** Awaiting next milestone definition

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Privacy-first public sharing | Shared resumes should not leak contact details or invite indexing | ✓ Implemented in v3.0 |
| Explainable matching | Users need breakdowns they can act on, not opaque scores | ✓ Implemented in v3.0 |
| Shared contracts | Client and server resume flows should validate against the same schema | ✓ Implemented in v3.0 |
| Technical excellence first | Refactor the foundation before layering on more product behavior | ✓ Implemented in v3.0 |
| Archive by exception | User accepted known v3.0 audit debt rather than continue closure phases | ✓ Recorded in archive |

---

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
*Last updated: 2026-03-06 after starting v3.1 milestone definition*
