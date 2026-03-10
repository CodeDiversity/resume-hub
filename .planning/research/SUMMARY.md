# Project Research Summary

**Project:** Resume Hub v3.5 — Dashboard Improvements & Resume Management
**Domain:** Job Seeker SaaS — Dashboard with Metrics/Charts + Resume CRUD
**Researched:** 2026-03-10
**Confidence:** HIGH

## Executive Summary

This research addresses the v3.5 milestone for Resume Hub: building a comprehensive dashboard that displays application/interview metrics while adding full resume CRUD capabilities to the existing dashboard. The good news is that **no new stack additions are required** — MUI X Charts 8.27.0 is already installed but unused, and the resumesApi.ts already has complete RTK Query integration for all CRUD operations.

The recommended approach is client-side aggregation for metrics (avoiding new backend endpoints) while extending the existing Dashboard.tsx with edit/delete capabilities for resumes. Key risks center on UX pitfalls: misleading response rate definitions, deleting resumes without warning about linked applications, and stale dashboard data after mutations. These can be mitigated through careful spec definition and proper RTK Query tag invalidation. Phase structure should lead with metrics components (low complexity, high user value), followed by resume management UI, then polish.

## Key Findings

### Recommended Stack

**No changes needed.** All required technologies already exist in the codebase.

| Technology | Purpose | Status |
|------------|---------|--------|
| MUI X Charts 8.27.0 | Dashboard visualizations (PieChart, BarChart, LineChart) | INSTALLED but unused |
| Redux Toolkit 2.11.2 | Client state management | Current |
| RTK Query | Server state/caching | Already handles all API |
| resumesApi.ts | Resume CRUD hooks | Already implemented |
| @mui/material | Cards, Grid, Dialog, Forms | Already in use |

The existing `ApplicationStats.tsx` and `InterviewStats.tsx` components provide patterns to follow for metric card implementations.

### Expected Features

**Must have (table stakes):**
- Application overview widget — summary counts by stage (Applied, Interview, Offer, Rejected, Ghosted)
- Quick stats bar — total applications, response rate %, interview rate %
- Recent activity feed — last 10 updated items with timestamps
- Upcoming interviews widget — next 3 scheduled interviews
- Resume list on dashboard — show user's resumes with create new button
- Edit resume from dashboard — navigate to builder with resume data
- Delete resume — remove with confirmation dialog

**Should have (competitive differentiators):**
- Funnel visualization — bar or funnel chart showing stage distribution
- Resume-application pairing — track which resume used for each application
- Public resume view tracking — log and display view counts on public links
- Time-in-stage metrics — average days per stage

**Defer (v2+):**
- Response rate trends — chart over time
- Resume comparison tool — side-by-side metrics
- AI actionable recommendations
- Job alerts/notifications

### Architecture Approach

The architecture uses **client-side aggregation** over server-side endpoints. Compute metrics from cached RTK Query responses using a custom `useDashboardMetrics` hook with `useMemo` for efficiency. Extend existing Dashboard.tsx rather than creating new pages.

**Major components:**
1. **MetricsSummary** — displays top-level metric cards (applications, interviews, rates)
2. **ApplicationMetrics** — stage breakdown using MUI X Charts (PieChart/BarChart)
3. **DeleteConfirmDialog** — reusable confirmation modal for resume deletion
4. **useDashboardMetrics** — hook for computing metrics from API data

### Critical Pitfalls

1. **Misleading Response Rate Metrics** — Define clear metric semantics (explicit "respondedAt" vs stage-based inference). Show time-bounded metrics (last 30 days). Display both explicit responses and active status separately.

2. **Delete Resume Without Cascade Warning** — Before delete, query applications using this resume. Show warning modal about linked applications. Consider soft delete (isDeleted flag) instead of hard delete.

3. **Stale Dashboard Data After Mutations** — Ensure dashboard queries use the same tag types as mutations. Explicitly invalidate relevant tags after create/update/delete.

4. **Empty State Confusion** — New users see empty dashboard with no context. Include CTAs: "Add your first application to see response rates." Show placeholder metrics with guidance.

5. **Resume Edit Without Preserving Draft State** — Implement auto-save to localStorage every 30 seconds. Show unsaved changes warning when navigating away.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Dashboard Metrics
**Rationale:** Lowest complexity, highest immediate user value. No new API endpoints needed.
**Delivers:** MetricsSummary component, ApplicationMetrics with MUI X Charts, quick stats bar
**Addresses:** FEATURES.md table stakes (application overview, quick stats, recent activity, upcoming interviews)
**Avoids:** Empty state confusion (include empty states in design)

### Phase 2: Resume Management UI
**Rationale:** Extends existing dashboard, uses existing resumesApi endpoints
**Delivers:** Edit/delete buttons on resume list, DeleteConfirmDialog, resume navigation to builder
**Addresses:** FEATURES.md (edit resume, delete resume, resume list on dashboard)
**Avoids:** Delete cascade warning pitfall (query linked apps before delete)

### Phase 3: Polish & Advanced Features
**Rationale:** Enhancements after core is stable
**Delivers:** Funnel visualization, resume-application pairing, public view tracking, time-in-stage metrics
**Implements:** Architecture patterns (client-side aggregation, optimistic updates)
**Avoids:** Metrics anxiety pitfall (pair negative metrics with actionable suggestions)

### Phase Ordering Rationale

- Phase 1 first: Dependencies established (applications, interviews already exist), metrics computation is straightforward client-side aggregation
- Phase 2 second: Resume CRUD already has backend support, only needs UI wiring
- Phase 3 last: Depends on phases 1-2 data (resume-application pairing needs both systems working)
- Avoiding pitfalls: Each phase addresses specific pitfalls identified in research

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3:** Resume-application pairing — requires database schema change (adding resumeId to Application or join table). May need research on migration strategy.

Phases with standard patterns (skip research-phase):
- **Phase 1:** Standard dashboard aggregation patterns, well-documented
- **Phase 2:** Standard CRUD patterns, existing codebase patterns apply

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Verified existing dependencies in package.json; all APIs exist |
| Features | HIGH | Based on competitor analysis (Huntr.dev, Teal) and domain knowledge |
| Architecture | HIGH | Existing codebase patterns verified; RTK Query integration confirmed |
| Pitfalls | MEDIUM | Web search unavailable, based on established engineering patterns |

**Overall confidence:** HIGH

### Gaps to Address

- **Resume-application pairing schema:** Research didn't specify exact Prisma approach — whether to add resumeId directly to Application or use a join table. Recommend validation during Phase 3 planning.
- **Public resume view tracking:** New table (ResumeView) suggested but not verified against existing schema. Check for conflicts during implementation planning.

## Sources

### Primary (HIGH confidence)
- client/package.json — verified existing dependencies
- client/src/features/resumes/resumesApi.ts — verified existing CRUD API hooks
- client/src/features/applications/components/ApplicationStats.tsx — verified existing metric card pattern
- client/src/pages/StatsPage.tsx — verified current dashboard structure

### Secondary (MEDIUM confidence)
- Huntr.dev product analysis — job seeker focused competitor
- Teal product analysis — resume + application management
- RTK Query documentation — cache invalidation patterns
- General ATS best practices — domain knowledge

### Tertiary (LOW confidence)
- Dashboard UX patterns — standard SaaS conventions (needs validation with user testing)

---
*Research completed: 2026-03-10*
*Ready for roadmap: yes*
