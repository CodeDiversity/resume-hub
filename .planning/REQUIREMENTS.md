# Requirements: v4.6 Streamlined Builder Flow

**Milestone:** v4.6
**Goal:** Reduce builder steps from 8 to 3 max by replacing click-through with smart defaults
**Created:** 2026-03-25

---

## v1 Requirements

### [QS] Quick Setup

- [ ] **QS-01**: User sees a single Quick Setup page as the first step when building a new resume
- [x] **QS-02**: Quick Setup shows toggles for: Work History (all included), Projects (all included), Skills (all included), Cover Letter (on/off)
- [x] **QS-03**: User can toggle off any section to deselect all items in that category
- [x] **QS-04**: User can expand a collapsed section to deselect specific items inline (without navigating to a separate step)
- [x] **QS-05**: User can toggle Cover Letter on/off and select Auto-Pilot or Manual mode
- [x] **QS-06**: Resume name auto-fills from selected job's company name (manual override available)
- [ ] **QS-07**: One-click "Start Fresh" resets all selections to empty state

### [DEF] Smart Defaults

- [x] **DEF-01**: When user returns to build a resume, Quick Setup pre-selects their last-used selections for skills, projects, and work history bullets
- [x] **DEF-02**: Skills matching job keywords are visually highlighted (e.g., badge or emphasis) when a job is selected
- [x] **DEF-03**: Work history bullets matching job keywords are visually highlighted when a job is selected
- [x] **DEF-04**: All work history bullets are included by default when no job is selected
- [x] **DEF-05**: All projects are included by default when no job is selected

### [ORG] Auto-Organize

- [x] **ORG-01**: Sections are ordered in standard resume order by default: Contact Header → Experience → Education → Skills → Projects
- [x] **ORG-02**: Empty sections (no content) are collapsed but visible with "Add" affordance
- [x] **ORG-03**: User can manually reorder sections via drag-and-drop on the Quick Setup page or a dedicated Organize step

### [REV] Review & Confirmation

- [x] **REV-01**: After confirming Quick Setup, a summary shows: selected skill count, bullet count, project count, cover letter status
- [x] **REV-02**: User has 30 seconds to undo Quick Setup selections via an "Undo" button that appears
- [x] **REV-03**: After Quick Setup confirmation, user lands on Review & Export step

### [NAV] Navigation Flow

- [x] **NAV-01**: Streamlined flow has maximum 3 steps: Quick Setup → (optional Cover Letter step) → Review & Export
- [x] **NAV-02**: No separate Experience, Projects, or Skills steps — content is selected on Quick Setup page
- [ ] **NAV-03**: Contact Header step is removed — contact info pre-fills from user profile

### [INT] Integration

- [ ] **INT-01**: Quick Setup initializes draft state, then navigates to BuildResumeWorkflow at the review-export step
- [ ] **INT-02**: Existing `useResumeBuilderDraft` state is pre-populated by Quick Setup selections
- [ ] **INT-03**: Tailoring Panel remains accessible from Review & Export step for job-specific adjustments

---

## Future Requirements (Deferred)

| ID | Requirement | Reason Deferred |
|----|-------------|-----------------|
| FUT-01 | Smart bullet selection via LLM ranking (instead of keyword match) | High complexity, requires LLM integration |
| FUT-02 | Visual diff showing changes from previous resume version | Medium complexity, low urgency |
| FUT-03 | Advanced mode escape hatch to full 8-step flow | User explicitly declined |

---

## Out of Scope

| Feature | Reason |
|---------|--------|
| Separate Experience/Projects/Skills steps | Replaced by Quick Setup inline selection |
| Manual contact header entry | Pre-fills from profile |
| Auto-advance without confirmation | Breaks user consent contract |
| Permanent undo/redo system | 30s window sufficient for MVP |

---

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| QS-01 | Phase 137 | Pending |
| QS-02 | Phase 138 | Complete |
| QS-03 | Phase 138 | Complete |
| QS-04 | Phase 138 | Complete |
| QS-05 | Phase 138 | Complete |
| QS-06 | Phase 137, Phase 140 | Complete |
| QS-07 | Phase 142 | Pending |
| DEF-01 | Phase 136 | Complete |
| DEF-02 | Phase 136 | Complete |
| DEF-03 | Phase 136 | Complete |
| DEF-04 | Phase 136 | Complete |
| DEF-05 | Phase 136 | Complete |
| ORG-01 | Phase 139 | Complete |
| ORG-02 | Phase 138 | Complete |
| ORG-03 | Phase 139 | Complete |
| REV-01 | Phase 141 | Complete |
| REV-02 | Phase 141 | Complete |
| REV-03 | Phase 141 | Complete |
| NAV-01 | Phase 141 | Complete |
| NAV-02 | Phase 141 | Complete |
| NAV-03 | Phase 137 | Pending |
| INT-01 | Phase 137 | Pending |
| INT-02 | Phase 137 | Pending |
| INT-03 | Phase 142 | Pending |

---

*Last updated: 2026-03-25*
