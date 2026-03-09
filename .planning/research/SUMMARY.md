# Project Research Summary

**Project:** Resume Hub - Interview Tracking (v3.4)
**Domain:** Job Application Interview Round Tracking
**Researched:** 2026-03-09
**Confidence:** HIGH

## Executive Summary

This research addresses adding interview tracking capability to an existing job application tracker. The product is an ATS (Applicant Tracking System) for individual job seekers, and interview tracking represents the natural next step after application management. The recommended approach uses a separate Interview model with one-to-many relationship to Application, adds MUI X Date Pickers for scheduling UI, and implements nested REST API routes under applications. The most critical risks are data modeling mistakes (embedding interviews in Application instead of separate table) and missing cascade delete behavior that leaves orphaned records. These pitfalls are well-documented and avoidable with proper schema design.

The core implementation involves adding a Prisma model for Interview rounds, creating NestJS CRUD endpoints, building React components for the timeline view and forms, and integrating with existing application stages. All technologies are already in use except MUI X Date Pickers. The feature set is clearly scoped: track multiple rounds with types, outcomes, and notes in v3.4; defer calendar sync, reminders, and CRM features to future milestones.

## Key Findings

### Recommended Stack

The existing stack is sufficient with one small addition. MUI X Date Pickers and dayjs are required for interview scheduling date/time selection.

**Core technologies (no changes):**
- React 19.2.0 — UI framework, already current
- MUI 7.3.8 — Component library, already current
- Redux Toolkit 2.11.2 — Client state, already handles applications
- React Query 5.90.21 — Server state, already handles API caching
- NestJS 11.1.14 — Backend, already handles CRUD
- Prisma 6.19.2 — Database ORM, already in use
- Zod 4.3.6 — Validation, already handles DTOs

**New libraries required:**
- @mui/x-date-pickers ^8.27.0 — Date/time selection for scheduling
- dayjs ^1.11.13 — Required adapter for MUI Date Pickers

### Expected Features

**Must have (table stakes):**
- Multiple rounds per application — Users expect to track 2-5 interview rounds
- Interview type/category — PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL
- Interviewer contact info — Name required, email optional
- Scheduled date/time — Date picker with time for interview scheduling
- Interview notes — Plain text sufficient, no rich text needed
- Round outcome — PENDING, PASSED, FAILED, WITHDRAWN
- Timeline view — Chronological list on application detail
- CRUD operations — Add, edit, delete rounds

**Should have (competitive):**
- Interview-to-offer conversion stats — Key metric extending existing dashboard
- Interview count per application — Quick view on Kanban/list
- Round-over-round progression — Visual indicator of advancing

**Defer (v2+):**
- Calendar integration (Google/Outlook) — OAuth complexity, not essential
- Email reminders — Notification system, defer to future milestone
- Interview prep suggestions — Tips based on interview type
- Interviewer contact management — Reusable database, too HR-focused

### Architecture Approach

The recommended architecture uses nested resource routing where interviews exist under applications in the API hierarchy. A separate Interview model with one-to-many relationship to Application allows unlimited rounds without schema changes.

**Major components:**
1. Interview model (Prisma) — Stores round data with foreign key to Application
2. InterviewsService (NestJS) — CRUD operations with ownership validation
3. InterviewsController (NestJS) — REST endpoints at /applications/:id/interviews
4. interviewsApi (RTK Query) — Frontend API definitions
5. InterviewList + InterviewForm (React) — UI components for display and editing
6. Application Detail integration — Shows interview timeline when viewing application

### Critical Pitfalls

1. **Embedding interview data in Application instead of separate model** — This clutters the Application table with nullable fields and makes multi-round tracking impossible. Use separate Interview model with foreign key.

2. **Forgetting cascade delete** — Deleting an Application leaves orphaned Interview records. Define `onDelete: Cascade` in Prisma relation.

3. **Not tracking round numbers properly** — Interviews need explicit roundNumber field (1, 2, 3...) for chronological understanding. Auto-increment based on existing rounds.

4. **Breaking application stage transitions** — Interview outcome (passed/failed) must sync with Application stage. When all interviews fail, auto-update to REJECTED.

5. **Not handling date consistency** — Interview scheduled date should update Application last contact timestamp for accurate stats.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Database & Backend Foundation
**Rationale:** Data model must be correct before any UI work. Interview model and service layer establish the foundation.
**Delivers:** Prisma Interview model with enums, InterviewsService with CRUD, InterviewsController with nested routes
**Addresses:** Interview model, API CRUD endpoints, round numbering, outcome tracking
**Avoids:** Pitfall 1 (embedding in Application), Pitfall 2 (cascade delete)

### Phase 2: Frontend API & Form
**Rationale:** Backend must exist before frontend can consume it. Forms need API endpoints.
**Delivers:** interviewsApi (RTK Query slice), InterviewForm component with DateTimePicker
**Addresses:** InterviewForm, Add interview flow, CRUD UI
**Uses:** MUI X Date Pickers, dayjs for date handling

### Phase 3: Application Detail Integration
**Rationale:** Interviews are meaningless without connecting to applications. Timeline display completes the feature.
**Delivers:** InterviewList component, ApplicationDetail integration, outcome badges
**Addresses:** Timeline view, Interview count, Stage integration
**Avoids:** Pitfall 4 (stage transitions), Pitfall 5 (date consistency)

### Phase 4: Stats & Polish (v3.4.x)
**Rationale:** Stats add value but aren't blocking for core functionality.
**Delivers:** Interview-to-offer conversion in dashboard, interview count on cards
**Addresses:** Differentiator features

### Phase Ordering Rationale

- Phase 1 comes first because schema mistakes cascade into everything else. The data model is the most critical and least reversible decision.
- Phase 2 follows because forms depend on API endpoints existing.
- Phase 3 integrates with existing application views, requiring understanding of current UI patterns.
- Phase 4 is optional enhancement that builds on stable core functionality.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3 (Integration):** Need to examine existing ApplicationDetail component structure for proper integration points

Phases with standard patterns (skip research-phase):
- **Phase 1 (Backend):** Standard NestJS CRUD patterns, well-documented
- **Phase 2 (Forms):** Standard MUI + RTK Query patterns, existing in codebase

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Uses existing stack with one well-understood addition (MUI Date Pickers) |
| Features | HIGH | Based on ATS industry patterns (Greenhouse, Lever, Huntr) |
| Architecture | HIGH | Standard nested resource routing, proven patterns |
| Pitfalls | HIGH | Based on common relational modeling mistakes, well-documented |

**Overall confidence:** HIGH

### Gaps to Address

- **Stage auto-advance logic:** Business rules for when interview outcomes should update Application stage need clarification during planning. Current research provides general pattern but specific rules depend on product decisions.
- **Interview type enum:** Research suggests fixed set (PHONE, VIDEO, etc.) but product may need customization. Validate during requirements.

## Sources

### Primary (HIGH confidence)
- Greenhouse product analysis — ATS industry leader feature patterns
- Lever product analysis — ATS industry leader feature patterns
- Huntr.dev product analysis — Job seeker focused competitor
- Prisma Documentation — Relation mode & cascading deletes
- NestJS Documentation — Module pattern & controllers
- MUI X Date Pickers official docs — Date/Time picker integration

### Secondary (MEDIUM confidence)
- v3.3 Applications Refresh research — Existing feature context
- General ATS best practices — Domain knowledge

### Tertiary (LOW confidence)
- None identified

---
*Research completed: 2026-03-09*
*Ready for roadmap: yes*
