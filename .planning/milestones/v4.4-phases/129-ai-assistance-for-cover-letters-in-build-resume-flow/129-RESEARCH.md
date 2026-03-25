# Phase 129: ai assistance for cover letters in build resume flow - Research

**Researched:** 2026-03-22
**Domain:** AI-assisted cover letter authoring within Build Resume flow
**Confidence:** HIGH

## Summary

Phase 129 adds two user-initiated AI features to the Build Resume cover-letter step:
1. "Help me start" -- keyword extraction from job description
2. "Write a draft" -- block content generation from template + job context

The implementation follows established NestJS controller patterns with JwtAuthGuard + AiEnabledGuard, existing RTK Query API conventions, and the MUI dialog UX pattern from AiRewriteDialog. The cover-letter block structure (salutation, opening, body[], closing, signature) is well-defined and the feature flag infrastructure (AiFlagWrapper/useAiEnabled) is already in place.

**Primary recommendation:** Follow the existing ResumeAiController + OllamaResumeWriterService pattern, but create a separate CoverLetterAiController to keep concerns separated. The new dialog should follow the simpler "direct fill" UX (D-11, D-12) rather than the compare/edit/accept/revert pattern from AiRewriteDialog.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Both "Help me start" AND "Write a draft" features implemented
- **D-02:** User-initiated only -- AI never auto-generates without user click
- **D-03:** Feature flag: if AI is off, AI buttons hidden, cover-letter step works in manual-only mode (Phase 128 behavior)
- **D-04:** AI Assist Dialog -- "Need help?" button in cover-letter step header opens a dialog
- **D-05:** Reuses existing AiRewriteDialog pattern (compare, edit, accept, revert)
- **D-06:** Dialog has two sections: "Help me start" (keywords) and "Write a draft" (block generation)
- **D-07:** Two separate endpoints: `POST /coverLetters/ai/keywords` and `POST /coverLetters/ai/draft`
- **D-08:** `/coverLetters/ai/draft` inputs: template block structure, job description, job title, company, optional resume bullets
- **D-09:** `/coverLetters/ai/keywords` inputs: job description text
- **D-10:** `/coverLetters/ai/draft` outputs: filled block structure (salutation, opening, body[], closing)
- **D-11:** Direct fill -- blocks populated directly with generated content, user edits inline
- **D-12:** No comparison view -- faster flow, less UI complexity
- **D-13:** User edits blocks in the existing TemplateContentEditor after dialog closes
- **D-14:** "Help me start" and "Write a draft" are independent -- both available from the start
- **D-15:** "Write a draft" works without running "Help me start" first
- **D-16:** Saving after draft generation creates a new cover-letter template (per Phase 128 pattern: new template, not mutation)
- **D-17:** When AI disabled: "Need help?" button hidden, manual-only mode works unchanged

### Claude's Discretion
- Keyword extraction display format (chips, bullet points, suggested phrases)
- Specific prompt engineering for draft generation
- Confidence indicators and error states in the dialog
- Inline editing UX within the block editor after dialog closes

### Deferred Ideas (OUT OF SCOPE)
- None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CL-08 | AI-generated cover letter drafts from job description | Backend endpoint `/coverLetters/ai/draft` and client dialog implement this. Keywords extraction via `/coverLetters/ai/keywords` supports "Help me start" feature. |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| NestJS | (existing) | Backend framework | Established pattern from ResumeAiController |
| Ollama | (existing) | Local AI inference | Same OllamaResumeWriterService pattern |
| Zod | (existing) | Request/response validation | Shared schemas in `shared/src/` |
| RTK Query | (existing) | Client API transport | Same pattern as `coverLetterTemplatesApi.ts` |
| MUI | (existing) | Dialog UI | Same Dialog pattern as AiRewriteDialog |
| AiFlagWrapper / useAiEnabled | (existing) | Feature flag gating | Already deployed in BuildResumeWorkflow |

### Supporting
| Library | Purpose | When to Use |
|---------|---------|-------------|
| class-validator | DTO validation | Backend request DTOs |
| @shared/ai-resume-assistant.schema | Zod schemas | Response type definitions |
| @shared/ai-resume-assistant.schema | BulletRewriteResponse union type | Response shape reference |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Separate CoverLetterAiController | Add to existing CoverLetterTemplatesController | D-07 requires two separate endpoints; separation keeps concerns clean |
| Compare/edit/accept/revert (AiRewriteDialog) | Direct fill (D-11) | User decision: direct fill is faster; comparison view adds complexity without value for draft generation |

**Installation:**
No new packages required -- all infrastructure exists.

## Architecture Patterns

### Recommended Project Structure
```
server/src/
├── cover-letter-templates/
│   └── cover-letter-templates.controller.ts  (existing)
├── ai/
│   ├── ai.module.ts                          (extend exports)
│   ├── cover-letter-ai.service.ts           (NEW - keywords + draft generation)
│   └── cover-letter-ai.prompt.ts            (NEW - prompt builders for both operations)
└── cover-letter-ai.controller.ts            (NEW - /coverLetters/ai/* endpoints)

client/src/
├── features/
│   └── coverLetters/
│       ├── AiCoverLetterAssistDialog.tsx    (NEW - combined dialog)
│       ├── coverLetterAi.ts                 (NEW - client transport)
│       └── coverLetterTemplatesApi.ts      (extend with new endpoints)
```

### Pattern 1: Backend AI Controller + Service
**What:** REST endpoint with JwtAuthGuard + AiEnabledGuard, delegating to Ollama
**When to use:** Both `/coverLetters/ai/keywords` and `/coverLetters/ai/draft`
**Example:**
```typescript
// server/src/cover-letter-ai.controller.ts
@Controller('coverLetters/ai')
@UseGuards(JwtAuthGuard, AiEnabledGuard)
export class CoverLetterAiController {
  constructor(private readonly coverLetterAiService: CoverLetterAiService) {}

  @Post('keywords')
  async extractKeywords(@Body() dto: ExtractKeywordsDto, @Request() req) {
    return this.coverLetterAiService.extractKeywords(req.user.id, dto);
  }

  @Post('draft')
  async generateDraft(@Body() dto: GenerateDraftDto, @Request() req) {
    return this.coverLetterAiService.generateDraft(req.user.id, dto);
  }
}
```

### Pattern 2: Client Transport (RTK Query)
**What:** fetch-based API call with auth header
**When to use:** Both AI endpoints
**Example:**
```typescript
// client/src/features/coverLetters/coverLetterAi.ts
export async function extractKeywords(jobDescription: string): Promise<string[]> {
  const response = await fetch(`${API_URL}/coverLetters/ai/keywords`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify({ jobDescription }),
  });
  return response.json();
}
```

### Pattern 3: AiFlagWrapper for Conditional UI
**What:** Wrap AI buttons in AiFlagWrapper; when flag is off, button is hidden
**When to use:** The "Need help?" button in CoverLetterStep header
**Example:**
```tsx
<AiFlagWrapper>
  <Button startIcon={<AutoFixHighIcon />} onClick={handleOpenAiDialog}>
    Need help?
  </Button>
</AiFlagWrapper>
```

### Pattern 4: Direct Fill UX (D-11)
**What:** Generated content populates blocks directly without comparison view
**When to use:** "Write a draft" flow
**Example flow:**
1. User clicks "Write a draft" in dialog
2. Loading spinner in dialog
3. On success: blocks populated, dialog closes
4. User edits blocks in TemplateContentEditor (existing component)
5. User saves as new template (existing behavior)

### Anti-Patterns to Avoid
- **No auto-generation:** D-02 is explicit -- never call AI without user action
- **No comparison view for draft:** D-12 explicitly chose direct fill over compare/edit/revert
- **No mutation on save:** D-16 saves as new template, never mutates source

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| AI endpoint auth | Custom auth middleware | JwtAuthGuard + AiEnabledGuard | Already implemented and consistent |
| JSON response parsing | Custom JSON extraction | OllamaResumeWriterService.parseResponse pattern | Handles timeout, invalid JSON, schema mismatch |
| Feature flag gating | Custom boolean checks | AiFlagWrapper / useAiEnabled | Consistent across codebase |
| API transport | Custom axios/fetch wrapper | RTK Query pattern | Consistent with existing APIs |

## Common Pitfalls

### Pitfall 1: Ollama Timeout on Long Inputs
**What goes wrong:** Keywords extraction or draft generation times out on long job descriptions
**Why it happens:** Default OLLAMA_TIMEOUT is 30000ms; job descriptions can be 5000+ words
**How to avoid:** Increase timeout for cover-letter endpoints specifically (e.g., 60000ms), or truncate job description to first 3000 characters before sending to AI
**Warning signs:** Network errors in console, "timeout" error type returned

### Pitfall 2: Empty/Invalid AI Response
**What goes wrong:** Ollama returns non-JSON or missing fields
**Why it happens:** Model hallucination or prompt injection
**How to avoid:** Validate response schema in service layer before returning; handle gracefully with error type
**Warning signs:** Schema validation errors in logs

### Pitfall 3: AI Button Visible When Feature Disabled
**What goes wrong:** "Need help?" button still shows even when AI is disabled
**Why it happens:** Missing AiFlagWrapper on the button
**How to avoid:** Always wrap AI-specific UI in AiFlagWrapper; tests should verify visibility toggles with flag

### Pitfall 4: Draft Not Persisted Correctly
**What goes wrong:** Generated draft fills blocks but saving creates wrong template
**Why it happens:** Content mapping between dialog output and form state
**How to avoid:** Use setValue with shouldDirty: true, matching CoverLetterStep pattern for template selection

## Code Examples

### Keywords Extraction Request/Response
```typescript
// Request DTO
class ExtractKeywordsDto {
  @IsString()
  @MaxLength(10000)
  jobDescription: string;
}

// Response
interface KeywordsResponse {
  keywords: string[];
  suggestions: string[];
}
```

### Draft Generation Request/Response
```typescript
// Request DTO
class GenerateDraftDto {
  templateBlocks: CoverLetterContentDto;   // existing structure
  jobDescription: string;
  jobTitle: string;
  company: string;
  resumeBullets?: string[];                 // optional context
}

// Response
interface DraftResponse {
  content: CoverLetterContentDto;
  confidence: 'high' | 'medium' | 'low';
  usedKeywords: string[];                  // which extracted keywords were used
}
```

### Dialog Integration Point
```tsx
// In CoverLetterStep.tsx - add after header Box
<Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
  <AiFlagWrapper>
    <Button
      startIcon={<AutoFixHighIcon />}
      onClick={() => setShowAiDialog(true)}
      size="small"
    >
      Need help?
    </Button>
  </AiFlagWrapper>
</Box>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No AI cover letter assistance | Keyword extraction + draft generation | Phase 129 | User guidance before writing |
| Compare/edit/accept/revert (bullet rewrite) | Direct fill (cover letter draft) | D-12 decision | Simpler UX for longer-form content |
| Manual-only prompts (Phase 128) | AI-assisted prompts | Phase 129 | Two modes: help me start vs. write for me |

**Deprecated/outdated:**
- CL-07 (keyword highlighting in preview): Deferred, not implemented in Phase 129

## Open Questions

1. **How to handle body paragraphs?**
   - What we know: `body: string[]` (array of strings), current templates have 1-3 body paragraphs
   - What's unclear: Should AI always generate 2-3 paragraphs, or match the template's existing body count?
   - Recommendation: Match the source template's body count, or default to 2 paragraphs

2. **Resume bullets as optional context?**
   - What we know: D-08 mentions optional resume bullets for draft generation
   - What's unclear: Which bullets? How to access them from the draft state?
   - Recommendation: Pass the jobId and let the service fetch relevant bullets, or pass bullets directly from draft state

3. **Prompt engineering for cover letter vs. bullets?**
   - What we know: Resume bullet rewrite prompt uses anti-fabrication rules and JSON schema
   - What's unclear: Do same rules apply to cover letter generation?
   - Recommendation: Apply same anti-fabrication rules but adjust schema for longer-form content

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (existing in client), Jest (existing in server) |
| Config file | `vitest.config.ts` (client), `jest.config.js` (server) |
| Quick run command | `cd client && npm test -- --run --reporter=dot src/features/coverLetters/...` |
| Full suite command | `cd client && npm test -- --run && cd ../server && npm test` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| CL-08 | "Help me start" extracts keywords | unit | `vitest src/features/coverLetters/AiCoverLetterAssistDialog.test.tsx -t "keywords"` | TODO |
| CL-08 | "Write a draft" fills blocks | unit | `vitest src/features/coverLetters/AiCoverLetterAssistDialog.test.tsx -t "draft"` | TODO |
| CL-08 | AI buttons hidden when flag off | unit | `vitest src/features/coverLetters/AiCoverLetterAssistDialog.test.tsx -t "flag"` | TODO |
| CL-08 | Backend keywords endpoint | unit | `jest src/cover-letter-ai.service.spec.ts` | TODO |
| CL-08 | Backend draft endpoint | unit | `jest src/cover-letter-ai.service.spec.ts` | TODO |

### Sampling Rate
- **Per task commit:** `npm test -- --run --reporter=dot src/features/coverLetters/`
- **Per wave merge:** Full client + server test suite
- **Phase gate:** All tests green before `/gsd:verify-work`

### Wave 0 Gaps
- `client/src/features/coverLetters/__tests__/AiCoverLetterAssistDialog.test.tsx` -- covers dialog, keywords extraction, draft generation, flag gating
- `server/src/cover-letter-ai.service.spec.ts` -- covers both endpoints
- `server/src/cover-letter-ai.controller.spec.ts` -- covers controller endpoints
- `client/src/features/coverLetters/coverLetterAi.ts` -- client transport layer (if needed as separate file, or extend existing api)

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` -- existing AI dialog UX pattern
- `client/src/services/resumeAi.ts` -- existing AI transport pattern
- `server/src/resumes/resume-ai.controller.ts` -- existing AI endpoint pattern
- `server/src/ai/ollama-resume-writer.service.ts` -- Ollama response parsing
- `client/src/features/feature-flags/useFeatureFlag.ts` -- feature flag hook
- `server/src/cover-letter-templates/dto/cover-letter-content.dto.ts` -- block structure

### Secondary (MEDIUM confidence)
- Phase 128 research (for cover letter step integration patterns)
- Phase 78 research (for original AI rewrite implementation)

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all libraries and patterns are existing
- Architecture: HIGH -- patterns are well-established from Phase 78/82/84
- Pitfalls: MEDIUM -- timeout handling edge case needs validation

**Research date:** 2026-03-22
**Valid until:** 2026-04-22 (30 days -- AI infrastructure is stable)
