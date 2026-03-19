<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **AI-first result presentation**: When AI is enabled, extraction should be AI-first rather than asking the user to compare AI and deterministic results. The user should not see both result sets side by side.
- **Review form as final stop**: The review form should continue to be the place where the user edits the final extracted values before saving.
- **Confidence badges remain**: Confidence badges should remain visible in the review UI for AI-assisted results.
- **Quiet fallback**: Any AI failure should immediately fall back to deterministic extraction. Fallback should be quiet rather than blocking or prominently interrupting the flow. The system should not retry AI automatically before falling back.
- **No partial AI output**: Partial AI output should be discarded rather than merged with deterministic results.
- **AI extraction scope**: AI only improves structured field extraction for title, company, location, and remote status. Keywords remain fully deterministic from the existing Phase 102 extraction path.
- **AI leaves blanks when unsure**: If AI is unsure about a field, it should leave that field blank rather than guessing.
- **Per-field confidence**: AI responses should include per-field confidence values so the existing badge pattern still applies.
- **Single Extract action**: Keep a single primary `Extract` action in the modal when AI is enabled. Do not add a separate AI button, toggle, or mode selector in the input step.

### Claude's Discretion
- Exact helper text or subtle AI labeling in the modal
- Exact fallback copy, if any is shown at all
- Exact request/response contract details needed to support per-field AI confidence
- Whether the AI path uses a dedicated endpoint or extends the current extraction endpoint

### Deferred Ideas (OUT OF SCOPE)
None - discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| JIMP-07 | When AI features are enabled (AI_ENABLED=true), AI-assisted extraction is available as an option | AI-first extraction with quiet fallback to deterministic path |
</phase_requirements>

# Phase 103: AI-Assisted Extraction - Research

**Researched:** 2026-03-18
**Domain:** AI-assisted job field extraction using Ollama LLM
**Confidence:** HIGH

## Summary

Phase 103 implements optional AI-assisted extraction behind the existing `AI_ENABLED` feature flag. The implementation extends the current job import flow to use AI for structured field extraction (title, company, location, remote status) when AI is enabled, while preserving the deterministic regex-based extraction as a quiet fallback on any AI failure. Keywords remain fully deterministic from Phase 102.

The existing infrastructure provides strong foundation: `OllamaResumeWriterService` handles LLM communication with timeout and error handling, `useAiEnabled()` hook gates client behavior, and the `JobImportModal` already displays confidence badges. The key decisions involve extending the extraction endpoint vs creating a new AI-specific route, and designing the request/response contract to support per-field confidence.

**Primary recommendation:** Extend the existing `/parser/extract-job` endpoint to accept an optional flag indicating AI preference, with server-side logic to route to AI extraction or fall back to deterministic based on the flag and AI_ENABLED setting.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Ollama (llama3) | Configurable via env | Local LLM for extraction | Already in use for resume bullets |
| Zod | Latest | Request/response validation | Used project-wide for schema validation |
| NestJS | Latest | Server framework | Existing backend framework |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @resume-hub/shared | Latest | Shared Zod schemas | For extraction response types |
| DOMPurify | Latest (server) | Input sanitization | Already integrated in ParserService |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Extend /parser/extract-job | New /parser/extract-job-ai endpoint | Single endpoint simpler but mixes concerns; separate endpoint cleaner but adds route |
| Per-field confidence from AI | Overall confidence score | Per-field matches existing badge pattern exactly |
| Merge AI + deterministic | Full fallback | User preference explicitly says "discard rather than merge" |

## Architecture Patterns

### Recommended Project Structure
```
server/src/
├── parser/
│   ├── parser.service.ts      # Existing deterministic extraction
│   ├── parser.controller.ts   # Extend existing endpoint
│   ├── dto/
│   │   └── extract-job.dto.ts  # Add AI extraction DTO
│   └── ai-extraction.service.ts  # NEW: AI extraction logic
├── ai/
│   ├── ollama-resume-writer.service.ts  # Existing pattern
│   └── job-extraction.prompt.ts  # NEW: Prompt for job extraction

client/src/features/
├── jobs/
│   ├── services/
│   │   └── jobImport.ts      # Extend to support AI flag
│   └── components/
│       └── JobImportModal.tsx  # No UI changes needed
├── feature-flags/
│   └── useFeatureFlag.ts     # Existing hook (useAiEnabled)
```

### Pattern 1: AI-First Extraction with Quiet Fallback
**What:** When AI is enabled, attempt AI extraction first. On any AI failure (timeout, network, invalid response), silently fall back to deterministic extraction.
**When to use:** Every extraction request when `AI_ENABLED=true`
**Example:**
```typescript
// In parser.controller.ts or new service
async function extractJobWithAI(text: string, useAi: boolean): Promise<ExtractJobResponse> {
  // AI path if enabled
  if (useAi) {
    try {
      const aiResult = await aiExtractionService.extractFields(text);
      return aiResult;
    } catch (error) {
      // Quiet fallback - log but don't block
      logger.warn(`AI extraction failed, falling back to deterministic: ${error.message}`);
    }
  }

  // Deterministic fallback (or if AI disabled)
  return parserService.extractJobFields(text);
}
```

### Pattern 2: Per-Field Confidence from AI
**What:** AI returns structured response with confidence level for each field, matching existing `ExtractedField` schema.
**When to use:** AI extraction responses
**Example (from existing code):**
```typescript
// Source: server/src/parser/dto/extract-job.dto.ts
export const ExtractedFieldSchema = z.object({
  value: z.string(),
  confidence: ConfidenceLevelSchema, // 'HIGH' | 'MEDIUM' | 'LOW'
});
```

### Anti-Patterns to Avoid
- **Comparing AI vs deterministic:** User explicitly said not to show both side by side
- **Retry before fallback:** User specified "no retry" - fail fast to deterministic
- **Merging partial AI output:** User specified to discard rather than merge
- **AI button/toggle in UI:** User specified single Extract action, no separate AI control
- **Guessing when unsure:** AI should leave blank, not fabricate values

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| LLM communication | Custom fetch with Ollama | Extend `OllamaResumeWriterService` | Already handles timeout, error normalization, JSON parsing |
| AI enablement gate | Custom config reading | Use `AiEnabledGuard` pattern or server config | Already handles fail-closed semantics |
| Input sanitization | New sanitization | Reuse `DOMPurify` from ParserService | Already integrated and tested |
| Confidence badges | New UI component | Reuse existing `ConfidenceBadge` component | Already matches design system |

**Key insight:** The existing `OllamaResumeWriterService` provides a battle-tested pattern for calling Ollama with timeout handling, error normalization, and JSON response parsing. The job extraction should follow the same pattern.

## Common Pitfalls

### Pitfall 1: AI Timeout Blocking User Flow
**What goes wrong:** Long-running AI request causes modal to hang, user cannot proceed
**Why it happens:** Default Ollama timeout (30s) may be too long for user-facing modal
**How to avoid:** Use shorter timeout for extraction (10-15s), fallback to deterministic immediately on timeout
**Warning signs:** Users report modal "stuck" on extraction step

### Pitfall 2: AI Confidence Overstated
**What goes wrong:** AI returns high confidence for fabricated or incorrect values
**Why it happens:** LLMs tend to be overconfident
**How to avoid:** Default AI responses to medium confidence unless clearly identified, apply lower confidence multiplier
**Warning signs:** Users report AI-extracted fields are often wrong

### Pitfall 3: Silent Failure Without Visibility
**What goes wrong:** AI fails but user doesn't know - sees deterministic results without realizing fallback occurred
**Why it happens:** "Quiet fallback" interpreted as no logging/indication
**How to avoid:** Log fallback events server-side; consider subtle indication in modal (e.g., "Extracted" vs "AI-assisted extraction" in button or state)
**Warning signs:** Can't debug why some extractions work better than others

### Pitfall 4: Keywords Not Extracted
**What goes wrong:** AI extraction returns no keywords, losing Phase 102 functionality
**Why it happens:** AI extraction only handles structured fields; keywords should come from deterministic path
**How to avoid:** Always run deterministic keyword extraction separately, merge into AI response
**Warning signs:** Saved jobs have no keywords for tailoring

## Code Examples

### Server: Extend Parser Service with AI Extraction
```typescript
// server/src/parser/parser.service.ts (extension)
@Injectable()
export class ParserService {
  // ... existing methods

  /**
   * Extract with AI assistance - falls back to deterministic on failure
   */
  async extractJobFieldsWithAI(rawText: string, useAi: boolean): Promise<ExtractJobResponse> {
    const sanitizedText = DOMPurify.sanitize(rawText, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });

    // Get structured fields (AI or deterministic)
    let title: ExtractedField;
    let company: ExtractedField;
    let location: ExtractedField;
    let remoteStatus: ExtractedField;

    if (useAi) {
      try {
        const aiFields = await this.aiExtractionService.extractFields(sanitizedText);
        title = aiFields.title;
        company = aiFields.company;
        location = aiFields.location;
        remoteStatus = aiFields.remoteStatus;
      } catch (error) {
        this.logger.warn(`AI extraction failed, falling back: ${error.message}`);
        // Fall back to deterministic
        title = this.extractTitle(sanitizedText);
        company = this.extractCompany(sanitizedText);
        location = this.extractLocation(sanitizedText);
        remoteStatus = this.extractRemoteStatus(sanitizedText);
      }
    } else {
      // Deterministic only
      title = this.extractTitle(sanitizedText);
      company = this.extractCompany(sanitizedText);
      location = this.extractLocation(sanitizedText);
      remoteStatus = this.extractRemoteStatus(sanitizedText);
    }

    // Keywords always from deterministic (per user requirement)
    const keywords = this.extractKeywords(sanitizedText).map(k => ({
      keyword: k.text,
      canonicalId: k.canonicalId,
      score: 1,
    }));

    return { title, company, location, remoteStatus, keywords };
  }
}
```

### Server: New AI Extraction Prompt
```typescript
// server/src/ai/job-extraction.prompt.ts
export function buildJobExtractionPrompt(text: string): OllamaPromptPayload {
  const systemPrompt = `You are a job description analyzer. Extract structured fields from job descriptions.
Respond ONLY with valid JSON. If unsure about a field, leave it empty string - do NOT guess.

## OUTPUT SCHEMA
{
  "title": { "value": "extracted title or empty string", "confidence": "high|medium|low" },
  "company": { "value": "extracted company or empty string", "confidence": "high|medium|low" },
  "location": { "value": "extracted location or empty string", "confidence": "high|medium|low" },
  "remoteStatus": { "value": "REMOTE|HYBRID|ONSITE or empty string", "confidence": "high|medium|low" }
}`;

  return {
    model: 'llama3', // or configured model
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Extract fields from this job description:\n\n${text.substring(0, 10000)}` }
    ],
    stream: false,
    format: 'json',
  };
}
```

### Client: Use AI Flag in Extraction Call
```typescript
// client/src/features/jobs/services/jobImport.ts
export async function extractJobFields(text: string, useAi?: boolean): Promise<ExtractJobResponse> {
  const url = useAi !== undefined
    ? `${API_BASE}/parser/extract-job?ai=${useAi}`
    : `${API_BASE}/parser/extract-job`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  // ... error handling
}
```

### Client: Modal Uses AI Flag
```typescript
// client/src/features/jobs/components/JobImportModal.tsx
import { useAiEnabled } from '@/features/feature-flags/useFeatureFlag';

export function JobImportModal({ open, onClose, onSave }: JobImportModalProps) {
  const aiEnabled = useAiEnabled();

  const handleExtract = async () => {
    // ... validation
    try {
      const result = await extractJobFields(rawText, aiEnabled);
      // ... rest of flow
    } catch {
      // Error already handles fallback internally on server
      setError('Failed to extract fields. Please try again.');
    }
  };
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Deterministic regex only | AI-assisted extraction as option | Phase 103 | Better field extraction when AI enabled |
| AI disabled throws error | AI disabled returns deterministic | Phase 103 | Graceful degradation |

**Deprecated/outdated:**
- None relevant to this phase

## Open Questions

1. **Endpoint design: extend or create new?**
   - What we know: Existing `/parser/extract-job` is public, no auth required
   - What's unclear: Whether to add optional query param for AI preference or create `/parser/extract-job-ai`
   - Recommendation: Extend existing with optional `?ai=true` query param for cleaner API surface

2. **Timeout duration for AI extraction?**
   - What we know: OllamaResumeWriterService defaults to 30s timeout
   - What's unclear: Appropriate timeout for user-facing modal (should be faster)
   - Recommendation: Use 10-15s timeout, fall back to deterministic on timeout

3. **How to indicate AI vs deterministic in UI?**
   - What we know: User wants subtle copy, no toggle
   - What's unclear: Exact wording, whether to show any indication at all
   - Recommendation: Use button text "Extract" (same for both), add subtle "(AI-assisted)" in helper text when enabled

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (server) + Vitest (client) |
| Config file | jest.config.js / vitest.config.ts |
| Quick run command | `npm run test -- --testPathPattern="parser"` |
| Full suite command | `npm run test` |

### Phase Requirements Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| JIMP-07 | AI-assisted extraction available when AI_ENABLED=true | Integration | `npm run test -- --testPathPattern="parser.controller"` | Yes (parser.controller.spec.ts) |
| JIMP-07 | Quiet fallback on AI failure | Unit | `npm run test -- --testPathPattern="parser.service"` | Yes (parser.service.ts) |
| JIMP-07 | Keywords from deterministic even with AI | Unit | `npm run test -- --testPathPattern="parser.service"` | Yes |

### Sampling Rate
- **Per task commit:** `npm run test -- --testPathPattern="parser" --testPathIgnorePatterns="e2e"`
- **Per wave merge:** `npm run test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `server/src/parser/__tests__/parser.ai-extraction.spec.ts` — covers AI extraction with fallback
- [ ] `server/src/ai/__tests__/job-extraction.service.spec.ts` — covers AI extraction prompt parsing
- [ ] None — existing test infrastructure covers deterministic path

## Sources

### Primary (HIGH confidence)
- `server/src/ai/ollama-resume-writer.service.ts` - AI service pattern with timeout handling
- `server/src/parser/parser.service.ts` - Deterministic extraction implementation
- `server/src/parser/dto/extract-job.dto.ts` - Response schema with confidence levels
- `client/src/features/feature-flags/useFeatureFlag.ts` - Client AI enablement hook

### Secondary (MEDIUM confidence)
- `client/src/features/jobs/components/JobImportModal.tsx` - Modal flow with confidence badges
- `server/src/ai/resume-ai.prompt.ts` - Existing prompt patterns for Ollama

### Tertiary (LOW confidence)
- None required

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries/patterns already in codebase
- Architecture: HIGH - Clear extension points identified
- Pitfalls: MEDIUM - Timeout and confidence calibration need real-world validation

**Research date:** 2026-03-18
**Valid until:** 2026-04-18 (30 days for stable domain)
