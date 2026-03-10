# Roadmap: Resume Hub

## Milestones

- ✅ **v3.4 Interview Tracking** — Phases 65-68 shipped 2026-03-10. See [.planning/milestones/v3.4-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.4-ROADMAP.md).
- ✅ **v3.3 Applications Refresh** — Phases 61-64 shipped 2026-03-09. See [.planning/milestones/v3.3-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.3-ROADMAP.md).
- ✅ **v3.2 Documentation** — Phases 58-60 shipped 2026-03-08. See [.planning/milestones/v3.2-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.2-ROADMAP.md).
- ✅ **v3.1 Analysis Convergence & Upgrade** — Phases 53-57 shipped 2026-03-08. See [.planning/milestones/v3.1-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.1-ROADMAP.md).
- ✅ **v3.0 Sharing, Intelligence & Technical Excellence** — Phases 46-50 shipped 2026-03-06. See [.planning/milestones/v3.0-ROADMAP.md](/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/milestones/v3.0-ROADMAP.md).

## Current Status

**Next milestone:** v3.5 (Planning)

**Ready for next milestone:** Define requirements for v3.5

---

## Next Milestone: v3.5 (Planning)

**Next phase:** Phase 69

---

<details>
<summary>Phase Details (v3.4 shipped - see milestones/v3.4-ROADMAP.md)</summary>

## Phase Details

### Phase 65: Database & Backend Foundation

**Goal:** User can store and manage interview round data via API

**Depends on:** Nothing (first phase)

**Requirements:** INTM-01, INTM-02, INTM-03, INTM-04, INTM-05, INTM-06, INTM-07, INTM-08, INTM-09, INTCRUD-01, INTCRUD-02, INTCRUD-03, INTCRUD-05

**Success Criteria** (what must be TRUE):
1. User can create an interview round via API and data persists to database
2. User can retrieve all interview rounds for an application, ordered chronologically (newest first)
3. User can update an interview round (type, interviewer, date, notes, outcome)
4. User can delete an interview round and it cascades properly
5. Round number auto-increments to next available number when creating new round

**Plans:**
3/3 plans complete
- [x] 65-02-PLAN.md — API controller, module wiring, and tests (wave 2)
- [x] 65-03-PLAN.md — Gap closure: Add interviewerEmail field (wave 3)

---

### Phase 66: Frontend API & Interview Form

**Goal:** User can add and edit interview rounds through UI forms

**Depends on:** Phase 65

**Requirements:** INTCRUD-04, INTCRUD-02

**Success Criteria** (what must be TRUE):
1. User can open a form to add a new interview round from application detail view
2. User can select interview type from enum dropdown (PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL)
3. User can enter required interviewer name and optional email
4. User can select scheduled date/time using date picker
5. User can save interview and see it appear in list immediately
6. User can edit existing interview round and changes persist

**Plans:**
3/3 plans complete
- [x] 66-01-PLAN.md — Install DateTimePicker deps, create interviewsApi, types (wave 1) - COMPLETE
- [x] 66-02-PLAN.md — Create InterviewForm, InterviewCard, InterviewList components (wave 2) - COMPLETE
- [x] 66-03-PLAN.md — Integrate InterviewModal into ApplicationsPage (wave 3) - COMPLETE

---

### Phase 67: Application Detail Integration

**Goal:** User can view interview rounds in timeline and see indicators on application cards

**Depends on:** Phase 66

**Requirements:** IND-01, IND-02, IND-03

**Success Criteria** (what must be TRUE):
1. User viewing application in Interview stage sees list of all interview rounds
2. Each interview round displays type icon/label, interviewer name, scheduled date, and outcome badge
3. Outcome badges show correct colors (Pending: yellow, Passed: green, Failed: red)
4. User sees interview count on application card in Kanban/list view when in Interview stage

**Plans:**
1/1 plans complete
- [x] 67-01-PLAN.md — Interview count badge integration (wave 1) - COMPLETE

**Note:** IND-02 and IND-03 already implemented in Phase 66 (InterviewCard.tsx)

---

### Phase 68: Stats Dashboard

**Goal:** User can view interview performance metrics in stats dashboard

**Depends on:** Phase 67

**Requirements:** INSTATS-01, INSTATS-02, INSTATS-03

**Success Criteria** (what must be TRUE):
1. User sees total interview count displayed on stats dashboard
2. User sees interview-to-offer conversion rate (passed / total completed) as percentage
3. User sees breakdown by outcome showing counts for pending, passed, failed, withdrawn

**Plans:**
1/1 plans complete
- [x] 68-01-PLAN.md — Interview stats dashboard with /stats page (wave 1) - COMPLETE

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 65. Database & Backend | 3/3 | Complete | 2026-03-09 |
| 66. Frontend API & Form | 3/3 | Complete    | 2026-03-09 |
| 67. App Detail Integration | 1/1 | Complete    | 2026-03-09 |
| 68. Stats Dashboard | 1/1 | Complete    | 2026-03-10 |

---

</details>

---

*Roadmap created: 2026-03-09*
*Last updated: 2026-03-10 after v3.4 shipped*
