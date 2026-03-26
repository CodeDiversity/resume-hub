# Phase 138: Inline Deselection - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-26
**Phase:** 138-inline-deselection
**Areas discussed:** Section toggle behavior, Cover Letter mode, Empty section affordance, Skills deselection UI

---

## Area 1: Section Toggle Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| A: Two-action cards | Toggle switch to exclude section + expand arrow to pick specific items. Expand disabled when toggle OFF. | ✓ |
| B: Tri-state chips | Chip cycles through "All included" → "Some selected" → "None" with count badge. | |
| C: Separate toggle row | Simple on/off toggle above each section. Expand always available. Toggle doesn't block expansion. | |

**User's choice:** A — Two-action cards
**Notes:** Toggle switch excludes entire section. Expand arrow reveals inline item picker. Expand disabled when toggle is OFF.

---

## Area 2: Cover Letter Mode Selection

| Option | Description | Selected |
|--------|-------------|----------|
| A: Sub-toggle within card | When Cover Letter ON, show Auto-Pilot / Manual radio buttons inline. Mirrors Phase 131 pattern. | ✓ |
| B: Separate card | Own card with 3-way toggle (Off / Auto-Pilot / Manual). | |
| C: Revealed on enable | Toggle ON reveals full cover letter config inline. Toggle OFF collapses. | |

**User's choice:** A — Sub-toggle within Cover Letter card
**Notes:** When ON, Auto-Pilot/Manual radio buttons shown inline within the same card.

---

## Area 3: Empty Section "Add" Affordance

| Option | Description | Selected |
|--------|-------------|----------|
| A: "Add" button in collapsed card | Empty section shows card with "Add [Item]" button. Click expands inline form. | ✓ |
| B: Ghost card with dashed border | Empty slots as dashed-outline cards with "+" icon. | |
| C: Single prominent "Add" flow | When all sections empty, show one "Add your first item" flow. | |

**User's choice:** A — "Add" button within collapsed card
**Notes:** Empty sections display collapsed card with "Add [Item]" button. Clicking expands inline.

---

## Area 4: Skills Deselection UI

| Option | Description | Selected |
|--------|-------------|----------|
| A: Chip grid with X buttons | Selected skills as chips in wrap grid. Each chip has X to deselect. Consistent with MUI patterns. | ✓ |
| B: Checkbox list | Standard list with checkboxes. More space. | |
| C: Toggle chips | Chips toggle selected/deselected on click. No explicit X. | |

**User's choice:** A — Chip grid with X buttons
**Notes:** Chips use MUI Chip with onDelete. Mirrors project chips pattern.

---

## Claude's Discretion

All 4 areas had a clear recommended option based on codebase patterns and prior phase decisions. User approved all recommendations (A, A, A, A).

---

*Discussion log complete: 2026-03-26*
