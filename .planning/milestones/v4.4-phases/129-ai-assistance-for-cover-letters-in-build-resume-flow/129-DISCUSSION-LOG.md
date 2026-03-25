# Phase 129: ai assistance for cover letters in build resume flow - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-22
**Phase:** 129-ai-assistance-for-cover-letters-in-build-resume-flow
**Areas discussed:** Scope, UX Pattern, Backend Design, Draft Generation UX, Feature Independence

---

## Scope

**Question:** The goal mentions 'Help me start' (keyword extraction) and 'Write a draft' (generative fill). The project philosophy rejected AI-generated cover letters as 'impersonal'. How should this tension be resolved?

| Option | Description | Selected |
|--------|-------------|----------|
| Help me start only | Keyword extraction + guidance only. User writes all content. Matches project philosophy. | |
| Both Help me start and Write a draft | User-initiated draft generation, user reviews/edits before saving. Addresses CL-08 deferred concern. | ✓ |
| Let me clarify the tension first | I want to understand the tradeoffs before deciding on scope | |

**User's choice:** Both Help me start and Write a draft
**Notes:** Key mitigator is that both features are user-initiated and require review/edit before anything persists.

---

## UX Pattern

**Question:** How does the user trigger and interact with AI features within the cover-letter step?

| Option | Description | Selected |
|--------|-------------|----------|
| AI Assist Dialog | "Need help?" button in cover-letter step header. Opens dialog with keyword extraction + "Write draft" button. Similar to AiRewriteDialog pattern. | ✓ |
| Inline AI Panel | Collapsible panel below editor. Always visible when expanded. | |
| Floating Action | Small AI button in step footer. Expands into popover. | |

**User's choice:** AI Assist Dialog
**Notes:** Reuses existing AiRewriteDialog pattern, consistent with how AI rewrite works in the builder.

---

## Backend Design

**Question:** Does this reuse existing AI infrastructure, or does it need new endpoints?

| Option | Description | Selected |
|--------|-------------|----------|
| Single /coverLetters/ai/assist endpoint | One endpoint handles both features. mode: 'keywords' \| 'draft'. | |
| Two endpoints: /coverLetters/ai/keywords + /coverLetters/ai/draft | Separate endpoints, cleaner API contracts. | ✓ |
| Extend existing /resumes/ai/bullet-rewrite | Less clean, but less new code. | |

**User's choice:** Two endpoints
**Notes:** Cleaner separation, easier to test individually.

---

## Draft Generation UX

**Question:** Does the user see a comparison view or does it just fill the blocks directly?

| Option | Description | Selected |
|--------|-------------|----------|
| Comparison view | Shows empty blocks alongside generated blocks. More transparent. | |
| Direct fill | Blocks populated directly. User edits inline. Faster flow. | ✓ |
| Diff view | If starting from existing template, shows what changed. | |

**User's choice:** Direct fill
**Notes:** Faster flow, less cognitive overhead.

---

## Feature Independence

**Question:** Should users be able to trigger "Write a draft" without first running "Help me start"?

| Option | Description | Selected |
|--------|-------------|----------|
| Sequential | User must request "Help me start" first. Forces engagement with analysis. | |
| Independent | Both buttons available from the start. Faster for users who know what they want. | ✓ |

**User's choice:** Independent
**Notes:** Agreed — "Write a draft" should work on its own.

---

## Additional Constraint

**Constraint noted:** If AI is off (feature flag), the AI buttons are hidden. Cover-letter step works in manual-only mode (Phase 128 behavior). No blocked functionality.

---

## Claude's Discretion

The following were left to Claude's discretion during planning/implementation:
- Keyword extraction display format (chips, bullet points, suggested phrases)
- Specific prompt engineering for draft generation
- Confidence indicators and error states in the dialog
- Inline editing UX within the block editor after dialog closes
- Draft persistence model (Claude chose "As new template" per Phase 128 pattern)
