# Phase 140: Smart Defaults Integration - Context

**Gathered:** 2026-03-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Smart Defaults Engine (Phase 136) is wired to the Quick Setup UI (Phase 138). When a user selects a job in Quick Setup, the system recomputes which skills, projects, and bullets are relevant using keyword matching, highlights them visually, and auto-populates the section cards. When no job is selected, all items are included by default.

**Deliverables:**
- Job selection triggers smart defaults recomputation (debounced 300ms)
- Auto-selected items labeled with section summary + subtle visual treatment
- Last-used + keyword-matched merge (union, deduped)
- All items pre-included when no job selected (DEF-04/DEF-05)
- Last-used selections saved on "Start Building" confirmation

</domain>

<decisions>
## Implementation Decisions

### Smart Defaults Trigger
- **D-01:** On job selection change, smart defaults recompute with a 300ms debounce
- Rationale: smooth UX without flicker; avoids flash of stale data on rapid job switching
- Implementation: wrap recompute logic in debounce, cancel previous pending call

### Auto-Selected Labeling
- **D-02:** Section header shows summary text (e.g., "4 of 8 skills match Python backend")
- **D-03:** Auto-selected chips use a lighter background color to indicate "suggested" vs user-confirmed
- **D-04:** Tooltip on hover explains: "Auto-selected based on job keywords — click X to remove"
- Rationale: meets "clearly labeled" success criteria without visual noise

### Last-Used vs Keyword-Matched Merge
- **D-05:** Merge strategy: start with last-used selections, add keyword-matched items, deduplicate
- **D-06:** Priority order: last-used (DEF-01) then keyword-matched (DEF-02/DEF-03)
- **D-07:** Items that are both last-used AND keyword-matched appear once (no duplication)
- Rationale: respects returning user's preferences while tailoring to the new job

### No-Job Default Behavior
- **D-08:** When no job is selected, all work history bullets are included by default (DEF-04 — from Phase 136)
- **D-09:** When no job selected, all projects are included by default (DEF-05 — from Phase 136)
- **D-10:** Section cards remain toggleable — user can still toggle a whole section off
- Rationale: "included by default" means pre-checked, not suggested

### Last-Used Persistence
- **D-11:** `saveLastUsedSelections()` called on "Start Building" confirmation with current selections
- **D-12:** `getLastUsedSelections()` called on Quick Setup mount to restore prior preferences

### Phase Scope Boundaries
- **D-13:** Keyword extraction (min 2-char, tokenized substring) already implemented in Phase 136 SmartDefaultsService
- **D-14:** Section toggle cards (SkillsCard, ProjectsCard, WorkHistoryCard) already exist from Phase 138
- **D-15:** Inline deselection UI already exists from Phase 138 — smart defaults simply pre-populate selections

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase 136 (Smart Defaults Engine)
- `.planning/phases/136-smart-defaults-engine/136-CONTEXT.md` — D-01 through D-05, SmartDefaultsService functions: `saveLastUsedSelections`, `getLastUsedSelections`, `matchSkillsByKeywords`, `matchBulletsByKeywords`
- `server/src/smart-defaults/smart-defaults.service.ts` — existing service implementation with tokenized substring match, 2-char min, `normalizeJobKeywords` helper

### Phase 138 (Inline Deselection)
- `.planning/phases/138-inline-deselection/138-CONTEXT.md` — D-01 through D-10, SectionCard structure, toggle/expand UI, chip grid pattern
- `client/src/features/resumes/components/build-resume/SectionCards/SkillsCard.tsx` — existing card with chips
- `client/src/features/resumes/components/build-resume/SectionCards/ProjectsCard.tsx` — existing card with chips
- `client/src/features/resumes/components/build-resume/SectionCards/WorkHistoryCard.tsx` — existing card with accordion

### Phase 137 (Quick Setup Shell)
- `.planning/phases/137-quick-setup-shell/137-CONTEXT.md` — D-01 through D-07, QuickSetupShell structure, handleJobChange, handleStartBuilding
- `client/src/features/resumes/components/build-resume/QuickSetupShell.tsx` — existing shell with job selector (lines 35-45 handleJobChange, lines 47-92 handleStartBuilding)

### Requirements & State
- `.planning/ROADMAP.md` §Phase 140 — success criteria for QS-06 (job selection trigger), DEF-01, DEF-02, DEF-03, DEF-04, DEF-05
- `.planning/REQUIREMENTS.md` §[DEF] Smart Defaults — DEF-01 through DEF-05
- `.planning/STATE.md` §v4.6 decisions — no new npm packages, quick setup is pre-flight configurator

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SmartDefaultsService` — already has all matching functions (matchSkillsByKeywords, matchBulletsByKeywords, getDefaultBulletIds, getDefaultProjectIds, saveLastUsedSelections, getLastUsedSelections)
- `QuickSetupShell.tsx` handleJobChange (lines 35-45) — natural hook point for triggering recomputation
- SectionCard components with chip grids — existing visual components to extend with highlighting
- `useResumeBuilderDraft` actions — `setSelectedSkillIds`, `setSelectedProjectIds`, `setSelectedBulletIds` already exist

### Integration Points
- SmartDefaultsService API endpoints needed: `POST /smart-defaults/selections` (save) and `GET /smart-defaults/selections` (load)
- QuickSetupShell mount effect — call getLastUsedSelections and apply to local state
- handleJobChange — after job selection resolved, call matchSkillsByKeywords and matchBulletsByKeywords, update selected IDs

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 140-smart-defaults-integration*
*Context gathered: 2026-03-26*
