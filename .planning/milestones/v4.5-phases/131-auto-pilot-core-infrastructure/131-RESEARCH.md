# Phase 131: Auto-Pilot Core Infrastructure - Research

**Researched:** 2026-03-23
**Domain:** Cover Letter Auto-Pilot trigger, draft generation, edit-lock, review banner
**Confidence:** HIGH

## Summary

Phase 131 implements the core auto-pilot infrastructure for cover letter generation: a single-click trigger that generates all letter blocks in one API call, with edit-lock protection and inline review flow. The existing `CoverLetterAiService.generateDraft()` already supports single-call multi-block generation with confidence scoring. The primary new work is the UI layer: the Auto-Pilot button, edit-lock state tracking, per-block highlighting, and the "Review Draft" banner with confidence badge.

**Primary recommendation:** Reuse `CoverLetterAiService.generateDraft()` directly from the existing `AiCoverLetterAssistDialog` flow. Add `hasUserEdited` tracking to `ResumeBuilderCoverLetterDraft` for edit-lock. Build the inline review banner within `CoverLetterStep` rather than spawning a new dialog.

---

## User Constraints (from CONTEXT.md)

### Locked Decisions

- **Trigger placement + style:** Prominent "Auto-Pilot" button at top of Cover Letter Step, replaces "Need help?" button
- **Button style:** Contained, prominent -- communicates primary action. Label: "Auto-Pilot" with AI icon
- **Trigger availability:** Enabled when cover letter checkbox is checked AND a job is selected; disabled with tooltip otherwise
- **Draft display:** Inline in editor with per-block highlighting. "Review Draft" banner at top with Accept All / Edit / Discard
- **Per-block highlighting:** Subtle background color change on modified blocks (visual diff)
- **Confidence visualization:** Overall badge in banner (green/yellow/red) + per-block dot indicators
- **Edit-lock behavior:** Track user manual edits; button shows "Unlock to Auto-Pilot" or disabled with tooltip; state clears on "Discard"
- **Generation flow:** Single API call via `CoverLetterAiService.generateDraft()`; 60-second timeout; on Ollama error show explicit error, do not populate blocks
- **Resume bullets:** Passed as empty array for Phase 131 (Phase 132 wires this up)

### Claude's Discretion

- Specific per-block dot indicator design (MUI Chip with dot vs Icon vs colored text)
- How to detect "user edited" state (onChange tracking vs dirty flag comparison)
- Banner placement and animation details

### Deferred Ideas (OUT OF SCOPE)

- Per-block regeneration (Phase 133)
- Accept All / Reject All with diff visibility (Phase 134)
- LLM-assisted bullet selection when AI flag ON (Phase 132)
- Fabrication detection and warnings (Phase 134)
- Ollama error hardening with retry logic (Phase 135)

---

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| APLT-01 | User can trigger full cover letter auto-generation with a single click/toggle after selecting a job | Auto-Pilot button wired to `generateDraft()` API; enabled only when job selected + cover letter enabled |
| APLT-02 | AI generates all blocks (salutation, opening, body paragraphs, closing, signature) in a single call | `CoverLetterAiService.generateDraft()` already does this; returns `DraftResponse` with `content` + `confidence` |
| APLT-08 | Auto-generation is blocked if user has manually edited cover letter content (edit-lock) | `hasUserEdited` flag added to `ResumeBuilderCoverLetterDraft`; button disabled/unlock-UI when true |

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React + TypeScript | (project default) | UI components | Primary frontend framework |
| MUI (Material UI) | (project default) | UI components | Button, Alert, Chip, Stack, Box, CircularProgress, Dialog |
| React Hook Form | (project default) | Form state management in CoverLetterStep | Already in use |
| RTK Query | (project default) | API mutations | `useCreateCoverLetterTemplateMutation` already used |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@mui/icons-material` | (project default) | AI icon for Auto-Pilot button | `AutoFixHigh` already imported as `AiIcon` |
| `coverLetterAi.ts` (client) | N/A | API wrapper for `generateDraft` | Already exists at `client/src/features/coverLetters/coverLetterAi.ts` |

### API Layer (Server)

| Service | Method | Purpose |
|---------|--------|---------|
| `CoverLetterAiService` | `generateDraft(userId, dto)` | Already implements single-call all-block generation |
| `OllamaResumeWriterService` | `callOllamaWithTimeout(prompt, 60000)` | 60-second timeout configured |

**No new packages needed.** Phase 131 is purely UI/state-layer work on top of existing infrastructure.

---

## Architecture Patterns

### Recommended Project Structure

```
client/src/features/
├── resumes/components/build-resume/
│   ├── steps/CoverLetterStep.tsx    # MODIFY: Add Auto-Pilot button, review banner
│   └── types.ts                     # MODIFY: Add hasUserEdited to ResumeBuilderCoverLetterDraft
└── coverLetters/
    ├── components/
    │   ├── AiCoverLetterAssistDialog.tsx  # REUSE: underlying generateDraft API
    │   ├── CoverLetterReviewBanner.tsx    # NEW: inline review banner (Accept All/Edit/Discard)
    │   └── BlockHighlightWrapper.tsx       # NEW: per-block highlight with dot indicator
    └── coverLetterAi.ts             # REUSE: generateDraft API call
```

### Pattern 1: Auto-Pilot Button Replacement

**What:** Replace "Need help?" button in `CoverLetterStep` header with prominent Auto-Pilot button
**When to use:** When cover letter enabled + job selected + not edit-locked
**Implementation:**
```tsx
// In CoverLetterStep header area (lines 264-272 current)
<AiFlagWrapper>
  <Button
    variant="contained"  // CHANGED from default/outlined
    startIcon={<AiIcon />}
    onClick={handleAutoPilot}
    disabled={!canAutoPilot}  // computed from enabled + selectedJob + !hasUserEdited
  >
    Auto-Pilot
  </Button>
</AiFlagWrapper>
```

### Pattern 2: Edit-Lock State Tracking

**What:** Add `hasUserEdited: boolean` to `ResumeBuilderCoverLetterDraft`; set true when user types in any block field after template selection
**When to use:** Edit-lock prevents auto-pilot from overwriting user-provided content
**Key insight:** This is a one-way flag -- once set, only "Discard" (revert to template) clears it. Phase 133 may add per-block tracking.
```typescript
// types.ts
export interface ResumeBuilderCoverLetterDraft {
  enabled: boolean;
  templateId?: string | null;
  templateName?: string | null;
  category?: string | null;
  content: CoverLetterContent;
  fontFamily?: FontFamily;
  dirty: boolean;
  hasUserEdited?: boolean;  // NEW: edit-lock flag
}
```

### Pattern 3: Review Draft Banner (Inline)

**What:** After generation, show "Review Draft" banner inline above the editor with Accept All / Edit / Discard actions + overall confidence badge
**When to use:** After successful `generateDraft()` call
**Placement:** Between the "Job-linked prompts" section and the "Structured letter content" editor
**Banner structure:**
```
┌─────────────────────────────────────────────────────────────┐
│ [AiIcon] Review Draft     [Confidence: High/Medium/Low]    │
│                                                      [Accept All] [Edit] [Discard] │
└─────────────────────────────────────────────────────────────┘
```

### Pattern 4: Per-Block Highlighting

**What:** Subtle background color change on blocks that AI modified vs. original template
**When to use:** When displaying generated draft in editor
**Implementation:** Wrap each block field in `CoverLetterContentFields` with a highlight container
```tsx
// Colors (MUI sx prop)
const blockColors = {
  modified: 'action.hover',        // subtle gray for AI-modified
  original: 'background.paper',     // default
};
// Per-block dot indicator: small colored circle (green/yellow/red) under field label
```

### Pattern 5: Inline Generation with Error Handling

**What:** `handleAutoPilot` calls `generateDraft()` directly (no dialog), shows loading state, on success sets draft + shows banner, on error shows error alert
**When to use:** Auto-pilot button click
**Implementation:**
```tsx
const handleAutoPilot = async () => {
  setAutoPilotLoading(true);
  setAutoPilotError(null);
  try {
    const result = await generateDraft({
      templateBlocks: watchedContent,
      jobDescription: selectedJob?.jobDescription ?? '',
      jobTitle: selectedJob?.title ?? '',
      company: selectedJob?.company ?? '',
      resumeBullets: [],  // Phase 132
    });
    setGeneratedDraft(result.content);
    setOverallConfidence(result.confidence);
    setShowReviewBanner(true);
  } catch (err) {
    setAutoPilotError(err instanceof Error ? err.message : 'Generation failed');
  } finally {
    setAutoPilotLoading(false);
  }
};
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Cover letter generation | Custom LLM integration | `CoverLetterAiService.generateDraft()` | Already handles Ollama timeout, parsing, confidence estimation, fallback |
| Confidence scoring | Custom heuristics | Existing `estimateConfidence()` in service | Uses field completeness heuristics already implemented |
| Placeholder substitution | Custom regex replacer | `substitutePlaceholders()` from Phase 124 | Already handles `{{company}}`, `{{jobTitle}}`, `{{hiringManager}}` |
| Structured block model | Custom content shape | `CoverLetterContent` type | Already used everywhere: `{salutation, opening, body[], closing, signature}` |

---

## Common Pitfalls

### Pitfall 1: Edit-lock not cleared on template re-select

**What goes wrong:** If user selects a new template after manually editing, edit-lock stays true even though content was replaced by template.
**Why it happens:** `hasUserEdited` is a one-way flag that never gets reset except on explicit Discard.
**How to avoid:** Reset `hasUserEdited = false` in `handleTemplateSelect()` since selecting a template replaces all content with a fresh template.

### Pitfall 2: Stale `watchedContent` in generation call

**What goes wrong:** `handleAutoPilot` captures `watchedContent` via closure, but if form hasn't committed yet, it may pass stale data.
**Why it happens:** `watchedContent` from `useWatch` is实时 but the effect that syncs to `onDraftChange` runs after render.
**How to avoid:** In `handleAutoPilot`, call `getValues()` to get the absolute latest form values right before the API call, not `watchedContent`.

### Pitfall 3: Ollama error silently populates blocks

**What goes wrong:** If `generateDraft()` throws, error should be shown but blocks should NOT be populated.
**Why it happens:** Phase 131 context says "On Ollama error: show explicit error message (not silent fallback), don't populate blocks"
**How to avoid:** Only call `setGeneratedDraft` in the `try` block, not in `catch`. The `catch` should only set error state.

### Pitfall 4: Button enabled without job context

**What goes wrong:** Auto-pilot button enabled even when no job selected, leading to generation call with empty `{{company}}`/`{{jobTitle}}` placeholders.
**Why it happens:** `selectedJob` check not properly wired to button disabled state.
**How to avoid:** `disabled={!coverLetter.enabled || !selectedJob || coverLetter.hasUserEdited}` as computed value derived from props/state.

---

## Code Examples

### Existing API call (verified from `coverLetterAi.ts` + `AiCoverLetterAssistDialog.tsx`)

```typescript
// Source: client/src/features/coverLetters/coverLetterAi.ts lines 41-62
const result = await generateDraft({
  templateBlocks: watchedContent,      // CoverLetterContent
  jobDescription: selectedJob?.jobDescription ?? '',
  jobTitle: selectedJob?.title ?? '',
  company: selectedJob?.company ?? '',
  resumeBullets: [],  // Phase 132
});
// Returns: { content: CoverLetterContent, confidence: 'high' | 'medium' | 'low' }
```

### Existing DraftResponse shape (verified from `cover-letter-ai.service.ts` lines 12-21)

```typescript
// Source: server/src/cover-letter-ai/cover-letter-ai.service.ts
export interface DraftResponse {
  content: {
    salutation: string;
    opening: string;
    body: string[];
    closing: string;
    signature: string;
  };
  confidence: 'high' | 'medium' | 'low';
}
```

### Confidence badge colors (from `AiCoverLetterAssistDialog.tsx` line 244)

```tsx
// Source: client/src/features/coverLetters/components/AiCoverLetterAssistDialog.tsx
color={draftResult.confidence === 'high' ? 'success' : draftResult.confidence === 'medium' ? 'warning' : 'default'}
// Maps to: green (success), yellow (warning), gray (default)
```

### Button disabled conditions (from context)

```tsx
// Computed from context decisions
const canAutoPilot = coverLetter.enabled && selectedJob && !coverLetter.hasUserEdited;
// Button disabled tooltip: !selectedJob ? "Select a job first" : coverLetter.hasUserEdited ? "Unlock to Auto-Pilot" : ""
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| "Need help?" button opens `AiCoverLetterAssistDialog` | "Auto-Pilot" button generates inline with review banner | Phase 131 | User stays in context; no dialog context-switch |
| No edit-lock | `hasUserEdited` flag prevents AI overwriting user edits | Phase 131 | Trust model preserved |
| Dialog-based draft review | Inline banner with per-block highlighting | Phase 131 | Lays foundation for Phase 133 per-block review |
| Per-call confidence in dialog chip | Banner confidence badge + per-block dot indicators | Phase 131 | Unified review experience |

**No deprecated patterns in this phase.** The existing `AiCoverLetterAssistDialog` continues to work for the "assist" flow (keywords + draft from within dialog). Auto-pilot is a parallel, more streamlined path.

---

## Open Questions

1. **Per-block `hasUserEdited` granularity**
   - What we know: `hasUserEdited` is a boolean on the whole draft
   - What's unclear: Should Phase 133 per-block regeneration require tracking which specific blocks were edited?
   - Recommendation: Keep Phase 131 as whole-draft boolean; add per-block tracking in Phase 133 if needed

2. **"Discard" behavior on edit-locked content**
   - What we know: Discard should revert to template and clear `hasUserEdited`
   - What's unclear: Should this also discard user edits AND the AI draft, or just clear the draft and re-enable auto-pilot?
   - Recommendation: "Discard" = clear AI draft and set `hasUserEdited = false`, keeping the current user content visible

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Jest (server: `jest.config.js` at `server/jest.config.js`; client: project default) |
| Server test pattern | `*.spec.ts` in `src/` directories |
| Client test pattern | `*.test.ts` in `__tests__/` directories |
| Quick run command | `cd server && npm test -- --testPathPattern="cover-letter-ai" --testNamePattern="generateDraft"` |
| Full suite command | `cd server && npm test -- --testPathPattern="cover-letter-ai"` |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| APLT-01 | Auto-pilot button triggers generation | unit | `npm test -- CoverLetterStep` | (test file does not exist yet) |
| APLT-02 | generateDraft called with all blocks in one call | unit | `npm test -- coverLetterAi.service.spec.ts` | ✅ existing |
| APLT-08 | Button disabled when hasUserEdited=true | unit | `npm test -- CoverLetterStep` | (test file does not exist yet) |

### Sampling Rate

- **Per task commit:** Unit tests for modified functions
- **Per wave merge:** Full cover-letter-ai test suite
- **Phase gate:** Server tests green + existing client tests pass

### Wave 0 Gaps

- [ ] `client/src/features/resumes/components/build-resume/steps/__tests__/CoverLetterStep.test.tsx` -- covers APLT-01, APLT-08
- [ ] `server/src/cover-letter-ai/__tests__/cover-letter-ai.service.spec.ts` -- already exists, verify APLT-02 coverage
- [ ] No framework install needed -- Jest already configured

*(Existing test infrastructure covers most server-side logic; client-side CoverLetterStep tests are the main gap)*

---

## Sources

### Primary (HIGH confidence)

- `CoverLetterStep.tsx` (lines 1-519) -- Current implementation, button location, form structure
- `AiCoverLetterAssistDialog.tsx` (lines 1-276) -- Existing generateDraft flow, confidence badge, error handling pattern
- `cover-letter-ai.service.ts` (lines 1-231) -- generateDraft implementation, DraftResponse, confidence estimation
- `coverLetterAi.ts` (client, lines 1-62) -- Client-side API wrapper
- `ResumeBuilderCoverLetterDraft` type in `types.ts` (lines 57-65) -- Existing type to extend
- `GenerateDraftDto` in `server/src/cover-letter-ai/dto/generate-draft.dto.ts` -- API input shape

### Secondary (MEDIUM confidence)

- `builderSlice.ts` -- Redux state management for cover letter draft
- `useResumeBuilderDraft.ts` -- Draft hook

### Tertiary (LOW confidence)

- None

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- existing codebase patterns, no new libraries
- Architecture: HIGH -- clear extension points (button replacement, banner insertion, flag addition)
- Pitfalls: HIGH -- edit-lock reset, stale closure, error handling are predictable issues with clear mitigations

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (30 days -- this is a UI layer phase with stable API contracts)
