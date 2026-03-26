# Phase 139: Auto-Organize - Context

**Gathered:** 2026-03-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Quick Setup flow gains a dedicated Organize step: sections auto-order to standard resume order on new drafts, and users can manually reorder sections via drag-and-drop. This step sits between Quick Setup and the optional Cover Letter step.

**Deliverables:**
- Default section order: Work History → Education → Skills → Projects (Training excluded from default)
- Dedicated Organize step with drag-and-drop reordering (middle of 3-step flow)
- Drag handles using @dnd-kit/sortable for section reordering
- 3-step streamlined flow: Quick Setup → Organize → (optional Cover Letter) → Review & Export

</domain>

<decisions>
## Implementation Decisions

### Standard Section Order
- **D-01:** New drafts use default order: Work History → Education → Skills → Projects
- **D-02:** Training section is excluded from the default order (only appears when content exists — per ORG-02 empty section handling from Phase 138)
- **D-03:** Contact Header is NOT part of the reorderable sections — it's fixed at the top of the resume, not a content section

### Dedicated Organize Step
- **D-04:** Organize step is the middle step in the streamlined flow: Quick Setup → Organize → (optional Cover Letter) → Review & Export
- **D-05:** Cover Letter step comes AFTER Organize step — resume bullets are in final order when generating cover letter content
- **D-06:** The Organize step reuses existing `OrganizeSectionsStep.tsx` infrastructure — adds drag-and-drop, no need to rebuild

### Drag-and-Drop Interaction
- **D-07:** Drag handles (grip icon ⠿) on the left of each section card for drag initiation
- **D-08:** Uses @dnd-kit/sortable library (already in allowed packages per v4.6 "no new npm packages" decision)
- **D-09:** Up/Down buttons REMAIN alongside drag handles — both interaction modes coexist (accessibility + mouse preference)
- **D-10:** Visual feedback on drag: card lifts with shadow, drop zone highlights

### Phase Scope Boundaries
- **D-11:** Smart defaults highlighting (DEF-02, DEF-03) — Phase 140
- **D-12:** Review & Confirmation summary + 30s undo — Phase 141
- **D-13:** Cover Letter step wiring to BuildResumeWorkflow — Phase 141

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase 138 (Inline Deselection)
- `.planning/phases/138-inline-deselection/138-CONTEXT.md` — D-09 deferred drag-and-drop to Phase 139; ORG-02 empty section handling already shipped

### Phase 137 (Quick Setup Shell)
- `.planning/phases/137-quick-setup-shell/137-CONTEXT.md` — QuickSetupShell.tsx structure, handleStartBuilding flow, section cards

### Phase 136 (Smart Defaults Engine)
- `.planning/phases/136-smart-defaults-engine/136-CONTEXT.md` — smart defaults functions ready for Phase 140 wiring

### Requirements & State
- `.planning/ROADMAP.md` §Phase 139 — success criteria for ORG-01, ORG-03
- `.planning/REQUIREMENTS.md` §[ORG] Auto-Organize (ORG-01, ORG-02, ORG-03) — requirement text
- `.planning/STATE.md` v4.6 decisions — standard resume order: Contact Header → Experience → Education → Skills → Projects

### Code References
- `client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx` — existing step to extend with drag-and-drop
- `client/src/features/resumes/redux/builderSlice.ts` — `reorderSections` action (lines 113-121)
- `client/src/features/resumes/utils/workflowUtils.ts` — `DEFAULT_SECTIONS` to update (lines 55-85)
- `client/src/features/resumes/components/build-resume/types.ts` — `ResumeSectionNode` type (lines 43-49)
- `client/src/features/resumes/components/BulletSelector.tsx` — existing drag-to-reorder pattern with @dnd-kit (line 242)
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts` — `reorderSections` hook wrapper (lines 70-71)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `OrganizeSectionsStep.tsx` — existing step component to extend with drag handles
- `builderSlice.reorderSections` — existing Redux action for section reordering
- `BulletSelector.tsx` drag pattern — @dnd-kit usage example to mirror
- `DEFAULT_SECTIONS` in `workflowUtils.ts` — needs updating to new order

### Established Patterns
- Drag handles: MUI `DragIndicator` icon or `icons/DragHandle`
- @dnd-kit/sortable: `SortableContext`, `useSortable`, `verticalListSortingStrategy`
- Section cards: MUI `Paper` with `variant="outlined"`
- Stack spacing: MUI `Stack` with `spacing={1.5}` for section lists

### Integration Points
- `BuildResumeWorkflow.tsx` — add Organize step between Quick Setup and Cover Letter
- `workflowUtils.ts` — update DEFAULT_SECTIONS order to match D-01
- `builderSlice.ts` — `reorderSections` already exists and works

</code_context>

<specifics>
## Specific Ideas

- Drag-and-drop should feel smooth — card lifts with shadow on drag, smooth reorder animation
- Section cards in the Organize step should show the section title clearly with a drag handle
- Empty sections (no content) remain hidden from the Organize step per ORG-02

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 139-auto-organize*
*Context gathered: 2026-03-26*
