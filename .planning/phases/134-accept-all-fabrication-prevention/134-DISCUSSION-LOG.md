# Phase 134: Accept All + Fabrication Prevention - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-24
**Phase:** 134-accept-all-fabrication-prevention
**Areas discussed:** Diff Visibility, Fabrication Warnings, Low-Confidence Gate, Reject All

---

## Area 1: Diff Visibility

| Option | Description | Selected |
|--------|-------------|----------|
| Inline character diff | Red strikethrough on removed, green on inserted — like Word track changes | |
| Expandable diff panel | Each block has "See changes" toggle revealing before/after | ✓ |
| Visual highlighting only | Current background color change on modified blocks — no explicit diff | |

**User's choice:** "your discretion on these"
**Notes:** Claude selected Expandable diff panel as the sweet spot — adds real value without character-level diff complexity.

---

## Area 2: Fabrication Warnings

| Option | Description | Selected |
|--------|-------------|----------|
| Inline highlights | Flagged phrases get colored underline, click for explanation | ✓ |
| Per-block warning chip | Each block with fabrication gets a warning chip | ✓ (combined) |
| Dedicated summary panel | Above-editor panel listing all fabricated facts grouped by block | ✓ (combined) |

**User's choice:** "your discretion on these"
**Notes:** Claude selected combination approach — inline highlights give context, summary panel gives scannability. Fabricated facts non-blocking.

---

## Area 3: Accept All Low-Confidence Gate

| Option | Description | Selected |
|--------|-------------|----------|
| Button disabled + tooltip | Accept All disabled when any block is low confidence | ✓ |
| Button enabled + warning | Accept All enabled but shows warning dialog before applying | |

**User's choice:** "your discretion on these"
**Notes:** Already in STATE.md as a decided requirement. Claude selected disable-with-tooltip — clearest UX. Per-block controls remain functional.

---

## Area 4: Reject All

| Option | Description | Selected |
|--------|-------------|----------|
| Same as Discard | No new button — `handleDiscard` handles reject all | ✓ |
| Separate Reject All button | Explicit Reject All button alongside Accept All | |

**User's choice:** "your discretion on these"
**Notes:** No new button needed. `handleDiscard` already clears draft and reverts to original template. User can dismiss at any time.

---

## Claude's Discretion

The following were delegated to downstream agents (researcher/planner):

- Exact diff rendering style (strikethrough vs. color coding)
- Fabrication detection heuristics
- Summary panel placement
- Implementation order of diff vs. fabrication features

---

## Deferred Ideas

- Ollama error hardening with retry logic — Phase 135
- Character-level diff highlighting (stretch goal)
