# Roadmap: Resume Hub

## Milestones

- ✅ **v3.5 Dashboard Improvements & Resume Management** — Phases 69-70 shipped 2026-03-10
- ✅ **v3.4 Interview Tracking** — Phases 65-68 shipped 2026-03-10. See [.planning/milestones/v3.4-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.4-ROADMAP.md).
- ✅ **v3.3 Applications Refresh** — Phases 61-64 shipped 2026-03-09. See [.planning/milestones/v3.3-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.3-ROADMAP.md).
- ✅ **v3.2 Documentation** — Phases 58-60 shipped 2026-03-08. See [.planning/milestones/v3.2-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.2-ROADMAP.md).
- ✅ **v3.1 Analysis Convergence & Upgrade** — Phases 53-57 shipped 2026-03-08. See [.planning/milestones/v3.1-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.1-ROADMAP.md).
- ✅ **v3.0 Sharing, Intelligence & Technical Excellence** — Phases 46-50 shipped 2026-03-06. See [.planning/milestones/v3.0-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.0-ROADMAP.md).

## Current Status

**Next milestone:** v3.5 shipped - All milestones complete

**Next phase:** None

---

## Phase Details

### Phase 69: Dashboard Metrics

**Goal:** Users can view application metrics, quick stats, activity feed, and upcoming interviews on the dashboard

**Depends on:** Nothing (first phase)

**Requirements:** DASH-01, DASH-02, DASH-03, DASH-04

**Success Criteria** (what must be TRUE):

1. User sees application overview widget displaying counts for each stage (Applied, Interview, Offer, Rejected, Ghosted)
2. User sees quick stats bar showing total applications count, response rate percentage, and interview rate percentage
3. User sees recent activity feed displaying last 10 updated items (applications/interviews) with timestamps
4. User sees upcoming interviews widget showing next 3 scheduled interviews sorted by date

**Plans:**

2/2 plans complete
- `69-02-PLAN.md` — Wave 1 dashboard composition on `/dashboard` and metrics-first layout

---

### Phase 70: Resume Management

**Goal:** Users can view, edit, and delete resumes directly from the dashboard with proper handling of linked applications

**Depends on:** Phase 69

**Requirements:** RESM-01, RESM-02, RESM-03

**Success Criteria** (what must be TRUE):

1. User sees list of all their resumes on dashboard with resume name and last modified date
2. User can click edit button on any resume and navigate to resume builder with that resume's data loaded
3. User can click delete button and see confirmation dialog before deletion proceeds
4. User sees warning in confirmation dialog if any applications are linked to the resume being deleted
5. After deletion, any applications that referenced the deleted resume have their resumeId set to null

**Plans:**

1/1 plans complete
- `70-01-PLAN.md` — Prisma relation, RTK invalidation, Dashboard UI overhaul

---

## Progress Table

| Phase | Plans Authored | Status | Completed |
|-------|----------------|--------|-----------|
| 69 | 2/2 | Complete    | 2026-03-10 |
| 70 | 1/1 | Complete    | 2026-03-10 |

---

## Requirements Coverage

| Phase | Requirements |
|-------|--------------|
| 69 | DASH-01, DASH-02, DASH-03, DASH-04 |
| 70 | RESM-01, RESM-02, RESM-03 |

**Coverage:** 7/7 v1 requirements mapped (100%)

---

*Roadmap created: 2026-03-10*
*Last updated: 2026-03-10 for v3.5*
