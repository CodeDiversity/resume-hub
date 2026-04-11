# Phase 137: Quick Setup Shell - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-25
**Phase:** 137-quick-setup-shell
**Areas discussed:** Navigation Flow, Form Layout, Resume Name Auto-fill, Contact Pre-fill Mechanism

---

## Navigation Flow

| Option | Description | Selected |
|--------|-------------|----------|
| Integrated page (`/resumes/build` with conditional rendering) | Quick Setup UI renders within existing BuildResumePage, no new route | ✓ |
| Standalone route (`/resumes/quick-setup`) | Separate route for quick setup, navigate to BuildResumeWorkflow after confirmation | |

**User's choice:** Integrated page approach
**Notes:** Cleaner URL semantics, less route churn. BuildResumePage detects quick-setup context (no resumeId and no jobId) and renders Quick Setup component instead of the wizard.

---

## Form Layout

| Option | Description | Selected |
|--------|-------------|----------|
| Job selector + Resume name + 3 section toggle cards | Job dropdown at top, auto-fill resume name, Work/Projects/Skills toggles, collapsible expand per section (Phase 138) | ✓ |

**User's choice:** Job selector + Resume name + 3 section toggle cards
**Notes:** Matches QS-01 through QS-04 scope. Phase 138 adds inline deselection (expand/collapse per section with specific item toggles).

---

## Resume Name Auto-fill

| Option | Description | Selected |
|--------|-------------|----------|
| Auto-fill from job.company when job selected, manual override always available | QS-06 requirement: resume name pre-fills from job's company name | ✓ |
| Manual entry only | User must type resume name from scratch | |

**User's choice:** Auto-fill from job.company with manual override
**Notes:** QS-06 is explicit requirement. User can always override.

---

## Contact Pre-fill Mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| Via setDraft() with header field — getProfile() before setDraft(), merge into header | ContactHeaderStep already reads header from draft, reuse existing pattern | ✓ |

**User's choice:** Via setDraft() with header field
**Notes:** updateHeader plumbs values into draft state. ContactHeaderStep already has isProfileLoading prop and profile pre-fill pattern.

---

## Claude's Discretion

- Specific UI component choices (MUI Card vs Paper, checkbox styling, expand/collapse animation) — left to Phase 138 planning
- Exact order of section cards (Work → Projects → Skills vs other ordering) — default order documented, Phase 139 drag-and-drop may change
- Job selector query (all jobs vs recent jobs only) — left to planning

## Deferred Ideas

- Cover Letter toggle with Auto-Pilot/Manual modes — Phase 138
- Inline deselection per section — Phase 138
- Section drag-and-drop reordering — Phase 139
- Smart defaults (last-used, keyword highlighting) — Phase 140
- Review & Confirmation summary + 30s undo — Phase 141
