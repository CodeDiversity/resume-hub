# Phase 139: Auto-Organize - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-26
**Phase:** 139-auto-organize
**Areas discussed:** Default Section Order, Drag-and-Drop UI Location, Reorder Interaction Style

---

## Default Section Order

| Option | Description | Selected |
|--------|-------------|----------|
| A | Work History → Education → Skills → Projects (ORG-01 aligned, Training excluded) | ✓ |
| B | Keep current: Work History → Skills → Projects → Training → Education | |
| C | You decide / different order | |

**User's choice:** Option A — Work History → Education → Skills → Projects
**Notes:** Standard resume order. Training excluded from default (only shown when content exists).

---

## Drag-and-Drop UI Location

| Option | Description | Selected |
|--------|-------------|----------|
| A | Quick Setup page only — drag handles embedded in section cards | |
| B | Dedicated Organize step — OrganizeSectionsStep becomes middle step | ✓ |
| C | Both Quick Setup + Organize step — quick tweaks in Quick Setup, full UI in dedicated step | |

**User's choice:** Option B — Dedicated Organize step
**Notes:** Organize step sits between Quick Setup and optional Cover Letter step. Cover Letter comes last since resume bullets need to be in final order before generating cover letter content.

---

## Reorder Interaction Style

| Option | Description | Selected |
|--------|-------------|----------|
| A | Drag handles + visual feedback (@dnd-kit) — grip icon on left of each card | ✓ |
| B | Full card drag — entire card is draggable, no handle | |
| C | Hybrid: Drag handles + Up/Down buttons coexist | |

**User's choice:** Option A — Drag handles + visual feedback
**Notes:** Mirrors existing BulletSelector.tsx drag pattern. @dnd-kit already in allowed packages.

---

## Flow Order (final clarification)

| Option | Description | Selected |
|--------|-------------|----------|
| A | Quick Setup → Organize → Review & Export (no separate Cover Letter step) | |
| B | Quick Setup → (optional Cover Letter) → Organize → Review & Export | |
| C | Quick Setup → Organize → (optional Cover Letter) → Review & Export | ✓ |

**User's choice:** Option C
**Notes:** Logical sequence — first decide what content, then how to order, then optional cover letter generation (which depends on final bullet order).

---

## Claude's Discretion

- Flow order (Option C) was delegated to Claude — user said "you decide what makes sense"
- Reasoning: Cover Letter content depends on resume bullets being in final order, so Cover Letter should come after Organize

---

## Deferred Ideas

None — discussion stayed within phase scope

