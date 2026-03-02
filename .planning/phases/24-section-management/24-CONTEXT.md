# Phase 24: Section Management - Context

**Gathered:** 2026-03-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Enable users to reorder Work History entries via drag-drop and toggle visibility of individual job entries in the resume builder. The Work History section also respects global section visibility toggle. This phase focuses on the Resume Builder UI — Work History management page is separate.

</domain>

<decisions>
## Implementation Decisions

### Drag-drop behavior
- Use @dnd-kit sortable pattern (already installed)
- Visual feedback: item elevates with shadow while dragging, placeholder shows drop zone
- Smooth 200ms animations for reordering
- Drag handle icon (six dots / grip icon) on left side of each job entry
- Works within the existing WorkHistorySelector accordion layout

### Visibility toggle
- Eye icon toggle button on each job entry (right side, next to bullet count chip)
- Toggle button uses outlined icon when visible, filled when hidden
- Hidden jobs remain visible in selector but styled with reduced opacity (0.5) and strikethrough on company name
- Hidden jobs are excluded from PDF output and resume preview
- Per-job visibility stored in local component state (not persisted to backend in this phase)

### Persistence strategy
- Order changes apply immediately to local state in ResumeBuilder
- Order is NOT persisted to backend in this phase — applies to current session only
- Visibility toggle is session-only (not persisted)
- Future phase can add backend persistence if needed

### Hidden items handling
- Hidden jobs show in selector with reduced opacity (0.5 alpha)
- Job title and company show but with strikethrough styling
- Eye icon shows filled (hidden) state
- Clicking toggle restores visibility immediately
- Hidden jobs do NOT appear in bullet selection dropdowns

### Claude's Discretion
- Exact drag-drop animation timing
- Specific opacity value for hidden items (within MUI theme)
- Whether to show hidden jobs in collapsed or expanded accordion state
- Keyboard accessibility for drag-drop
- Exact styling of drag handle

</decisions>

<specifics>
## Specific Ideas

- "I want to be able to hide jobs I don't want on this particular resume without deleting them from my work history"
- Drag-drop should feel smooth, similar to Trello/Notion drag interactions
- Hidden jobs should be visually distinct but not clutter the UI

</specifics>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities — already installed in client/package.json
- WorkHistorySelector component — existing accordion-based layout to enhance
- ResumeBuilder section visibility toggle — existing logic at line 308-315 can inform pattern

### Established Patterns
- MUI components used throughout (Box, Paper, Accordion, IconButton, Chip)
- Local state management with useState/useCallback
- Checkbox + Accordion pattern already used in WorkHistorySelector

### Integration Points
- WorkHistorySelector.tsx — main component to modify
- ResumeBuilder.tsx — passes selectedBulletIds to WorkHistorySelector
- WorkHistory type in workHistory.ts — add optional visibility field if persistence needed later

</codebase_context>

<deferred>
## Deferred Ideas

- Backend persistence for job order — future phase
- Backend persistence for visibility toggle — future phase
- Apply visibility to Work History management page (not just resume builder) — separate phase

</deferred>

---

*Phase: 24-section-management*
*Context gathered: 2026-03-02*
