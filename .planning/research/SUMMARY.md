# Project Research Summary

**Project:** Streamlined Builder Flow
**Domain:** Resume builder form consolidation (8-step wizard to quick-setup experience)
**Researched:** 2026-03-25
**Confidence:** MEDIUM-HIGH

## Executive Summary

The Streamlined Builder Flow is a UX consolidation effort to simplify the existing 8-step resume builder wizard into a Quick Setup page with smart defaults, inline deselection, and auto-organization. Experts approach this by treating Quick Setup as a **pre-flight configuration page** that initializes draft state before delegating to the existing proven workflow -- not as a replacement for BuildResumeWorkflow. The existing infrastructure (react-hook-form, @dnd-kit, Redux Toolkit, React Query) is sufficient; no new npm packages are required. The primary risk is that consolidation can create hidden complexity, phantom completeness signals, and state synchronization issues if not implemented carefully. Mitigation requires persistent selection summaries, clear auto-selection labeling, and lifting all selection state to the global draft.

## Key Findings

### Recommended Stack

**No new packages needed.** The existing technology stack covers all requirements:

- **react-hook-form** (7.71.2) -- `useFieldArray` for dynamic arrays; `watch()` for auto-save
- **@dnd-kit** (6.3.1/10.0.0) -- Drag-and-drop for auto-organize section ordering
- **zod** (4.3.6) -- Schema defaults via `.default()` for smart defaults at the schema level
- **Redux Toolkit** (2.11.2) -- Cross-component state for section visibility and ordering
- **React Query** (5.90.21) -- Debounced mutations for draft auto-save/persistence

The primary work is **architectural refactoring** (consolidating 8 forms into 1 page), not new library adoption.

### Expected Features

**Must have (table stakes):**
- Quick Setup page with smart defaults (last-used selections) -- Returning users expect faster starts
- Inline deselection with toggle/chip UI -- Users expect to modify defaults in place
- Toggle-based section visibility -- Consistent checkbox/toggle patterns, not "Show/Hide" buttons
- Auto-organize sections with empty section handling -- Smart defaults reduce manual ordering friction
- Confirmation step before applying Quick Setup -- Never auto-advance without user consent

**Should have (competitive differentiators):**
- Job-tailored Quick Setup -- Auto-populate with job-relevant content when job context available
- Visual change summary before confirmation -- Show what was auto-selected vs. previously selected

**Defer to v2+:**
- Smart bullet selection (LLM integration for relevance scoring) -- High complexity, needs validation
- Full undo/redo system -- 30-second undo window sufficient for MVP

### Architecture Approach

Quick Setup is a **pre-flight configurator** that loads profile content, applies smart defaults, sets initial draft state, then transitions to the existing BuildResumeWorkflow at the review-export step. This preserves the proven step-by-step UX for fine-tuning while eliminating friction for users who want smart defaults.

**Major components:**
1. `QuickSetupPage` -- Route entry point, orchestrates loading and navigation
2. `QuickSetupForm` -- Main consolidated form with inline editing sections
3. `SmartDefaultsEngine` -- Job-keyword matching for auto-selecting matching content
4. `useSmartDefaults` hook -- Applies job-keyword matching to auto-select bullets/skills/projects
5. `useAutoOrganize` hook -- Determines optimal section order based on content density

**State Management:** Option A (Pre-populate Before Navigation) recommended -- Quick Setup dispatches `setDraft(preconfiguredDraft)` and `setStep('review-export')`, then navigates to `/resumes/build`. No changes to `builderSlice.ts` or `useResumeBuilderDraft` required.

### Critical Pitfalls

1. **Progressive Disclosure Collapse Loses Critical Context** -- When 8 steps become 1 view with accordions, users lose the "you are here" progress mental model. Prevent with persistent selection summary bar ("4 bullets selected, 2 skills chosen") and visual progress per section (empty circle, half-filled, checkmark).

2. **Auto-Included Content Creates Phantom Completeness** -- Auto-inclusion reduces friction but creates false "done" signals. Users assume auto-selected content is curated. Prevent with clear "Auto-selected" labeling, relevance scoring indicators, and a visible "Start fresh" option.

3. **Toggle-Based Configuration Creates Hidden Complexity** -- Toggles hide decisions; users miss them or cannot audit state. Prevent with toggle-plus-summary ("Include Projects [ON: 2 projects selected]"), section presence indicators, and an "Advanced" escape hatch to step-by-step builder.

4. **State Synchronization Fractures Across Sections** -- Collapsing sections may unmount components and lose local state. Prevent by keeping all sections mounted (CSS visibility), lifting ALL selection state to draft, and showing "Draft saved" timestamps.

5. **"Just One More Thing" Intra-Step Complexity** -- Consolidating 8 steps into 3 by batching creates long forms with missed content. Prevent with true sub-section boundaries, in-page anchors, and completion gates per sub-section ("Experience [2/5 done], Skills [0/3 done]").

6. **Preview Disconnect Creates False Confidence** -- Debounced preview creates doubt and duplicate actions. Prevent with optimistic preview updates (immediate, not tied to save debounce) and separate "Saving..." indicators.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation -- Smart Defaults Engine
**Rationale:** Pure functions with no React dependencies; must be validated in isolation before UI integration.
**Delivers:** `smartDefaults.ts` utility with job-keyword matching, `useSmartDefaults` hook
**Uses:** Existing `clientMatcher.ts` patterns (baseline matching via `analyzeJobMatch`)
**Avoids:** Architectural mistakes baked into UI layer

### Phase 2: Quick Setup Shell -- Route and Basic Form
**Rationale:** Establishes the new route and page structure before adding interactive features.
**Delivers:** `QuickSetupPage.tsx` route, `QuickSetupForm.tsx` with basic layout, wired to `useResumeBuilderDraft` actions
**Uses:** Existing Redux state management, no new packages
**Avoids:** Preview Disconnect pitfall (preview not wired yet)

### Phase 3: Inline Deselection -- Toggle UI and Content Selection
**Rationale:** Core interaction pattern; must work consistently before adding auto-organize.
**Delivers:** `InlineDeselectChip.tsx`, `ContentSelectionCard.tsx` with collapsible sections
**Implements:** Collapsible Section with Inline Actions pattern from ARCHITECTURE.md
**Avoids:** State Synchronization Fractures (ALL selection state goes through draft actions)

### Phase 4: Auto-Organize -- Section Ordering
**Rationale:** Depends on Phase 3 content selection being stable; adds drag-and-drop complexity.
**Delivers:** `useAutoOrganize` hook, `AutoOrganizeSection.tsx`, wired to `actions.reorderSections`
**Uses:** @dnd-kit `SortableContext` (already in codebase)
**Avoids:** Progressive Disclosure Collapse (section order visible in checklist)

### Phase 5: Smart Defaults Integration -- Job-Tailored Selection
**Rationale:** Depends on Smart Defaults Engine (Phase 1) and content selection UI (Phase 3).
**Delivers:** Job selection triggers re-computation of smart defaults, auto-populates form
**Avoids:** Auto-Included Phantom Completeness (auto-selected items clearly labeled)

### Phase 6: Preview Synchronization -- Real-time Updates
**Rationale:** Late integration because it requires stable form state to test properly.
**Delivers:** Preview pane updates immediately from React state (not tied to save debounce)
**Avoids:** Preview Disconnect pitfall

### Phase 7: Polish and Escape Hatch
**Rationale:** Final integration and edge cases; includes power-user escape hatch.
**Delivers:** "Switch to step-by-step builder" link, completeness validation, 30-second undo window
**Avoids:** Toggle Hidden Complexity (escape hatch for power users)

### Phase Ordering Rationale

- **Foundation first:** Smart Defaults Engine (Phase 1) has no UI dependencies and validates the core algorithm.
- **Shell before features:** Phase 2 establishes the route and form structure before adding interactive complexity.
- **Content selection before ordering:** Users must select content before ordering matters; Phase 3 precedes Phase 4.
- **Smart defaults after basic UI:** Phase 5 integrates the algorithm with stable UI.
- **Preview late:** Preview synchronization (Phase 6) requires stable form state; optimistic updates need careful testing.
- **Polish last:** Escape hatch and polish (Phase 7) after all major flows work.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 5 (Smart Defaults Integration):** Job-keyword matching threshold needs tuning; existing `analyzeJobMatch` provides baseline but exact scoring unclear
- **Phase 6 (Preview Synchronization):** Exact debounce timing and optimistic update strategy needs implementation planning

Phases with standard patterns (skip research-phase):
- **Phase 1 (Foundation):** Pure utility functions, no architectural decisions
- **Phase 3 (Inline Deselection):** Toggle/chip UI patterns well-documented in codebase (`OrganizeSectionsStep.tsx`)
- **Phase 4 (Auto-Organize):** @dnd-kit patterns well-established in codebase

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Verified against `client/package.json`; no new packages needed |
| Features | MEDIUM | Based on established UX patterns (NNGroup, Baymard); limited public resume-builder-specific research |
| Architecture | MEDIUM-HIGH | Strong codebase integration points; Option A recommended with clear rationale |
| Pitfalls | MEDIUM | Based on established UX/HCI principles and codebase analysis; limited public post-mortems for resume builder consolidation |

**Overall confidence:** MEDIUM-HIGH

### Gaps to Address

- **Job-tailored threshold:** What match score constitutes "job-relevant"? Needs tuning during Phase 5 implementation.
- **Default selection count:** Industry guidance suggests 5-7 maximum; exact count for resume content needs validation.
- **Change summary granularity:** Per-section vs. per-item display affects UI complexity; needs decision during Phase 5.
- **Collapse vs. hide behavior:** Empty sections should collapse (can expand) not hide (can add) for consistent UX.
- **Auto-inclusion in resume context:** No academic research specifically on auto-inclusion UX for resume content; inferred from general form UX.

## Sources

### Primary (HIGH confidence -- codebase analysis)
- `client/package.json` -- Existing dependencies, versions
- `BuildResumeWorkflow.tsx` -- Current 8-step architecture, state management, progress rail
- `useResumeBuilderDraft.ts` -- Draft state architecture
- `OrganizeSectionsStep.tsx` -- Existing toggle pattern for visibility
- `clientMatcher.ts` -- Job-keyword matching for smart defaults
- `workflowUtils.ts` -- Section assembly and draft initialization

### Secondary (MEDIUM confidence -- established UX principles)
- NNGroup Progressive Disclosure: https://www.nngroup.com/articles/progressive-disclosure/
- NNGroup Form Design: https://www.nngroup.com/articles/web-form-design/
- Baymard Institute form UX research
- Coglode Default Effect research

### Tertiary (LOW confidence -- domain inference)
- Resume builder consolidation patterns -- Inferred from general form consolidation
- Auto-inclusion UX for resume content -- Underexplored area, needs validation

---

*Research completed: 2026-03-25*
*Ready for roadmap: yes*
