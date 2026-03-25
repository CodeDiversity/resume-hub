# Phase 133: Per-Block Review UI - Research

**Researched:** 2026-03-23
**Domain:** Per-block review UI, per-block confidence, individual block regeneration
**Confidence:** HIGH

## Summary

Phase 133 implements the user-facing review layer for AI-generated cover letter content. The core gap is that `generateDraft()` currently returns only overall confidence, and the UI shows a blanket Accept All / Edit / Discard banner rather than per-block controls. The work spans: (1) enhancing the LLM prompt to return per-block confidence, (2) building a per-block review UI that shows generated content inline with Accept/Reject/Regenerate controls, and (3) adding a single-block regeneration endpoint.

---

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| APLT-05 | Per-block review UI shows generated content before committing to editor | BlockHighlightWrapper needs inline diff view with Accept/Reject per block |
| APLT-06 | Block-level confidence indicator is displayed for each generated block | Server returns per-block confidence; BlockHighlightWrapper already has dot indicator |
| APLT-07 | User can regenerate individual blocks without regenerating the full letter | New `regenerateBlock()` API; per-block regenerate button in review UI |

---

## User Constraints (from CONTEXT.md)

### Locked Decisions
- None explicitly stated for this phase

### Claude's Discretion
- How to implement per-block confidence (LLM self-assessment vs. heuristic inference)
- How to render the per-block diff (inline expansion vs. tooltip vs. side panel)
- Specific animation/transitions for block reveal

### Deferred Ideas (OUT OF SCOPE)
- Full diff view between template and generated (APLT-11, deferred to Phase 134)
- Fabrication warnings (APLT-12, deferred to Phase 134)
- Accept All blocked on low confidence blocks (APLT-13, deferred to Phase 134)

---

## Standard Stack

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React + TypeScript | (project default) | UI components | Primary frontend framework |
| MUI (Material UI) | (project default) | Button, Alert, Stack, Box, Chip, IconButton | Already used throughout cover letter UI |
| React Hook Form | (project default) | Form state in CoverLetterStep | Already in use |
| RTK Query | (project default) | API mutations | Already used for cover letter API |
| `@mui/icons-material` | (project default) | Regenerate, Check, Close icons | Already imported in cover letter components |

**No new packages needed.** All work is within existing MUI + React patterns.

---

## Architecture Patterns

### Data Flow: Per-Block Review

```
handleAutoPilot()
  └── generateDraft() → { content, confidence: 'overall' }
        ↓
  [Current: shows CoverLetterReviewBanner with Accept All]
  [Phase 133: store perBlockDraft + perBlockConfidence]

  PerBlockReviewItem (per block):
    ├── Shows generated content inline
    ├── Accept → applies to form
    ├── Reject → keeps original
    └── Regenerate → calls regenerateBlock(blockName) → new content
```

### Key Integration Points

1. **`generateDraft()` response:** Needs to include per-block confidence alongside overall
2. **`BlockHighlightWrapper`:** Already renders a confidence dot — needs to also show Accept/Reject/Regenerate when in review mode
3. **`CoverLetterStep` state:** Needs `perBlockDraft` (CoverLetterContent with generated content per block) and `perBlockConfidence` (record of block -> confidence)
4. **`regenerateBlock()` API:** New endpoint that takes block name and regenerates just that block

---

## Project Structure Changes

```
client/src/features/coverLetters/components/
  ├── BlockHighlightWrapper.tsx    # MODIFY: add Accept/Reject/Regenerate buttons in review mode
  └── PerBlockReviewPanel.tsx      # NEW: inline panel showing generated content per block

client/src/features/coverLetters/
  ├── coverLetterAi.ts             # MODIFY: add regenerateBlock() client function
  └── types/coverLetter.d.ts      # MODIFY: GenerateDraftResponse with perBlockConfidence

client/src/features/resumes/components/build-resume/steps/
  └── CoverLetterStep.tsx         # MODIFY: store per-block draft/confidence, render PerBlockReviewPanel

server/src/cover-letter-ai/
  ├── cover-letter-ai.controller.ts  # MODIFY: add regenerateBlock endpoint
  ├── cover-letter-ai.service.ts     # MODIFY: add regenerateBlock method with per-block confidence
  └── cover-letter-ai.prompt.ts      # MODIFY: buildDraftPrompt asks for per-block confidence
```

---

## Key Findings

### Finding 1: BlockHighlightWrapper Already Has Confidence Indicator Infrastructure

The `BlockHighlightWrapper` already accepts a `confidence` prop and renders a colored dot (green/amber/red for high/medium/low):

```tsx
// BlockHighlightWrapper.tsx (line 36-47)
{isModified && (
  <>
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        backgroundColor: CONFIDENCE_COLORS[confidence],
      }}
    />
  </>
)}
```

**Implication:** The per-block confidence dot is already wired via `overallConfidence` prop passed from `CoverLetterStep`. Phase 133 needs to pass per-block confidence instead of the single overall value.

### Finding 2: generateDraft() Only Returns Overall Confidence

The current `DraftResponse` on the server only has one confidence field:

```typescript
// server/src/cover-letter-ai/cover-letter-ai.service.ts (line 12-21)
export interface DraftResponse {
  content: { salutation: string; opening: string; body: string[]; closing: string; signature: string };
  confidence: 'high' | 'medium' | 'low';  // ← overall only
}
```

The `estimateConfidence()` method (line 220-230) evaluates the **entire** response for completeness:

```typescript
private estimateConfidence(parsed: unknown): 'high' | 'medium' | 'low' {
  if (!parsed || typeof parsed !== 'object') return 'low';
  const obj = parsed as Record<string, unknown>;
  const hasAllFields = obj.salutation && obj.opening && obj.body && obj.closing && obj.signature;
  const hasSubstantialBody = Array.isArray(obj.body) && obj.body.length >= 1;
  if (hasAllFields && hasSubstantialBody) return 'high';
  if (hasAllFields) return 'medium';
  return 'low';
}
```

**Implication:** The LLM needs to be prompted to self-assess per-block confidence. This requires: (1) modifying the prompt to ask for per-block confidence in the JSON response, (2) updating `DraftResponse` to include `blockConfidence: Record<string, 'high'|'medium'|'low'>`, (3) parsing per-block confidence from the LLM response.

### Finding 3: RegenerateBlock Requires New Server Endpoint

There is no current endpoint for regenerating a single block. The LLM call in `generateDraft` generates all blocks atomically. For single-block regeneration:

**Implication:** A new `regenerateBlock(blockName: string, ...)` endpoint is needed. It would:
1. Take the same context (job, template, bullets) plus `blockName` to regenerate
2. Return just `{ content: string, confidence: 'high'|'medium'|'low' }` for that block
3. Reuse the existing prompt infrastructure but target a single block

### Finding 4: CoverLetterStep State Already Has Draft Storage

The component already stores `generatedDraft` and `overallConfidence` in state:

```typescript
// CoverLetterStep.tsx (line 152-154)
const [generatedDraft, setGeneratedDraft] = useState<CoverLetterContent | null>(null);
const [overallConfidence, setOverallConfidence] = useState<'high' | 'medium' | 'low' | null>(null);
const [showReviewBanner, setShowReviewBanner] = useState(false);
```

**Implication:** Need to extend this state to store per-block confidence alongside the per-block draft content. The UI can then pass per-block confidence to each `BlockHighlightWrapper`.

### Finding 5: Client API Wrapper Has No regenerateBlock Function

The `coverLetterAi.ts` client only has `extractKeywords` and `generateDraft`. There is no `regenerateBlock` function:

```typescript
// client/src/features/coverLetters/coverLetterAi.ts (line 41-62)
export async function generateDraft(params: {...}): Promise<GenerateDraftResponse>
```

**Implication:** Need to add `regenerateBlock(params)` to the client that calls a new server endpoint.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Per-block confidence calculation | Custom heuristic scoring | LLM self-assessment in prompt | LLM is better positioned to assess its own output quality per block |
| Single block regeneration | Full generateDraft + patch logic | Dedicated regenerateBlock endpoint | Cleaner separation, avoids state synchronization issues |
| Inline diff display | Custom modal/drawer | Extend BlockHighlightWrapper | Keeps review context visible while editing |

---

## Common Pitfalls

### Pitfall 1: Per-Block Confidence Dot Shows Wrong Color

**What goes wrong:** If `overallConfidence` is passed to all blocks instead of per-block confidence, every block shows the same dot color even when one block is low confidence.

**Why it happens:** Phase 131 wired `overallConfidence` as a single value to all blocks. The per-block confidence data structure doesn't exist yet.

**How to avoid:** Create `perBlockConfidence: Record<BlockName, 'high'|'medium'|'low'>` in state and pass `perBlockConfidence[blockName]` to each `BlockHighlightWrapper`.

**Warning signs:** All dots are the same color when one block clearly has generic/fallback content.

### Pitfall 2: Regenerate Creates Inconsistent Content

**What goes wrong:** Regenerating one block produces content that doesn't flow with adjacent blocks (e.g., regenerated closing doesn't match the tone of the body).

**Why it happens:** Single-block regeneration lacks context of what other blocks contain.

**How to avoid:** Pass current block content for adjacent blocks to the LLM so it can maintain tone consistency. At minimum, pass the full template blocks and other generated blocks' content as context.

**Warning signs:** User reports regenerated block "sounds different" from the rest of the letter.

### Pitfall 3: Accepting One Block Applies to Form Before Review

**What goes wrong:** Calling `setValue` on accept immediately updates the form, which triggers the `useEffect` that calls `onDraftChange`, potentially marking `hasUserEdited: true` before all blocks are reviewed.

**Why it happens:** The `useEffect` at line 192-223 in `CoverLetterStep` syncs form state to parent on any change.

**How to avoid:** Track which blocks have been accepted/rejected separately. Only propagate to parent via `onDraftChange` when all blocks are resolved or when Accept All is clicked. Alternatively, use a "staged" content state that isn't synced until review is complete.

### Pitfall 4: Overwriting User Edits During Per-Block Review

**What goes wrong:** If user manually edits block A while block B is being reviewed, then accepts block B's generated content, block A's manual edits get overwritten.

**Why it happens:** Accepting a block calls `setValue` with merged content, but the form watch may not have the latest manual edits if they're in a different field.

**How to avoid:** Use `getValues()` at accept time to get the full current form state, merge the single accepted block, then call `setValue` with the complete merged content.

---

## Code Examples

### Per-Block Confidence Extension (Server)

**In `cover-letter-ai.prompt.ts`, modify `buildDraftPrompt` to request per-block confidence:**

```typescript
// Modified prompt asks LLM to self-assess per block
content: `...Respond with a JSON object containing:
{
  "salutation": "...",
  "salutationConfidence": "high|medium|low",
  "opening": "...",
  "openingConfidence": "high|medium|low",
  "body": ["paragraph 1", "paragraph 2"],
  "bodyConfidence": "high|medium|low",
  "closing": "...",
  "closingConfidence": "high|medium|low",
  "signature": "...",
  "signatureConfidence": "high|medium|low"
}`
```

**In `cover-letter-ai.service.ts`, update `DraftResponse` and parsing:**

```typescript
export interface DraftResponse {
  content: CoverLetterContent;
  confidence: 'high' | 'medium' | 'low';  // overall
  blockConfidence: {
    salutation: 'high' | 'medium' | 'low';
    opening: 'high' | 'medium' | 'low';
    body: 'high' | 'medium' | 'low';
    closing: 'high' | 'medium' | 'low';
    signature: 'high' | 'medium' | 'low';
  };
}
```

### Per-Block Review UI (BlockHighlightWrapper Extension)

```tsx
// When isModified=true, show inline review controls
{isModified && (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
    <Chip
      size="small"
      label={`Confidence: ${CONFIDENCE_LABELS[confidence]}`}
      color={CONFIDENCE_COLORS[confidence]}
    />
    <Button size="small" variant="contained" onClick={onAccept}>Accept</Button>
    <Button size="small" variant="outlined" onClick={onReject}>Reject</Button>
    <IconButton size="small" onClick={onRegenerate} title="Regenerate this block">
      <RefreshIcon />
    </IconButton>
  </Box>
)}
```

### RegenerateBlock API (Server Controller)

```typescript
// POST /coverLetters/ai/regenerate-block
@Post('regenerate-block')
async regenerateBlock(
  @Body() dto: RegenerateBlockDto,
): Promise<{ content: string; confidence: 'high' | 'medium' | 'low' }> {
  // Uses same context as generateDraft but targets single block
  // Returns just the block content + confidence
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Overall confidence only | Per-block confidence | Phase 133 | Users can see which specific blocks need review |
| Accept All / Edit / Discard | Per-block Accept / Reject / Regenerate | Phase 133 | Fine-grained control over AI content |
| Blanket draft apply | Staged per-block review | Phase 133 | Users can mix AI and manual content |

**Deprecated/outdated:**
- `overallConfidence` as single value (replaced by per-block confidence in UI, still used in banner for backward compatibility)

---

## Open Questions

### Question 1: How should the LLM self-assess per-block confidence?

**What we know:** The LLM generates the content. We can ask it to also rate its confidence in each block.

**What's unclear:** What criteria should the LLM use? (e.g., "high" if content is specific and personalized, "low" if generic/fallback language)

**Recommendation:** Use heuristics: "high" = contains job-specific keywords or resume bullet references, "medium" = well-written but generic, "low" = template placeholder language or obviously generic. This can be implemented as a post-generation check in `parseDraftResponse` rather than relying on LLM self-assessment.

### Question 2: Should regenerating a block pass the other generated blocks as context?

**What we know:** When regenerating one block, the LLM may lose tone consistency with other blocks.

**What's unclear:** Should we pass the already-accepted (or generated) blocks to maintain consistency?

**Recommendation:** Yes — pass all current form content (including other generated blocks) as context to `regenerateBlock`, so the LLM can maintain tone and flow consistency.

### Question 3: How to handle body array confidence?

**What we know:** `body` is an array of paragraphs, not a single string. How do we assign one confidence to multiple paragraphs?

**What's unclear:** Should each body paragraph have its own confidence, or one confidence for the entire body array?

**Recommendation:** One confidence for the entire body array for Phase 133. Individual paragraph confidence adds complexity without clear UX benefit at this stage.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest (client), Jest (server) |
| Config file | `vitest.config.ts` (client), `jest.config.js` (server) |
| Quick run command | `cd client && npm test -- --run src/features/coverLetters/__tests__/coverLetterAi.test.ts` |
| Full suite command | `cd client && npm test -- --run && cd ../server && npm test -- --run` |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Validation |
|--------|----------|-----------|------------|
| APLT-05 | Per-block review UI shows generated content | unit | `CoverLetterContentFields` renders `PerBlockReviewPanel` when `showReviewBanner=true` |
| APLT-05 | Generated content visible before commit | unit | `BlockHighlightWrapper` shows generated content when `isModified=true` |
| APLT-06 | Per-block confidence dot colored by block confidence | unit | Each `BlockHighlightWrapper` receives correct `confidence` prop for its block |
| APLT-07 | Individual block regeneration works | integration | `handleRegenerateBlock` calls `regenerateBlock()` API with correct block name |

### Sampling Rate

- **Per task commit:** `npm test -- --run src/features/coverLetters/__tests__/coverLetterAi.test.ts`
- **Per wave merge:** Full client test suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `client/src/features/coverLetters/__tests__/coverLetterAi.test.ts` — add tests for `regenerateBlock`
- [ ] `client/src/features/coverLetters/components/__tests__/BlockHighlightWrapper.test.tsx` — add tests for review mode
- [ ] `server/src/cover-letter-ai/__tests__/cover-letter-ai.service.spec.ts` — add tests for per-block confidence parsing
- [ ] Framework install: none — existing test infrastructure covers all needs

---

## Sources

### Primary (HIGH confidence)

- `client/src/features/coverLetters/components/BlockHighlightWrapper.tsx` — existing confidence dot infrastructure
- `client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx` — banner pattern to extend
- `client/src/features/coverLetters/components/CoverLetterContentFields.tsx` — field rendering with BlockHighlightWrapper
- `client/src/features/coverLetters/coverLetterAi.ts` — client API wrapper, needs `regenerateBlock`
- `server/src/cover-letter-ai/cover-letter-ai.service.ts` — generateDraft with overall confidence only
- `server/src/cover-letter-ai/cover-letter-ai.prompt.ts` — prompt that needs per-block confidence request
- `server/src/cover-letter-ai/dto/generate-draft.dto.ts` — DTO that may need extension for regenerateBlock
- `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` — handleAutoPilot and draft state

### Secondary (MEDIUM confidence)

- `132-RESEARCH.md` — Phase 132 findings on generateDraft infrastructure
- `.planning/REQUIREMENTS.md` — APLT-05, APLT-06, APLT-07 requirements

### Tertiary (LOW confidence)

- None

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — existing MUI + React patterns, no new dependencies
- Architecture: HIGH — clear extension points: new `regenerateBlock` endpoint, per-block confidence parsing, review UI extension
- Pitfalls: MEDIUM — per-block state management edge cases need careful implementation

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (30 days — this phase has stable API contracts and clear component extension patterns)
