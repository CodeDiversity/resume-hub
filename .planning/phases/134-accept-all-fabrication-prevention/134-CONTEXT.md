# Phase 134: Accept All + Fabrication Prevention - Context

**Gathered:** 2026-03-24
**Status:** Ready for planning

<domain>
## Phase Boundary

User has full control over accepting or rejecting AI-generated drafts with full visibility into changes. Fabrication warnings highlight specific facts (names, numbers, dates) that AI generated and are not in resume input. Accept All is gated on confidence level.

**In scope:**
- Reject All (discard draft, revert to original template)
- Diff visibility per block (before/after on demand)
- Fabrication warnings (inline highlights + summary panel)
- Accept All blocked when any block has low confidence

**Out of scope for this phase:**
- Ollama error hardening (Phase 135)
- Per-block confidence indicators (Phase 133 — complete)
- Individual block Accept/Reject/Regenerate (Phase 133 — complete)
- Smart bullet selection (Phase 132 — complete)

</domain>

<decisions>
## Implementation Decisions

### Diff Visibility
- Each modified block (in per-block review mode) shows a "See changes" toggle
- When expanded, displays:
  - **Before** — original template content (gray, may use strikethrough)
  - **After** — AI-generated content (normal)
- Per-block Accept/Reject/Regenerate controls remain visible below the diff
- Diff state is local (not persisted) — collapsed by default

### Fabrication Warnings
- AI prompt updated to flag fabricated content (names, numbers, dates not found in resume or job posting)
- Server returns `fabricatedFacts: string[]` per block alongside content
- **Inline highlights:** Flagged phrases get a subtle red underline in the rendered content
- **Summary panel:** A collapsible "Fabrication Warnings" panel at the top of the editor lists all fabricated facts grouped by block name
- Fabricated facts are non-blocking — user can still Accept All after reviewing warnings

### Accept All Low-Confidence Gate
- If any block has `low` confidence, Accept All button in `CoverLetterReviewBanner` is `disabled`
- Disabled button shows tooltip: "Accept All is blocked until low-confidence blocks are reviewed individually"
- Per-block Accept/Reject/Regenerate remains fully functional for low-confidence blocks
- User can still Accept All individually per block, or use per-block controls to raise confidence via Regenerate

### Reject All
- No new button — `handleDiscard` in `CoverLetterStep` is the reject-all action
- `handleDiscard` clears: `generatedDraft`, `overallConfidence`, `perBlockConfidence`, hides banner
- `hasUserEdited` state is preserved — user's manual edits remain after discard

### Claude's Discretion
- Exact diff rendering style (strikethrough vs. color coding) — implement as standard inline diff
- Fabrication detection heuristics (what counts as "not in resume") — researcher to investigate
- Summary panel placement (above editor vs. inside banner) — researcher to recommend
- Implementation order of diff vs. fabrication features — planner decides

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Cover Letter Auto-Pilot
- `.planning/phases/131-auto-pilot-core-infrastructure/131-CONTEXT.md` — Auto-Pilot trigger, review banner, edit-lock context
- `.planning/phases/133-per-block-review-ui/133-PLAN.md` — Per-block review controls, BlockHighlightWrapper, confidence tokens
- `client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx` — Existing Accept All / Edit / Discard banner
- `client/src/features/coverLetters/components/BlockHighlightWrapper.tsx` — Existing per-block controls with Accept/Reject/Regenerate
- `client/src/features/coverLetters/theme/tokens.ts` — `CONFIDENCE_COLORS`, `CONFIDENCE_LABELS`, `CONFIDENCE_CHIP_COLORS`

### AI Generation
- `server/src/cover-letter-ai/cover-letter-ai.service.ts` — `DraftResponse` with `blockConfidence`, `parseDraftResponse`
- `server/src/cover-letter-ai/cover-letter-ai.prompt.ts` — `buildDraftPrompt` with per-block confidence

### Resume Bullets Wiring
- `client/src/features/resumes/utils/bulletSelection.ts` — `selectBulletsKeywordMatch`, `selectBulletsLLMAssisted`

</canonical_refs>

<codebase>
## Existing Code Insights

### Reusable Assets
- `CoverLetterReviewBanner`: Already has Accept All / Edit / Discard — only needs disabled state + tooltip for low-confidence gate
- `BlockHighlightWrapper`: Already has per-block Accept/Reject/Regenerate — only needs "See changes" diff toggle added
- `CONFIDENCE_CHIP_COLORS`: Maps high→success, medium→warning, low→error — reuse for fabrication warning chips
- `handleAcceptAll`, `handleDiscard`: Already wired in `CoverLetterStep`

### Established Patterns
- Confidence colors: high=#2e7d32 (green), medium=#ed6c02 (orange), low=#d32f2f (red)
- MUI Chip used for confidence labels
- Per-block review mode: `reviewMode="per-block"` prop on `BlockHighlightWrapper`

### Integration Points
- `CoverLetterStep.tsx`: Add diff state per block, fabrication summary state
- `CoverLetterReviewBanner`: Conditionally disable Accept All button based on per-block confidence
- `BlockHighlightWrapper`: Add diff expansion state and inline fabrication highlights
- `cover-letter-ai.service.ts`: Add `fabricatedFacts` to `DraftResponse`, update prompt for fabrication detection
- `cover-letter-ai.prompt.ts`: Update `buildDraftPrompt` to ask LLM to flag fabricated content

</codebase>

<specifics>
## Specific Ideas

No specific references from prior discussion. Open to standard approaches for diff rendering.

</specifics>

<deferred>
## Deferred Ideas

- Ollama error hardening with retry logic — Phase 135
- Character-level diff highlighting (stretch goal if time permits)

---

*Phase: 134-accept-all-fabrication-prevention*
*Context gathered: 2026-03-24*
