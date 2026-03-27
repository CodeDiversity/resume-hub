# Roadmap: Resume Hub

## Milestones

- [x] **v4.4 Cover Letters** — Phases 120-130 (shipped 2026-03-23)
- [x] **v4.5 AI Auto-Pilot Cover Letters** — Phases 131-135 (shipped 2026-03-24)
- [ ] **v4.6 Streamlined Builder Flow** — Phases 136-142 (in progress)

## Phase Progress

<details>
<summary>✅ v4.5 AI Auto-Pilot Cover Letters — SHIPPED 2026-03-24</summary>

- [x] Phase 131: Auto-Pilot Core Infrastructure (3/3 plans) — completed 2026-03-23
- [x] Phase 132: Resume Bullets Wiring (1/1 plans) — completed 2026-03-23
- [x] Phase 133: Per-Block Review UI (1/1 plans) — completed 2026-03-24
- [x] Phase 134: Accept All + Fabrication Prevention (1/1 plans) — completed 2026-03-24
- [x] Phase 135: Error Handling Hardening (2/2 plans) — completed 2026-03-24

See [.planning/milestones/v4.5-ROADMAP.md](./milestones/v4.5-ROADMAP.md) for full phase details.

</details>

<details>
<summary>✅ v4.4 Cover Letters (Phases 120-130) — SHIPPED 2026-03-23</summary>

- [x] Phase 120: Data Model & Backend CRUD (2/2 plans) — completed 2026-03-22
- [x] Phase 121: Template Library UI (4/4 plans) — completed 2026-03-22
- [x] Phase 122: Application Integration (2/2 plans) — completed 2026-03-22
- [x] Phase 123: Clone Feature (1/1 plans) — completed 2026-03-22
- [x] Phase 124: Personalization Engine (1/1 plans) — completed 2026-03-22
- [x] Phase 125: Preview (1/1 plans) — completed 2026-03-22
- [x] Phase 126: PDF Generation (1/1 plans) — completed 2026-03-22
- [x] Phase 127: Template Registration Refactor (8/8 plans) — completed 2026-03-22
- [x] Phase 128: Cover Letter Integration Into Build Resume Flow (3/3 plans) — completed 2026-03-22
- [x] Phase 129: AI Assistance for Cover Letters (2/2 plans) — completed 2026-03-23
- [x] Phase 130: Cover Letter Formatting, Styling, and Contents (2/2 plans) — completed 2026-03-23

</details>

---

## v4.6 Streamlined Builder Flow (In Progress)

**Goal:** Reduce builder steps from 8 to 3 max by replacing click-through with smart defaults
**Phases:** 7 (136-142)
**Granularity:** fine
**Coverage:** 20/20 requirements mapped

### Phase Summary

- [x] **Phase 136: Smart Defaults Engine** — Foundation: job-keyword matching, last-used selection storage (shipped 2026-03-25)
- [x] **Phase 137: Quick Setup Shell** — Route, basic form layout, Redux draft initialization (shipped 2026-03-25)
- [x] **Phase 138: Inline Deselection** — Toggle UI, collapsible sections, content selection cards (completed 2026-03-26)
- [x] **Phase 139: Auto-Organize** — Section ordering via drag-and-drop, empty section handling (completed 2026-03-26)
- [x] **Phase 140: Smart Defaults Integration** — Job-keyword matching wired to content selection UI (completed 2026-03-27)
- [x] **Phase 141: Review & Confirmation** — Confirmation summary, 30s undo, 3-step flow, contact pre-fill (completed 2026-03-27)
- [x] **Phase 142: Integration & Polish** — Draft initialization to BuildResumeWorkflow, Tailoring Panel, edge cases (completed 2026-03-27)

### Phase Details

#### Phase 136: Smart Defaults Engine
**Goal:** Pure functions for job-keyword matching and last-used selection storage (no React dependencies)
**Depends on:** Nothing
**Requirements:** DEF-01, DEF-02, DEF-03, DEF-04, DEF-05
**Success Criteria** (what must be TRUE):
1. User returning to Quick Setup sees their last-used selections pre-selected for skills, projects, and work history bullets
2. Skills matching job keywords display visual highlight (badge/emphasis) when a job is selected
3. Work history bullets matching job keywords display visual highlight when a job is selected
4. When no job is selected, all work history bullets are included by default
5. When no job is selected, all projects are included by default
**Plans:** 1/4 plans executed (136-04 supersedes 01, 02, 03)
**Plans:**
- [x] 136-04-PLAN.md — Smart Defaults Engine Foundation: UserResumeDefaults model + all 6 functions (DEF-01 through DEF-05) — shipped 2026-03-25
**UI hint**: no

#### Phase 137: Quick Setup Shell
**Goal:** Quick Setup page is accessible as first step for new resume, with basic form structure wired to Redux draft
**Depends on:** Phase 136 (uses smart defaults engine)
**Requirements:** QS-01, QS-06, INT-01, INT-02, NAV-03
**Success Criteria** (what must be TRUE):
1. User starting a new resume lands on a single Quick Setup page (not the 8-step wizard)
2. Resume name field auto-fills from selected job's company name when job is selected
3. Resume name field allows manual override
4. Quick Setup initializes draft state via existing `useResumeBuilderDraft` actions
5. Contact Header step is removed — contact info pre-fills from user profile
6. Quick Setup navigates to BuildResumeWorkflow at the review-export step after confirmation
**Plans:** 1/1
**Plans:**
- [x] 137-01-PLAN.md — Quick Setup Shell: QuickSetupShell component, BuildResumePage conditional rendering, unit tests (QS-01, QS-06, INT-01, INT-02, NAV-03) — shipped 2026-03-25
**UI hint**: yes

#### Phase 138: Inline Deselection
**Goal:** User can toggle sections off and deselect specific items inline without navigating to separate steps
**Depends on:** Phase 137
**Requirements:** QS-02, QS-03, QS-04, QS-05, ORG-02
**Success Criteria** (what must be TRUE):
1. Quick Setup displays toggles for: Work History (all included), Projects (all included), Skills (all included), Cover Letter (on/off)
2. User can toggle off any section to deselect all items in that category
3. User can expand a collapsed section to deselect specific items inline without leaving the page
4. User can toggle Cover Letter on/off and select Auto-Pilot or Manual mode
5. Empty sections (no content) are collapsed but visible with "Add" affordance
**Plans:** 3/3 plans complete
**Plans:**
- [x] 138-01-PLAN.md — Wave 0: Test scaffold for SectionCards (SectionCards.test.tsx, QuickSetupShell.test.tsx extensions, builderSlice.test.tsx)
- [x] 138-02-PLAN.md — Wave 1: SkillsCard + ProjectsCard with Chip grid pickers
- [x] 138-03-PLAN.md — Wave 2: WorkHistoryCard (accordion) + CoverLetterCard (radio mode)
**UI hint**: yes

#### Phase 139: Auto-Organize
**Goal:** Sections auto-order to standard resume order and can be manually reordered via drag-and-drop
**Depends on:** Phase 138
**Requirements:** ORG-01, ORG-03
**Success Criteria** (what must be TRUE):
1. Sections are ordered in standard resume order by default: Contact Header, Experience, Education, Skills, Projects
2. User can manually reorder sections via drag-and-drop on the Quick Setup page
**Plans**: 2/2 ✓
**Plans:**
2/2 plans complete
- [x] 139-02-PLAN.md — Wave 1: Update DEFAULT_SECTIONS order + add @dnd-kit/sortable drag handles to OrganizeSectionsStep
**UI hint**: yes

#### Phase 140: Smart Defaults Integration
**Goal:** Job selection triggers smart defaults re-computation and auto-populates Quick Setup selections
**Depends on:** Phase 136, Phase 138
**Requirements:** QS-06, DEF-01, DEF-02, DEF-03, DEF-04, DEF-05
**Success Criteria** (what must be TRUE):
1. Selecting a job in Quick Setup triggers re-computation of smart defaults
2. Auto-selected items are clearly labeled as "Auto-selected" to prevent phantom completeness
3. User can override any auto-selection via inline deselection
**Plans:** 3/3 plans complete
**Plans:**
- [x] 140-01-PLAN.md — Wave 1: SmartDefaultsController HTTP endpoints + useSmartDefaults hook foundation (DEF-01, DEF-04, DEF-05, QS-06)
- [x] 140-02-PLAN.md — Wave 2: QuickSetupShell wiring + SectionCard visual highlighting (DEF-02, DEF-03)
- [x] 140-03-PLAN.md — Wave 1: D-02 section header keyword-match summary text (gap closure)
**UI hint**: yes

#### Phase 141: Review & Confirmation
**Goal:** User confirms Quick Setup selections, sees summary, has 30s undo window, and lands on Review & Export
**Depends on:** Phase 139, Phase 140
**Requirements:** REV-01, REV-02, REV-03, NAV-01, NAV-02
**Success Criteria** (what must be TRUE):
1. After confirming Quick Setup, summary shows: selected skill count, bullet count, project count, cover letter status
2. "Undo" button appears for 30 seconds after confirmation, allowing user to revert Quick Setup selections
3. After confirmation, user lands on Review & Export step (not Experience, Projects, or Skills steps)
4. Streamlined flow has maximum 3 steps: Quick Setup, (optional Cover Letter step), Review & Export
5. No separate Experience, Projects, or Skills steps exist in the streamlined flow
**Plans:** 2/2 plans complete
**Plans:**
- [x] 141-01-PLAN.md — Wave 1: Redux undo state + QuickSetupConfirmationDialog + BuildResumeWorkflow streamlined flow (REV-01, REV-02, NAV-01, NAV-02)
- [x] 141-02-PLAN.md — Wave 2: QuickSetupShell modal intercept + ReviewExportStep undo button (REV-01, REV-02, REV-03)
**UI hint**: yes

#### Phase 142: Integration & Polish
**Goal:** Quick Setup fully integrated with BuildResumeWorkflow, Tailoring Panel accessible, edge cases resolved
**Depends on:** Phase 141
**Requirements:** QS-07, INT-03
**Success Criteria** (what must be TRUE):
1. One-click "Start Fresh" resets all Quick Setup selections to empty state
2. Tailoring Panel remains accessible from Review & Export step for job-specific adjustments after Quick Setup confirmation
3. All selection state persists correctly through draft initialization to BuildResumeWorkflow
**Plans:** 1/1 plans complete
**Plans:**
- [x] 142-01-PLAN.md — Start Fresh button + QS-07 tests + INT-03 verification (QS-07, INT-03)
**UI hint**: yes

### Progress Table

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 136. Smart Defaults Engine | 1/4 | Complete | 2026-03-25 |
| 137. Quick Setup Shell | 1/1 | Complete | 2026-03-25 |
| 138. Inline Deselection | 3/3 | Complete    | 2026-03-26 |
| 139. Auto-Organize | 2/2 | Complete    | 2026-03-26 |
| 140. Smart Defaults Integration | 3/3 | Complete    | 2026-03-27 |
| 141. Review & Confirmation | 2/2 | Complete    | 2026-03-27 |
| 142. Integration & Polish | 1/1 | Complete   | 2026-03-27 |

---

*Created: 2026-03-21*
*Last updated: 2026-03-27 after Phase 142 planning*
