# Phase 131: Auto-Pilot Core Infrastructure - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Single-click trigger for full cover letter auto-generation in the Build Resume flow. Users can trigger AI to generate all blocks (salutation, opening, body paragraphs, closing, signature) in one call after selecting a job. Edit-lock prevents auto-generation if user has manually edited content.

**Out of scope for this phase:**
- Per-block review UI (Phase 133)
- Accept All / Reject All behavior (Phase 134)
- Resume bullets wiring and smart selection (Phase 132)
- Fabrication warnings (Phase 134)
- Error handling hardening (Phase 135)

</domain>

<decisions>
## Implementation Decisions

### Trigger placement + style
- Prominent "Auto-Pilot" button at top of Cover Letter Step
- Replaces the current "Need help?" button (which opens AiCoverLetterAssistDialog)
- Button style: contained, prominent — communicates this is a primary action
- Label: "Auto-Pilot" with an AI icon

### Trigger availability conditions
- Button enabled when: cover letter checkbox is checked AND a job is selected
- Button disabled (with tooltip) when: no job selected or cover letter not enabled
- This ensures auto-pilot always has job context ({{company}}, {{jobTitle}}) for personalization

### Draft display approach
- After generation, result displays inline in the editor with per-block highlighting
- "Review Draft" banner appears at top of step with options: Accept All / Edit / Discard
- Per-block highlighting shows which blocks AI modified (visual diff — subtle background color change)
- User stays in context rather than being sent to a separate dialog
- Sets up foundation for Phase 133's per-block review UI

### Confidence visualization
- Overall confidence badge shown in "Review Draft" banner (high/medium/low with color: green/yellow/red)
- Per-block subtle dot indicators under each modified block (green/yellow/red dot)
- Keeps UI lightweight for Phase 131 — Phase 133 builds explicit per-block review on this foundation
- Confidence affects Accept All gating in Phase 134 (low confidence blocks block Accept All)

### Edit-lock behavior
- Track whether user has manually edited any block content after template selection
- If edited: auto-pilot button shows "Unlock to Auto-Pilot" or is disabled with tooltip
- Prevents AI from overwriting user's explicit edits (trust model)
- State clears if user explicitly "discards" their edits and reverts to template

### Generation flow
- Single API call generates all blocks (already implemented in generateDraft)
- Uses existing CoverLetterAiService.generateDraft() method
- Passes: templateBlocks, jobDescription, jobTitle, company, resumeBullets (empty for Phase 131)
- 60-second timeout already configured
- On Ollama error: show explicit error message (not silent fallback), don't populate blocks

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AiCoverLetterAssistDialog`: Existing dialog with generateDraft flow — auto-pilot button will replace this button but reuse the underlying generateDraft API
- `CoverLetterAiService.generateDraft()`: Already generates all blocks in single call, returns DraftResponse with content + confidence
- `CoverLetterStep`: Existing step in Build Resume flow — auto-pilot button goes here at top
- `CoverLetterContentFields`: Existing block editor — per-block highlighting can use similar patterns

### Established Patterns
- Confidence levels: 'high' | 'medium' | 'low' — already in DraftResponse, reuse for badge colors
- Ollama error handling: explicit errors shown, not silent fallback — continue this pattern
- Structured blocks: salutation, opening, body[], closing, signature — already the data model
- Placeholder substitution: {{company}}, {{jobTitle}}, {{hiringManager}} — auto-pilot should respect these

### Integration Points
- CoverLetterStep.tsx: Add auto-pilot button in header area (replaces "Need help?" button)
- ResumeBuilderCoverLetterDraft type: May need to track `hasUserEdited` flag for edit-lock
- CoverLetterAiService: Already has generateDraft — might need new method or flag for "auto-pilot mode" vs "assist mode"

</code_context>

<specifics>
## Specific Ideas

- "I want the auto-pilot button to feel powerful and fast — like a rocket launch, not a settings menu"
- Button should be visually distinct from "Save as New Template" and other secondary actions
- Think of it as "turbo mode" for cover letter creation

</specifics>

<deferred>
## Deferred Ideas

- Per-block regeneration (Phase 133)
- Accept All / Reject All with diff visibility (Phase 134)
- LLM-assisted bullet selection when AI flag ON (Phase 132)
- Fabrication detection and warnings (Phase 134)
- Ollama error hardening with retry logic (Phase 135)

</deferred>

---

*Phase: 131-auto-pilot-core-infrastructure*
*Context gathered: 2026-03-23*
