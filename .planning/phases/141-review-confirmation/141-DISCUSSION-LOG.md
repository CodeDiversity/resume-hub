# Phase 141: Review & Confirmation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-27
**Phase:** 141-review-confirmation
**Areas discussed:** Confirmation UX, 30s Undo Mechanics, WorkflowProgressRail, Cover Letter Placement

---

## Confirmation UX

| Option | Description | Selected |
|--------|-------------|----------|
| Modal dialog (recommended) | Click Start Building → modal shows summary → Confirm starts 30s undo + navigates to ReviewExport | ✓ |
| Inline ConfirmationStep | Dedicated confirmation step between Quick Setup and Review Export | |
| Inline in ReviewExport | Summary banner mixed with export controls | |

**User's choice:** Modal dialog
**Notes:** Clear confirmation pattern — blocks until user confirms, standard UX for important actions.

---

## 30s Undo Mechanics

| Option | Description | Selected |
|--------|-------------|----------|
| Corner button (recommended) | Small Undo Quick Setup text button in top-right corner of ReviewExport | ✓ |
| Banner | More prominent banner at top of ReviewExport | |

**User's choice:** Corner button
**Notes:** Unobtrusive but accessible — doesn't compete with export controls.

---

## WorkflowProgressRail

| Option | Description | Selected |
|--------|-------------|----------|
| Hide entirely (recommended) | Hide WorkflowProgressRail when in streamlined flow | ✓ |
| Show filtered rail | Show only Quick Setup, Organize, Review Export | |

**User's choice:** Hide entirely
**Notes:** With only 2-3 steps visible and all accessible from current screen, rail adds noise.

---

## Cover Letter Placement

| Option | Description | Selected |
|--------|-------------|----------|
| Between Organize and ReviewExport (recommended) | Flow: Quick Setup → Organize → [Cover Letter if enabled] → Review & Export | ✓ |
| Different placement | User wants Cover Letter placed differently | |

**User's choice:** Between Organize and ReviewExport (per Phase 139 D-08)
**Notes:** Aligns with Phase 139 D-08 which established Cover Letter comes after Organize.

---

## Claude's Discretion

- Modal appearance (exact layout, colors) — UI implementation detail
- Undo button exact styling — text button vs outlined, color
- Redux state shape for undo snapshot — technical implementation

---

*Phase: 141-review-confirmation*
*Context gathered: 2026-03-27*
