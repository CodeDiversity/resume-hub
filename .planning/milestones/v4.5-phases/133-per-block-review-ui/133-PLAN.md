---
phase: "133"
slug: per-block-review-ui
plan: "01"
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/coverLetters/theme/tokens.ts
  - client/src/features/coverLetters/components/BlockHighlightWrapper.tsx
  - client/src/features/coverLetters/components/CoverLetterContentFields.tsx
  - client/src/features/coverLetters/coverLetterAi.ts
  - client/src/features/coverLetters/types/coverLetter.d.ts
  - client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx
  - server/src/cover-letter-ai/cover-letter-ai.service.ts
  - server/src/cover-letter-ai/cover-letter-ai.controller.ts
  - server/src/cover-letter-ai/cover-letter-ai.prompt.ts
  - server/src/cover-letter-ai/dto/generate-draft.dto.ts
autonomous: true
requirements:
  - APLT-05
  - APLT-06
  - APLT-07
must_haves:
  truths:
    - "User can see per-block confidence for each AI-generated block"
    - "User can Accept a single block to apply it to the form"
    - "User can Reject a single block to keep the original content"
    - "User can Regenerate a single block without regenerating the full letter"
    - "Per-block confidence indicator shows correct color (green/amber/red)"
  artifacts:
    - path: "client/src/features/coverLetters/theme/tokens.ts"
      provides: "Centralized CONFIDENCE_COLORS and CONFIDENCE_LABELS"
      min_lines: 15
    - path: "client/src/features/coverLetters/components/BlockHighlightWrapper.tsx"
      provides: "Accept/Reject/Regenerate controls in review mode, per-block confidence chip"
      exports: "BlockHighlightWrapper with reviewMode prop"
    - path: "client/src/features/coverLetters/coverLetterAi.ts"
      provides: "regenerateBlock client function"
      exports: "RegenerateBlockResponse interface, regenerateBlock function"
    - path: "server/src/cover-letter-ai/cover-letter-ai.service.ts"
      provides: "Per-block confidence parsing and regenerateBlock method"
      exports: "DraftResponse with blockConfidence, regenerateBlock method"
    - path: "server/src/cover-letter-ai/cover-letter-ai.controller.ts"
      provides: "POST /coverLetters/ai/regenerate-block endpoint"
  key_links:
    - from: "CoverLetterStep.tsx"
      to: "BlockHighlightWrapper.tsx"
      via: "perBlockConfidence prop passed to each wrapper instance"
      pattern: "confidence={perBlockConfidence[blockName]}"
    - from: "BlockHighlightWrapper.tsx"
      to: "tokens.ts"
      via: "import from centralized tokens"
      pattern: "import.*tokens.*CONFIDENCE"
    - from: "CoverLetterStep.tsx"
      to: "coverLetterAi.ts"
      via: "regenerateBlock() call in handleRegenerateBlock"
      pattern: "regenerateBlock.*blockName"
    - from: "server/cover-letter-ai.controller.ts"
      to: "server/cover-letter-ai.service.ts"
      via: "regenerateBlock service method"
      pattern: "this.coverLetterAiService.regenerateBlock"
---

<objective>
Implement per-block review UI: per-block confidence indicators, Accept/Reject/Regenerate controls per block, and individual block regeneration API.

This is Wave 1 of 1 for Phase 133. Wave 1 includes: centralized confidence tokens, per-block confidence types, regenerateBlock API (server + client), and BlockHighlightWrapper review mode controls.
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
</execution_context>

<context>
@client/src/features/coverLetters/components/BlockHighlightWrapper.tsx
@client/src/features/coverLetters/components/CoverLetterContentFields.tsx
@client/src/features/coverLetters/coverLetterAi.ts
@client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx
@server/src/cover-letter-ai/cover-letter-ai.service.ts
@server/src/cover-letter-ai/cover-letter-ai.controller.ts
@server/src/cover-letter-ai/cover-letter-ai.prompt.ts
@server/src/cover-letter-ai/dto/generate-draft.dto.ts
@.planning/phases/133-per-block-review-ui/133-UI-SPEC.md
@.planning/phases/133-per-block-review-ui/133-RESEARCH.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Centralize confidence tokens</name>
  <files>client/src/features/coverLetters/theme/tokens.ts</files>
  <read_first>
    - client/src/features/coverLetters/components/BlockHighlightWrapper.tsx (existing CONFIDENCE_COLORS to extract)
    - client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx (may have CONFIDENCE_COLORS to consolidate)
  </read_first>
  <action>
Create new file `client/src/features/coverLetters/theme/tokens.ts` with centralized confidence tokens:

```typescript
/**
 * Centralized confidence tokens for cover letter AI features.
 * Used by BlockHighlightWrapper and CoverLetterReviewBanner.
 * Note: Per-block review controls are handled within BlockHighlightWrapper itself,
 * not as a separate PerBlockReviewItem component.
 */

export const CONFIDENCE_COLORS = {
  high: '#2e7d32',    // green-800
  medium: '#ed6c02',  // warning orange
  low: '#d32f2f',     // error red
} as const;

export const CONFIDENCE_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
} as const;

export type ConfidenceLevel = keyof typeof CONFIDENCE_COLORS;
```

After creating the file, update `BlockHighlightWrapper.tsx` to:
1. Remove the local `CONFIDENCE_COLORS` definition (lines 11-15)
2. Add import: `import { CONFIDENCE_COLORS } from '../theme/tokens';`

Also update `CoverLetterReviewBanner.tsx` (if it has local CONFIDENCE_COLORS) to import from the tokens file instead.
  </action>
  <acceptance_criteria>
    - File `client/src/features/coverLetters/theme/tokens.ts` exists with `CONFIDENCE_COLORS` and `CONFIDENCE_LABELS` exports
    - `BlockHighlightWrapper.tsx` imports `CONFIDENCE_COLORS` from tokens file (grep: "import.*CONFIDENCE_COLORS.*tokens")
    - `BlockHighlightWrapper.tsx` no longer has local `CONFIDENCE_COLORS` definition
    - `CoverLetterReviewBanner.tsx` imports `CONFIDENCE_COLORS` from tokens file (if it previously had local definition)
  </acceptance_criteria>
  <verify>
    <automated>grep -n "CONFIDENCE_COLORS" client/src/features/coverLetters/components/BlockHighlightWrapper.tsx | head -5 && grep -n "tokens" client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx | head -3</automated>
  </verify>
  <done>Confidence tokens centralized in tokens.ts, BlockHighlightWrapper imports from tokens file</done>
</task>

<task type="auto">
  <name>Task 2: Update server types and prompt for per-block confidence</name>
  <files>
    - server/src/cover-letter-ai/cover-letter-ai.service.ts
    - server/src/cover-letter-ai/cover-letter-ai.prompt.ts
  </files>
  <read_first>
    - server/src/cover-letter-ai/cover-letter-ai.service.ts (DraftResponse interface, parseDraftResponse, estimateConfidence)
    - server/src/cover-letter-ai/cover-letter-ai.prompt.ts (buildDraftPrompt function)
  </read_first>
  <action>
**In `cover-letter-ai.prompt.ts`, modify `buildDraftPrompt` to ask LLM for per-block confidence:**

Update the JSON response format in the prompt to include per-block confidence fields. The prompt at lines 61-68 currently asks for:
```json
{
  "salutation": "...",
  "opening": "...",
  "body": ["paragraph 1", ...],
  "closing": "...",
  "signature": "..."
}
```

Change the prompt response format to:
```json
{
  "salutation": "...",
  "salutationConfidence": "high|medium|low",
  "opening": "...",
  "openingConfidence": "high|medium|low",
  "body": ["paragraph 1", ...],
  "bodyConfidence": "high|medium|low",
  "closing": "...",
  "closingConfidence": "high|medium|low",
  "signature": "...",
  "signatureConfidence": "high|medium|low"
}
```

Add instruction: "Rate each block's confidence as high (specific and personalized), medium (well-written but generic), or low (template language or obvious filler)."

**In `cover-letter-ai.service.ts`, update `DraftResponse` interface:**

Change from:
```typescript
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

To:
```typescript
export type BlockName = 'salutation' | 'opening' | 'body' | 'closing' | 'signature';

export interface DraftResponse {
  content: {
    salutation: string;
    opening: string;
    body: string[];
    closing: string;
    signature: string;
  };
  confidence: 'high' | 'medium' | 'low';
  blockConfidence: Record<BlockName, 'high' | 'medium' | 'low'>;
}
```

**In `cover-letter-ai.service.ts`, update `parseDraftResponse` method:**

Modify the parsing logic to extract per-block confidence from the parsed JSON response. Add a helper method `estimateBlockConfidence(blockContent: unknown): 'high' | 'medium' | 'low'` that uses the LLM-provided confidence if available, otherwise falls back to heuristics (checking for job-specific keywords, personalization markers, etc.).

The per-block confidence extraction should use the `*Confidence` fields from the LLM response. If those fields are missing or invalid, estimate per-block confidence using:
- 'high': contains job-specific keywords from the context or resume bullet references
- 'medium': well-written but generic professional language
- 'low': template placeholders like '[Your Name]' or obviously generic phrases like 'I am excited to apply'

Update the return statement in `parseDraftResponse` to include `blockConfidence`.

**Also update `estimateConfidence` method to compute overall confidence from per-block confidences** (e.g., average or weighted average, or use the lowest block confidence as overall).
  </action>
  <acceptance_criteria>
    - `DraftResponse` interface includes `blockConfidence: Record<BlockName, 'high' | 'medium' | 'low'>`
    - `buildDraftPrompt` asks LLM for per-block confidence in response format
    - `parseDraftResponse` extracts and returns per-block confidence
  </acceptance_criteria>
  <verify>
    <automated>grep -n "blockConfidence" server/src/cover-letter-ai/cover-letter-ai.service.ts | head -5</automated>
  </verify>
  <done>Server returns per-block confidence alongside content</done>
</task>

<task type="auto">
  <name>Task 3: Add regenerateBlock server endpoint</name>
  <files>
    - server/src/cover-letter-ai/cover-letter-ai.service.ts
    - server/src/cover-letter-ai/cover-letter-ai.controller.ts
    - server/src/cover-letter-ai/dto/generate-draft.dto.ts
  </files>
  <read_first>
    - server/src/cover-letter-ai/cover-letter-ai.controller.ts
    - server/src/cover-letter-ai/cover-letter-ai.service.ts
    - server/src/cover-letter-ai/dto/generate-draft.dto.ts
  </read_first>
  <action>
**In `server/src/cover-letter-ai/dto/generate-draft.dto.ts`:**

Add a new DTO for regenerate block:
```typescript
export class RegenerateBlockDto {
  @IsString()
  @IsIn(['salutation', 'opening', 'closing', 'signature'])
  blockName: 'salutation' | 'opening' | 'closing' | 'signature';

  @IsString()
  @MaxLength(5000)
  jobTitle: string;

  @IsString()
  @MaxLength(5000)
  company: string;

  @IsString()
  @MaxLength(10000)
  jobDescription: string;

  @IsDefined()
  templateBlocks: CoverLetterContentDto;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  resumeBullets?: string[];

  // Existing block content for context (to maintain tone consistency)
  @IsOptional()
  @IsString()
  otherBlocksContext?: string;
}
```

Note: Body is handled separately since it's an array of paragraphs.

**In `cover-letter-ai.service.ts`:**

Add `regenerateBlock` method to `CoverLetterAiService`:

```typescript
async regenerateBlock(
  userId: string,
  dto: RegenerateBlockDto,
): Promise<{ content: string; confidence: 'high' | 'medium' | 'low' }> {
  this.logger.log(`Regenerating block ${dto.blockName} for user ${userId}`);

  // Truncate job description
  const truncatedDescription = dto.jobDescription.substring(0, 3000);

  // Build prompt for single block - pass other blocks as context for tone consistency
  const prompt = buildSingleBlockPrompt({
    blockName: dto.blockName,
    templateBlock: dto.templateBlocks[dto.blockName],
    jobDescription: truncatedDescription,
    jobTitle: dto.jobTitle,
    company: dto.company,
    resumeBullets: dto.resumeBullets,
    otherBlocksContext: dto.otherBlocksContext,
  });

  try {
    const result = await this.ollamaWriterService.callOllamaWithTimeout(prompt, 60000);
    if (!result || typeof result !== 'object') {
      this.logger.error('Invalid response from Ollama');
      return { content: dto.templateBlocks[dto.blockName], confidence: 'low' };
    }

    const parsed = this.parseSingleBlockResponse(result, dto.templateBlocks[dto.blockName]);
    return parsed;
  } catch (error) {
    this.logger.error(`Block regeneration error: ${error}`);
    return { content: dto.templateBlocks[dto.blockName], confidence: 'low' };
  }
}
```

Add `buildSingleBlockPrompt` to `cover-letter-ai.prompt.ts`:

```typescript
interface SingleBlockPromptParams {
  blockName: string;
  templateBlock: string;
  jobDescription: string;
  jobTitle: string;
  company: string;
  resumeBullets?: string[];
  otherBlocksContext?: string;
}

export function buildSingleBlockPrompt(params: SingleBlockPromptParams): object {
  return {
    model: 'llama3',
    messages: [
      {
        role: 'user',
        content: `Rewrite the ${params.blockName} block of a cover letter.

Job Title: ${params.jobTitle}
Company: ${params.company}
Job Description: ${params.jobDescription}
${params.resumeBullets?.length ? `Relevant Resume Bullets:\n${params.resumeBullets.map((b) => `- ${b}`).join('\n')}` : ''}

Current ${params.blockName}: ${params.templateBlock}

${params.otherBlocksContext ? `Other blocks in the letter (for tone consistency):\n${params.otherBlocksContext}` : ''}

Respond with a JSON object:
{
  "content": "rewritten ${params.blockName}",
  "confidence": "high|medium|low"
}

Keep the tone consistent with any other blocks provided. Rate confidence as high (specific and personalized), medium (well-written but generic), or low (template language or obvious filler). Only return valid JSON.`,
      },
    ],
  };
}
```

Add `parseSingleBlockResponse` method to the service that extracts content and confidence from the LLM response.

**In `cover-letter-ai.controller.ts`:**

Add new endpoint:
```typescript
@Post('regenerate-block')
async regenerateBlock(@Body() dto: RegenerateBlockDto, @Request() req: RequestWithUser) {
  return this.coverLetterAiService.regenerateBlock(req.user.id, dto);
}
```

Also update the `GenerateDraftDto` import to include `RegenerateBlockDto`.
  </action>
  <acceptance_criteria>
    - `RegenerateBlockDto` class exists with blockName, jobTitle, company, jobDescription, templateBlocks, resumeBullets, otherBlocksContext fields
    - `regenerateBlock` method added to `CoverLetterAiService`
    - `POST /coverLetters/ai/regenerate-block` endpoint exists in controller
    - `buildSingleBlockPrompt` function exists in cover-letter-ai.prompt.ts
  </acceptance_criteria>
  <verify>
    <automated>grep -n "regenerateBlock\|regenerate-block" server/src/cover-letter-ai/cover-letter-ai.controller.ts</automated>
  </verify>
  <done>Server has regenerateBlock endpoint that returns single block content + confidence</done>
</task>

<task type="auto">
  <name>Task 4: Add regenerateBlock client function and update types</name>
  <files>
    - client/src/features/coverLetters/coverLetterAi.ts
    - client/src/features/coverLetters/types/coverLetter.d.ts
  </files>
  <read_first>
    - client/src/features/coverLetters/coverLetterAi.ts
    - client/src/features/coverLetters/types/coverLetter.d.ts
  </read_first>
  <action>
**In `client/src/features/coverLetters/types/coverLetter.d.ts`:**

Add `BlockName` type and update `GenerateDraftResponse` to include `blockConfidence`:

```typescript
export type BlockName = 'salutation' | 'opening' | 'body' | 'closing' | 'signature';

export interface GenerateDraftResponse {
  content: CoverLetterContent;
  confidence: 'high' | 'medium' | 'low';
  blockConfidence: Record<BlockName, 'high' | 'medium' | 'low'>;
}

export interface RegenerateBlockResponse {
  content: string;
  confidence: 'high' | 'medium' | 'low';
}
```

**In `client/src/features/coverLetters/coverLetterAi.ts`:**

Add `regenerateBlock` function after `generateDraft`:

```typescript
export type RegenerateBlockParams = {
  blockName: 'salutation' | 'opening' | 'closing' | 'signature';
  templateBlocks: CoverLetterContent;
  jobDescription: string;
  jobTitle: string;
  company: string;
  resumeBullets?: string[];
  otherBlocksContext?: string;
};

/**
 * Regenerate a single block of a cover letter
 * POST /coverLetters/ai/regenerate-block
 */
export async function regenerateBlock(params: RegenerateBlockParams): Promise<RegenerateBlockResponse> {
  const response = await fetch(`${API_URL}/coverLetters/ai/regenerate-block`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error('Failed to regenerate block');
  }

  return response.json();
}
```
  </action>
  <acceptance_criteria>
    - `RegenerateBlockResponse` interface exists in types
    - `GenerateDraftResponse` includes `blockConfidence: Record<BlockName, 'high' | 'medium' | 'low'>`
    - `regenerateBlock` function exported from coverLetterAi.ts
    - `regenerateBlock` calls `POST /coverLetters/ai/regenerate-block`
  </acceptance_criteria>
  <verify>
    <automated>grep -n "regenerateBlock\|RegenerateBlockResponse" client/src/features/coverLetters/coverLetterAi.ts | head -10</automated>
  </verify>
  <done>Client has regenerateBlock API function and types updated for per-block confidence</done>
</task>

<task type="auto">
  <name>Task 5: Extend BlockHighlightWrapper with review controls</name>
  <files>client/src/features/coverLetters/components/BlockHighlightWrapper.tsx</files>
  <read_first>
    - client/src/features/coverLetters/components/BlockHighlightWrapper.tsx
    - client/src/features/coverLetters/theme/tokens.ts
  </read_first>
  <action>
Extend `BlockHighlightWrapper` to show inline Accept/Reject/Regenerate controls when in per-block review mode.

**Update Props interface:**

```typescript
export interface BlockHighlightWrapperProps {
  label: string;
  confidence?: 'high' | 'medium' | 'low';
  isModified: boolean;
  children: React.ReactNode;
  // New props for per-block review mode
  reviewMode?: 'banner' | 'per-block';
  onAccept?: () => void;
  onReject?: () => void;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
}
```

**Update component:**

1. Import `Chip` and icons:
```typescript
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import { CONFIDENCE_COLORS, CONFIDENCE_LABELS } from '../theme/tokens';
```

2. Import `CircularProgress` for regenerating state:
```typescript
import { Box, Chip, CircularProgress, IconButton, Typography } from '@mui/material';
```

Note: The UI-SPEC specifies `CircularProgress` should be used for the regenerating state.

3. When `reviewMode === 'per-block' && isModified`, render the inline review controls:
- Row 1: `Chip` showing "Confidence: High/Medium/Low" (using CONFIDENCE_COLORS for chip color)
- Row 2: Accept button (contained, primary), Reject button (outlined), Regenerate IconButton
- When `isRegenerating={true}`, Regenerate button shows CircularProgress instead of RefreshIcon

**Layout (from UI-SPEC):**
```
Box (position: relative)
  - Box top-right: confidence dot + "Confidence: X" Chip + Accept/Reject/Regenerate (right-aligned)
  - Box main: backgroundColor based on isModified, children (TextField)
```

The review controls should appear BELOW the confidence dot, not replacing it. The confidence dot remains as-is for backward compatibility when `reviewMode='banner'` (existing behavior).

For `reviewMode='per-block'`:
- The Chip uses `color` mapped from confidence: high='success', medium='warning', low='error'
- Accept button: `variant="contained"`, `color="primary"`, `size="small"`, with `startIcon={<CheckIcon />}`
- Reject button: `variant="outlined"`, `color="inherit"`, `size="small"`, with `startIcon={<CloseIcon />}`
- Regenerate button: `IconButton`, `size="small"`, with `title="Regenerate this block"`

When `isRegenerating={true}`, replace the Regenerate IconButton content with `CircularProgress` (size 16px).

**Transition:** Keep `transition: 'background-color 0.2s'` on the background Box.
  </action>
  <acceptance_criteria>
    - BlockHighlightWrapper accepts new props: `reviewMode`, `onAccept`, `onReject`, `onRegenerate`, `isRegenerating`
    - When `reviewMode='per-block'` and `isModified=true`, Accept/Reject/Regenerate controls are visible
    - When `isRegenerating=true`, CircularProgress shows instead of RefreshIcon
    - Confidence chip shows correct color (success/warning/error mapped from high/medium/low)
    - `CircularProgress`, `RefreshIcon`, `CheckIcon`, `CloseIcon` are all imported
  </acceptance_criteria>
  <verify>
    <automated>grep -n "reviewMode\|onAccept\|isRegenerating" client/src/features/coverLetters/components/BlockHighlightWrapper.tsx | head -10 && grep -n "CircularProgress\|RefreshIcon\|CheckIcon\|CloseIcon" client/src/features/coverLetters/components/BlockHighlightWrapper.tsx | head -10</automated>
  </verify>
  <done>BlockHighlightWrapper has inline Accept/Reject/Regenerate controls for per-block review mode</done>
</task>

<task type="auto">
  <name>Task 6: Update CoverLetterContentFields for per-block confidence and callback props</name>
  <files>client/src/features/coverLetters/components/CoverLetterContentFields.tsx</files>
  <read_first>
    - client/src/features/coverLetters/components/CoverLetterContentFields.tsx
    - client/src/features/coverLetters/components/BlockHighlightWrapper.tsx
  </read_first>
  <action>
Update `CoverLetterContentFieldsProps` to accept per-block confidence AND callback props for per-block handlers:

**Add new props to the interface:**
```typescript
/** Per-block confidence levels, passed to each BlockHighlightWrapper */
perBlockConfidence?: Record<'salutation' | 'opening' | 'body' | 'closing' | 'signature', 'high' | 'medium' | 'low'> | null;
/** Review mode: 'banner' (Accept All) or 'per-block' (individual Accept/Reject/Regenerate) */
reviewMode?: 'banner' | 'per-block';
/** Callback when user accepts a single block - receives blockName and content to apply */
onAcceptBlock?: (blockName: string, content: string) => void;
/** Callback when user rejects a single block - receives blockName to revert */
onRejectBlock?: (blockName: string) => void;
/** Callback when user requests regeneration of a single block */
onRegenerateBlock?: (blockName: string) => void;
/** Which block is currently regenerating (for showing loading state) */
isRegeneratingBlock?: 'salutation' | 'opening' | 'body' | 'closing' | 'signature' | null;
```

**Update each BlockHighlightWrapper call to pass per-block confidence AND all callback props:**

For salutation block, change:
```typescript
<BlockHighlightWrapper
  label="Salutation"
  isModified={showReviewBanner}
  confidence={overallConfidence ?? undefined}
>
```
To:
```typescript
<BlockHighlightWrapper
  label="Salutation"
  isModified={showReviewBanner}
  confidence={perBlockConfidence?.salutation ?? overallConfidence ?? undefined}
  reviewMode={reviewMode}
  onAccept={() => onAcceptBlock?.('salutation', generatedDraft?.salutation ?? '')}
  onReject={() => onRejectBlock?.('salutation')}
  onRegenerate={() => onRegenerateBlock?.('salutation')}
  isRegenerating={isRegeneratingBlock === 'salutation'}
>
```

Repeat for opening, body sections, closing, and signature blocks, using the corresponding per-block confidence value and passing the correct blockName to each callback.

**Note:** The `body` block's confidence should be passed to each body section's BlockHighlightWrapper. If `body` is an array, use the same confidence for all body paragraphs (per research: "One confidence for the entire body array for Phase 133").

**Note:** You will need access to `generatedDraft` in CoverLetterContentFields to pass content to `onAcceptBlock`. Add it to the props interface as an optional prop: `generatedDraft?: CoverLetterContent`.
  </action>
  <acceptance_criteria>
    - `CoverLetterContentFieldsProps` includes `perBlockConfidence`, `reviewMode`, `onAcceptBlock`, `onRejectBlock`, `onRegenerateBlock`, `isRegeneratingBlock`, and `generatedDraft` props
    - Each `BlockHighlightWrapper` receives the correct per-block confidence value
    - Each `BlockHighlightWrapper` receives all callback props (`reviewMode`, `onAccept`, `onReject`, `onRegenerate`, `isRegenerating`)
    - Body sections all receive `perBlockConfidence?.body` as their confidence
  </acceptance_criteria>
  <verify>
    <automated>grep -n "perBlockConfidence\|onAcceptBlock\|onRejectBlock\|onRegenerateBlock\|isRegeneratingBlock" client/src/features/coverLetters/components/CoverLetterContentFields.tsx | head -15 && grep -n "reviewMode={reviewMode}" client/src/features/coverLetters/components/CoverLetterContentFields.tsx | head -10</automated>
  </verify>
  <done>CoverLetterContentFields passes per-block confidence AND all callback props to each BlockHighlightWrapper</done>
</task>

<task type="auto">
  <name>Task 7: Wire per-block state in CoverLetterStep</name>
  <files>client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx</files>
  <read_first>
    - client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx
    - client/src/features/coverLetters/coverLetterAi.ts
  </read_first>
  <action>
Update `CoverLetterStep` to track per-block draft and confidence, and implement individual block accept/reject/regenerate handlers.

**Add state for per-block confidence (after line 153):**
```typescript
const [perBlockConfidence, setPerBlockConfidence] = useState<Record<'salutation' | 'opening' | 'body' | 'closing' | 'signature', 'high' | 'medium' | 'low'> | null>(null);
```

**Update `handleAutoPilot` to store per-block confidence (line 307-309):**
After setting generatedDraft and overallConfidence, add:
```typescript
if (result.blockConfidence) {
  setPerBlockConfidence(result.blockConfidence);
}
```

**Add handler for accepting individual block:**
```typescript
const handleAcceptBlock = useCallback((blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature', content: string) => {
  if (blockName === 'body') {
    // Body is an array - need to handle specially
    const bodyContent = generatedDraft?.body ?? [];
    setValue('content.body', bodyContent, { shouldDirty: true });
    onDraftChange({ content: { ...watchedContent, body: bodyContent }, dirty: true, hasUserEdited: true });
  } else {
    setValue(`content.${blockName}` as Path<CoverLetterFormValues>, content as PathValue<CoverLetterFormValues, Path<CoverLetterFormValues>>, { shouldDirty: true });
    onDraftChange({ content: { ...watchedContent, [blockName]: content }, dirty: true, hasUserEdited: true });
  }
}, [generatedDraft, setValue, onDraftChange, watchedContent]);
```

**Add handler for rejecting individual block (revert to current form content):**
```typescript
const handleRejectBlock = useCallback((blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature') => {
  // Just clear the draft for this block - form content remains
  // The per-block draft state could be tracked separately if needed
  // For now, rejecting means we don't apply the generated content
}, []);
```

**Add handler for regenerating individual block:**
```typescript
const [regeneratingBlock, setRegeneratingBlock] = useState<'salutation' | 'opening' | 'body' | 'closing' | 'signature' | null>(null);

const handleRegenerateBlock = useCallback(async (blockName: 'salutation' | 'opening' | 'body' | 'closing' | 'signature') => {
  if (!selectedJob || !generatedDraft) return;

  setRegeneratingBlock(blockName);

  // Build other blocks context for tone consistency
  const otherBlocksContext = Object.entries(generatedDraft)
    .filter(([name]) => name !== blockName && name !== 'body')
    .map(([name, value]) => `${name}: ${value}`)
    .join('\n');

  let resumeBullets: string[] = [];
  try {
    if (aiEnabled) {
      resumeBullets = await selectBulletsLLMAssisted(bullets, selectedJob, workHistoryBulletIds);
    } else {
      resumeBullets = selectBulletsKeywordMatch(bullets, selectedJob.jobDescription ?? '', workHistoryBulletIds);
    }
  } catch {
    resumeBullets = [];
  }

  try {
    const result = await regenerateBlock({
      blockName,
      templateBlocks: watchedContent,
      jobDescription: selectedJob.jobDescription ?? '',
      jobTitle: selectedJob.title ?? '',
      company: selectedJob.company ?? '',
      resumeBullets,
      otherBlocksContext,
    });

    // Update the per-block draft and confidence
    setGeneratedDraft(prev => prev ? { ...prev, [blockName]: result.content } : prev);
    setPerBlockConfidence(prev => prev ? { ...prev, [blockName]: result.confidence } : prev);
  } catch (err) {
    dispatch(showSnackbar({
      message: 'Failed to regenerate block. Please try again.',
      severity: 'error',
    }));
  } finally {
    setRegeneratingBlock(null);
  }
}, [selectedJob, generatedDraft, watchedContent, bullets, workHistoryBulletIds, aiEnabled, dispatch]);
```

**Update the render of CoverLetterContentFields (lines 540-554):**
Change:
```typescript
<CoverLetterContentFields
  control={control}
  setValue={setValue}
  watch={watch}
  errors={errors}
  fieldNames={...}
  showReviewBanner={showReviewBanner}
  overallConfidence={overallConfidence}
/>
```
To:
```typescript
<CoverLetterContentFields
  control={control}
  setValue={setValue}
  watch={watch}
  errors={errors}
  fieldNames={...}
  showReviewBanner={showReviewBanner}
  overallConfidence={overallConfidence}
  perBlockConfidence={perBlockConfidence}
  reviewMode="per-block"
  generatedDraft={generatedDraft ?? undefined}
  onAcceptBlock={handleAcceptBlock}
  onRejectBlock={handleRejectBlock}
  onRegenerateBlock={handleRegenerateBlock}
  isRegeneratingBlock={regeneratingBlock}
/>
```
  </action>
  <acceptance_criteria>
    - `CoverLetterStep` has `perBlockConfidence` state
    - `handleAutoPilot` stores per-block confidence from API response
    - `handleRegenerateBlock` calls `regenerateBlock()` API with correct block name
    - `CoverLetterContentFields` receives `reviewMode="per-block"`, per-block confidence, all callback handlers, and `generatedDraft`
    - Individual block Accept applies only that block's content to form
  </acceptance_criteria>
  <verify>
    <automated>grep -n "perBlockConfidence\|handleRegenerateBlock\|reviewMode.*per-block\|onAcceptBlock\|onRejectBlock\|onRegenerateBlock" client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx | head -20</automated>
  </verify>
  <done>CoverLetterStep manages per-block state and handles Accept/Reject/Regenerate per block</done>
</task>

</tasks>

<verification>
Run the existing test suite to verify no regressions:
- `cd client && npm test -- --run src/features/coverLetters/__tests__/coverLetterAi.test.ts`
- `cd server && npm test -- --run src/cover-letter-ai/__tests__/`
</verification>

<success_criteria>
1. Per-block confidence indicator shows correct color for each block (green/amber/red based on confidence level)
2. Accept button on a block applies only that block's content to the form
3. Reject button on a block keeps the original form content (no change)
4. Regenerate button on a block calls regenerateBlock API and updates that block's content
5. Regenerating shows CircularProgress on the regenerate button
6. Confidence chip shows "Confidence: High/Medium/Low" with correct MUI color
</success_criteria>

<output>
After completion, create `.planning/phases/133-per-block-review-ui/133-PLAN-SUMMARY.md`
</output>
