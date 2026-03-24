# Roadmap: Resume Hub

## Milestones

- [x] **v4.4 Cover Letters** — Phases 120-130 (shipped 2026-03-23)
- [ ] **v4.5 AI Auto-Pilot Cover Letters** — Planning

## Phases

<details>
<summary>Shipped: v4.4 Cover Letters (Phases 120-130)</summary>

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

### v4.5 AI Auto-Pilot Cover Letters

- [x] **Phase 131: Auto-Pilot Core Infrastructure** - Single-click trigger, all-blocks generation, edit-lock (completed 2026-03-23)
- [x] **Phase 132: Resume Bullets Wiring** - Pass resume bullets to AI, smart bullet selection (completed 2026-03-23)
- [x] **Phase 133: Per-Block Review UI** - Review UX, confidence indicators, individual block regeneration (completed 2026-03-24)
- [x] **Phase 134: Accept All + Fabrication Prevention** - Accept/Reject All, diff visibility, fabrication warnings (completed 2026-03-24)
- [x] **Phase 135: Error Handling Hardening** - Explicit Ollama errors, Accept All blocked on error (completed 2026-03-24)

## Phase Details

### Phase 131: Auto-Pilot Core Infrastructure

**Goal:** Users can trigger full cover letter auto-generation with a single click after selecting a job

**Depends on:** Nothing

**Requirements:** APLT-01, APLT-02, APLT-08

**Success Criteria** (what must be TRUE):
1. User sees a single-click/toggle trigger for auto-generation when a job is selected in the Build Resume flow
2. AI generates all blocks (salutation, opening, body paragraphs, closing, signature) in a single API call
3. Auto-generation is blocked when user has manually edited cover letter content (edit-lock)

**Plans:** 3/3 plans complete
- [ ] 131-01-PLAN.md - Types, state tracking, API wiring, Auto-Pilot button with disabled conditions
- [ ] 131-02-PLAN.md - CoverLetterReviewBanner, BlockHighlightWrapper, inline draft display

---

### Phase 132: Resume Bullets Wiring

**Goal:** AI generates personalized cover letter content using relevant resume bullets

**Depends on:** Phase 131

**Requirements:** APLT-03, APLT-04

**Success Criteria** (what must be TRUE):
1. User's resume bullets are passed to the AI generation endpoint when auto-pilot triggers
2. When AI feature flag is ON, bullet selection is LLM-assisted and ranked by job relevance
3. When AI feature flag is OFF, bullet selection uses keyword-based matching

**Plans:** 1/1 plans complete

---

### Phase 133: Per-Block Review UI

**Goal:** User can review each AI-generated block before committing to the editor

**Depends on:** Phase 132

**Requirements:** APLT-05, APLT-06, APLT-07

**Success Criteria** (what must be TRUE):
1. Per-block review UI displays generated content for each block (salutation, opening, body, closing, signature) before committing to editor
2. Block-level confidence indicator is displayed for each generated block
3. User can regenerate individual blocks without regenerating the full letter

**Plans:** 1/1 plans complete
- [ ] 133-01-PLAN.md - Per-block confidence, inline review controls, regenerateBlock API (7 tasks)

---

### Phase 134: Accept All + Fabrication Prevention

**Goal:** User has full control over accepting or rejecting AI-generated drafts with full visibility into changes

**Depends on:** Phase 133

**Requirements:** APLT-09, APLT-10, APLT-11, APLT-12, APLT-13

**Success Criteria** (what must be TRUE):
1. User can Accept All — entire AI draft is applied to cover letter blocks at once
2. User can Reject All — entire AI draft is discarded and previous state is restored
3. Diff visibility shows what AI changed from the original template for each block
4. Fabrication warnings highlight specific facts (names, numbers, dates) that AI generated and are not in resume input
5. Accept All is blocked when any block has low confidence — user must review low-confidence blocks individually

**Plans:** 1/1 plans complete

---

### Phase 135: Error Handling Hardening

**Goal:** Ollama failures are shown as explicit errors, never silent fallback content

**Depends on:** Phase 134

**Requirements:** APLT-14, APLT-15

**Success Criteria** (what must be TRUE):
1. Ollama failures (timeout, unavailable, parse error) are shown as explicit errors, not silent fallback content
2. Error states prevent Accept All until the error is resolved or draft is manually edited

**Plans:** 2/2 plans complete

**Plans:**
- [x] 135-01-PLAN.md — Server-side throw instead of fallback (generateDraft, regenerateBlock, extractKeywords)
- [x] 135-02-PLAN.md — Error alert Retry button, Accept All error gating, error clear on edit

---

## Progress

| Phase | Milestone | Plans | Status | Completed |
|-------|-----------|-------|--------|-----------|
| 120 | v4.4 | 2/2 | Complete | 2026-03-22 |
| 121 | v4.4 | 4/4 | Complete | 2026-03-22 |
| 122 | v4.4 | 2/2 | Complete | 2026-03-22 |
| 123 | v4.4 | 1/1 | Complete | 2026-03-22 |
| 124 | v4.4 | 1/1 | Complete | 2026-03-22 |
| 125 | v4.4 | 1/1 | Complete | 2026-03-22 |
| 126 | v4.4 | 1/1 | Complete | 2026-03-22 |
| 127 | v4.4 | 8/8 | Complete | 2026-03-22 |
| 128 | v4.4 | 3/3 | Complete | 2026-03-22 |
| 129 | v4.4 | 2/2 | Complete | 2026-03-23 |
| 130 | v4.4 | 2/2 | Complete | 2026-03-23 |
| 131 | v4.5 | 3/3 | Complete | 2026-03-23 |
| 132 | v4.5 | 1/1 | Complete | 2026-03-23 |
| 133 | v4.5 | 1/1 | Complete | 2026-03-24 |
| 134 | v4.5 | 1/1 | Complete   | 2026-03-24 |
| 135 | v4.5 | 2/2 | Complete    | 2026-03-24 |

---

*Created: 2026-03-21*
*Last updated: 2026-03-24 for Phase 135 planning*
