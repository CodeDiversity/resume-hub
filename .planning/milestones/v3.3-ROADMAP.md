# Roadmap: Resume Hub

## Milestones

- ✅ **v3.2 Documentation** — Phases 58-60 shipped 2026-03-08. See [.planning/milestones/v3.2-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.2-ROADMAP.md).
- ✅ **v3.1 Analysis Convergence & Upgrade** — Phases 53-57 shipped 2026-03-08. See [.planning/milestones/v3.1-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.1-ROADMAP.md).
- ✅ **v3.0 Sharing, Intelligence & Technical Excellence** — Phases 46-50 shipped 2026-03-06 and archived with accepted gaps. See [.planning/milestones/v3.0-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.0-ROADMAP.md).

## Current Status

**Active Milestone: v3.3 Applications Refresh** — Phases 61-64

- [x] Phase 61: Core Application Management — Complete (2/2 plans)
- [x] Phase 62: Search & Filter — Complete (1/1 plan)
- [x] Phase 63: Stats Dashboard — Complete (1/1 plan) (completed 2026-03-08)
- [x] Phase 64: Quick Actions & Polish — Not started (completed 2026-03-09)

## Phases

<details>
<summary>✅ v3.2 Documentation (Phases 58-60) — SHIPPED 2026-03-08</summary>

- [x] Phase 58: Server Documentation (3/3 plans) — completed 2026-03-08
- [x] Phase 59: Client Documentation (2/2 plans) — completed 2026-03-08
- [x] Phase 60: API Documentation (2/2 plans) — completed 2026-03-08

</details>

---

## Phase Details

### Phase 61: Core Application Management
**Goal:** Users can view and manage job applications in both Kanban and list formats with full CRUD operations.

**Depends on:** Nothing (first phase)

**Requirements:** APP-01, APP-02, APP-03, APP-04, APP-05, APP-06

**Success Criteria** (what must be TRUE):
1. User can view all applications displayed in a Kanban board organized by 5 stages (Applied, Interview, Offer, Rejected, Ghosted)
2. User can drag applications between Kanban stage columns to update their status
3. User can switch to a list format to view all applications in a tabular layout
4. User can add a new application via a form containing job title, company, resume selection, stage, date applied, and notes
5. User can edit existing application details
6. User can delete an application from tracking

**Plans:** 2/2 plans complete

Plans:
- [x] 61-01-PLAN.md — Fix drag-drop, update list columns, add header button (COMPLETE)
- [x] 61-02-PLAN.md — Close UAT gaps (drag ghost, delete modal) (COMPLETE)

---

### Phase 62: Search & Filter
**Goal:** Users can find applications quickly using search and filter across both views.

**Depends on:** Phase 61

**Requirements:** APP-07, APP-08, APP-09, APP-10

**Success Criteria** (what must be TRUE):
1. User can enter text in a search field to find applications matching a job title
2. User can enter text in a search field to find applications matching a company name
3. User can select a specific stage from a filter dropdown to show only applications in that stage
4. Search and filter functionality works identically in both Kanban view and List view

**Plans:** 1/1 plans complete

Plans:
- [x] 62-01-PLAN.md — Search & filter implementation (Create filter bar, add filter state, add empty state) (COMPLETE)

---

### Phase 63: Stats Dashboard
**Goal:** Users can view key application metrics at a glance to track their job search progress.

**Depends on:** Phase 61

**Requirements:** APP-11, APP-12, APP-13, APP-14

**Success Criteria** (what must be TRUE):
1. User can see the total count of all applications being tracked
2. User can see the response rate displayed as a percentage (applications not in Rejected or Ghosted stages divided by total)
3. User can see the count of applications currently in the Interview stage
4. User can see the count of applications currently in the Offer stage

**Plans:** 1/1 plans complete

Plans:
- [x] 63-01-PLAN.md — Stats dashboard (ApplicationStats component, integration in ApplicationsPage) (COMPLETE)

---

### Phase 64: Quick Actions & Polish
**Goal:** Users can quickly update application stages and see helpful UI states for better usability.

**Depends on:** Phase 61

**Requirements:** APP-15, APP-16, APP-17, APP-18, APP-19, APP-20, APP-21, APP-22

**Success Criteria** (what must be TRUE):
1. User can click a button on an application card to advance it to the next stage
2. User can click a button on an application card to move it back to the previous stage
3. Quick action buttons (advance/move back) become visible when user hovers over an application card
4. When Kanban board is empty, user sees a helpful message with a call-to-action button to add their first application
5. When list view is empty, user sees a helpful message with a call-to-action button to add their first application
6. Each Kanban stage column displays a badge showing the count of applications in that stage
7. Each Kanban stage column has a distinct background color for visual differentiation
8. Each application card displays a visual indicator (color stripe or icon) representing its current stage

**Plans:** 1/1 plans complete

Plans:
- [ ] 64-PLAN.md — Quick actions (QuickActionButtons, EmptyState, StageIndicator components) and polish (colored columns, hover actions, empty states)

---

## Backlog / Future Improvements

- **Stats Refinement** — Response rate shows "0%" when no applications exist. Consider showing "-" or hiding the card when empty. Add note: "Add your first application to start tracking" when totalCount is 0.

- **Archive Applications** — Add ability to archive/hide applications (e.g., "Got the job!", "Withdrew", "Not interested"). Archived apps should still count toward historical stats (total applications, response rate) but be hidden from active Kanban/list views.

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 61. Core Application Management | 2/2 | Complete    | 2026-03-08 |
| 62. Search & Filter | 1/1 | Complete    | 2026-03-08 |
| 63. Stats Dashboard | 1/1 | Complete    | 2026-03-08 |
| 64. Quick Actions & Polish | 1/1 | Complete    | 2026-03-09 |

---

*Roadmap created: 2026-03-08*
*Updated: 2026-03-08*
