# Phase 138: Inline Deselection - Context

**Gathered:** 2026-03-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Quick Setup page gains inline deselection: users can toggle off entire sections and deselect specific items without navigating to separate steps. Extends the Phase 137 shell with interactive section cards.

**Deliverables:**
- Interactive section toggle cards (Work History, Projects, Skills) with toggle switch + expand/collapse
- Cover Letter card with on/off toggle and Auto-Pilot/Manual sub-selection
- Inline item picker for each section (bullets, projects, skills) — expanded within the card
- "Add" affordance for empty sections (ORG-02)
- Empty arrays sent to Redux draft when sections are toggled off

</domain>

<decisions>
## Implementation Decisions

### Section Toggle: Two-Action Cards
- **D-01:** Each section card has BOTH a toggle switch AND an expand arrow
- Toggle switch: excludes or includes the entire section (sets all item IDs to empty array when OFF)
- Expand arrow: reveals inline item picker for fine-grained selection
- Already-excluded sections don't expand (expand is disabled when toggle is OFF)
- Visual: toggle on left, section name + item count in middle, expand chevron on right

### Cover Letter: Inline Sub-Mode Toggle
- **D-02:** Cover Letter card has a top-level on/off toggle
- When ON: reveals Auto-Pilot / Manual radio buttons inline within the same card
- When OFF: cover letter excluded from draft (enabled: false)
- Auto-Pilot mode: sets coverLetter.enabled=true, user triggers generation later
- Manual mode: sets coverLetter.enabled=true, user edits blocks directly

### Empty Section "Add" Affordance
- **D-03:** Empty sections display a collapsed card with an "Add [Item]" button
- Clicking "Add" expands the card inline with an appropriate input flow
- For Work History: shows inline "Add Work History" form
- For Projects: shows inline "Add Project" form
- For Skills: shows inline skill input/tag entry
- Card shows dashed border when empty to indicate "Add" affordance

### Skills Deselection: Chip Grid with X
- **D-04:** Selected skills displayed as a wrap grid of chips
- Each chip has an X button to deselect that individual skill
- Chips use MUI `Chip` component with `onDelete` prop
- Clicking chip X calls `setSelectedSkillIds` removing that skillId
- All-selected state shows all chips; none-selected shows empty grid with "Add Skills" prompt

### Work History Deselection: Accordion List
- **D-05:** Work History section expands to show list of jobs (per `WorkHistorySelector.tsx` pattern)
- Each job accordion shows bullets with checkboxes
- Toggle off a job deselects all its bullets
- Individual bullet checkboxes allow fine-grained control
- Already-handled pattern: existing `WorkHistorySelector.tsx` Accordion + AccordionSummary + AccordionDetails

### Projects Deselection: Chip Grid with X
- **D-06:** Selected projects displayed as chips in a wrap grid (mirrors skills pattern)
- Each chip has X to deselect
- Single click on chip X removes projectId from `selectedProjectIds`

### Draft Initialization on Toggle
- **D-07:** When toggle switches OFF: set empty array for that section's IDs in draft
- When toggle switches ON: populate with all items (or smart-default-selected items after Phase 140)
- Expand state does NOT affect draft — only explicit item selection does

### Phase 138 Scope Boundaries
- **D-08:** Smart defaults highlighting (DEF-02, DEF-03) — Phase 140
- **D-09:** Section drag-and-drop reordering — Phase 139
- **D-10:** Review & Confirmation summary + 30s undo — Phase 141

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase 137 (Quick Setup Shell)
- `.planning/phases/137-quick-setup-shell/137-CONTEXT.md` — D-01 through D-07 decisions, shell structure, QuickSetupShell.tsx location
- `.planning/phases/137-quick-setup-shell/137-CONTEXT.md` §Phase Scope Boundaries — Phase 138 scope (inline deselection, Cover Letter toggle)

### Phase 136 (Smart Defaults Engine)
- `.planning/phases/136-smart-defaults-engine/136-CONTEXT.md` — `matchSkillsByKeywords` and `matchBulletsByKeywords` functions available for keyword highlighting (wired in Phase 140)

### Requirements & State
- `.planning/ROADMAP.md` §Phase 138 — success criteria for QS-02, QS-03, QS-04, QS-05, ORG-02
- `.planning/REQUIREMENTS.md` §[QS] Quick Setup (QS-02 through QS-05) + §[ORG] Auto-Organize (ORG-02) — requirement text

### Code References
- `client/src/features/resumes/components/build-resume/QuickSetupShell.tsx` — existing shell with static cards to extend (lines 135-154 section cards, lines 156-164 CTA button)
- `client/src/features/resumes/components/WorkHistorySelector.tsx` — existing MUI Accordion pattern with expand/collapse for job bullets (lines 105-391 SortableJobAccordion)
- `client/src/features/resumes/components/build-resume/types.ts` — `ResumeBuilderDraft`, `ResumeBuilderSelections`, `ResumeBuilderCoverLetterDraft` types
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts` — `setSelectedSkillIds`, `setSelectedBulletIds`, `setSelectedProjectIds` actions

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `QuickSetupShell.tsx` — Phase 137 shell to extend with interactive toggles
- `WorkHistorySelector.tsx` SortableJobAccordion — existing accordion pattern for job+bullet lists
- MUI `Accordion`, `AccordionSummary`, `AccordionDetails` — already used in codebase
- MUI `Chip` with `onDelete` — existing pattern for removable tags
- `useResumeBuilderDraft` actions: `setSelectedSkillIds(ids[])`, `setSelectedProjectIds(ids[])`, `setSelectedBulletIds(ids[])`

### Established Patterns
- Toggle switches: MUI `Switch` component
- Expand icons: MUI `ExpandMoreRoundedIcon` (per LegalPageLayout.tsx)
- Section cards: MUI `Paper` with `variant="outlined"` (per QuickSetupShell.tsx)
- Chip grids: MUI `Stack` with `direction="row"` + `flexWrap="wrap"` gap

### Integration Points
- `QuickSetupShell.tsx` — add local state for expanded sections, toggle states, cover letter mode
- `handleStartBuilding` — update to use actual selected IDs from state (not empty arrays)
- Redux draft `selections` — wire section toggle state to `setSelectedSkillIds`, `setSelectedProjectIds`, `setSelectedWorkHistoryBullets`

</code_context>

<specifics>
## Specific Ideas

- Section cards should feel like a preference panel — clean, minimal, confidence-inspiring
- Cover Letter card should mirror the same two-action pattern: toggle on/off, then pick mode
- Empty sections should use dashed-outline cards to indicate "add" affordance without being visually loud
- All item selections happen inline — no navigation, no modal

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 138-inline-deselection*
*Context gathered: 2026-03-26*
