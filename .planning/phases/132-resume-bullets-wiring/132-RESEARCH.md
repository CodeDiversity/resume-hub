# Phase 132 — Research

**Researched:** 2026-03-23
**Domain:** Resume Bullets Wiring for AI Cover Letter Generation
**Confidence:** HIGH

## Summary

Phase 132 wires resume bullets from the builder state into the `generateDraft()` API call that already supports a `resumeBullets?: string[]` parameter. The infrastructure is nearly complete: the API DTO accepts bullets, the prompt builder includes them in the LLM prompt, and the client wrapper already has the parameter. The remaining work is: (1) passing selected bullet texts to `handleAutoPilot` instead of `[]`, and (2) implementing two bullet selection strategies — LLM-assisted ranking (AI flag ON) and keyword-based matching (AI flag OFF).

---

## Standard Stack

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React + TypeScript | (project default) | UI components | Primary frontend framework |
| MUI (Material UI) | (project default) | UI components | Button, Alert, Stack, Box, etc. |
| React Hook Form | (project default) | Form state in CoverLetterStep | Already in use |
| RTK Query | (project default) | `useGetBulletsQuery` | Already used for bullet data |
| `useAiEnabled()` | (project default) | AI feature flag check | Already implemented |

**No new packages needed.** Phase 132 is data-wiring work using existing infrastructure.

---

## Architecture Patterns

### Data Flow: Bullet Selection for Cover Letter Generation

```
BuildResumeWorkflow
  └── CoverLetterStep
        └── handleAutoPilot()
              ├── [AI flag ON]  → selectBulletsLLMAssisted()  → rank bullets via LLM
              ├── [AI flag OFF] → selectBulletsKeywordMatch()  → rank bullets via taxonomy keyword overlap
              └── generateDraft({ resumeBullets: selectedBulletTexts })
```

### Key Integration Points

1. **Bullets source:** `useGetBulletsQuery()` returns `Bullet[]` with `id` and `text` fields
2. **Selected IDs:** `draft.selections.workHistoryBulletIds` (string[]) — IDs of user-selected bullets
3. **Bullet text extraction:** `bullets.filter(b => workHistoryBulletIds.includes(b.id)).map(b => b.text)`
4. **AI flag check:** `useAiEnabled()` from `@/features/feature-flags`

### Project Structure Changes

```
client/src/features/resumes/components/build-resume/steps/
  └── CoverLetterStep.tsx    # MODIFY: pass resumeBullets to handleAutoPilot

client/src/features/resumes/utils/
  └── bulletSelection.ts     # NEW: selectBulletsByKeywordMatch(), selectBulletsLLMAssisted()
```

---

## Key Findings

### Finding 1: generateDraft() Already Supports resumeBullets

The `GenerateDraftDto` on the server already has the field:

```typescript
// server/src/cover-letter-ai/dto/generate-draft.dto.ts (line 20-24)
@IsOptional()
@IsArray()
@IsString({ each: true })
@MaxLength(500, { each: true })
resumeBullets?: string[];
```

The service passes it directly to the prompt builder:

```typescript
// server/src/cover-letter-ai/cover-letter-ai.service.ts (line 58-64)
const prompt = buildDraftPrompt({
  templateBlocks: dto.templateBlocks,
  jobDescription: truncatedDescription,
  jobTitle: dto.jobTitle,
  company: dto.company,
  resumeBullets: dto.resumeBullets,  // ← already wired
});
```

The prompt builder injects bullets into the LLM prompt:

```typescript
// server/src/cover-letter-ai/cover-letter-ai.prompt.ts (line 52)
${params.resumeBullets?.length ? `Relevant Resume Bullets:\n${params.resumeBullets.map((b) => `- ${b}`).join('\n')}` : ''}
```

**Implication:** No API changes needed. Only wire the client-side data.

### Finding 2: Client API Wrapper Already Accepts resumeBullets

```typescript
// client/src/features/coverLetters/coverLetterAi.ts (line 41-47)
export async function generateDraft(params: {
  templateBlocks: CoverLetterContent;
  jobDescription: string;
  jobTitle: string;
  company: string;
  resumeBullets?: string[];  // ← already defined
}): Promise<GenerateDraftResponse>
```

**Implication:** The client call in `CoverLetterStep` just needs to pass actual bullet texts instead of `[]`.

### Finding 3: Bullet Data Model and Access Pattern

Bullets are stored as `Bullet` objects with `id` and `text`:

```typescript
// client/src/services/bullets.ts (line 14-25)
export interface Bullet {
  id: string;
  text: string;
  strength: number;
  userId: string;
  tags: BulletTag[];
  workHistories?: WorkHistorySummary[];
  isAiOptimized?: boolean;
  originalText?: string;
  createdAt: string;
  updatedAt: string;
}
```

Bullets are fetched globally via RTK Query:

```typescript
// client/src/features/resumes/hooks/useResumeBuilder.ts (line 36)
const { data: bullets = [] } = useGetBulletsQuery();
```

Selected bullet IDs are stored in builder state:

```typescript
// client/src/features/resumes/redux/builderSlice.ts
selectWorkHistoryBulletIds: string[]  // bullet IDs linked to work history
```

To get selected bullet texts:

```typescript
const selectedBulletTexts = bullets
  .filter(b => draft.selections.workHistoryBulletIds.includes(b.id))
  .map(b => b.text);
```

**Implication:** CoverLetterStep needs `bullets` passed as a prop (or accessed via hook) to resolve IDs to texts.

### Finding 4: AI Feature Flag is Already Implemented

The `useAiEnabled()` hook returns `true` when `VITE_AI_ENABLED=true`:

```typescript
// client/src/features/feature-flags/useFeatureFlag.ts (line 67-69)
export function useAiEnabled(): boolean {
  return useFeatureFlag('ai');
}
```

The flag is read from `featureFlags.ai` which is set at module load:

```typescript
// client/src/features/feature-flags/config.ts (line 37)
const aiEnabled = parseAiFlag(import.meta.env.VITE_AI_ENABLED);
```

**Implication:** Can use `useAiEnabled()` directly inside `handleAutoPilot` to branch selection logic.

### Finding 5: Keyword-Based Matching Infrastructure Already Exists

The `ClientMatcher` class in `clientMatcher.ts` already implements keyword extraction and job-profile matching using a taxonomy system:

```typescript
// client/src/features/resumes/utils/clientMatcher.ts (line 107-132)
extractKeywords(text: string): KeywordMatch[]  // extracts taxonomy keywords from text

analyze(job, selectedBullets, ...): MatchAnalysis  // scores profile against job keywords
```

The `analyze` function scores bullets by extracting taxonomy keywords from bullet text and matching against job keywords (line 172-181):

```typescript
// Process selected bullets
for (const bullet of selectedBullets) {
  const keywords = this.extractKeywords(bullet.text);  // taxonomy-based keyword extraction
  for (const kw of keywords) {
    updateMaxScore(kw.canonicalId, SOURCE_WEIGHTS.Bullet, {...});
  }
}
```

**Implication:** For AI flag OFF, can reuse `ClientMatcher` to rank bullets by keyword overlap. Need to build a `rankBulletsByKeywordMatch()` function that returns bullets sorted by relevance score.

### Finding 6: Phase 131 Already Wired Auto-Pilot Button

The `handleAutoPilot` function in `CoverLetterStep.tsx` (line 258-287) already calls `generateDraft()`. The `resumeBullets` parameter at line 275 is currently hardcoded to `[]`:

```typescript
// CoverLetterStep.tsx (line 270-276)
const result = await generateDraft({
  templateBlocks: currentValues.content,
  jobDescription: selectedJob.jobDescription ?? '',
  jobTitle: selectedJob.title ?? '',
  company: selectedJob.company ?? '',
  resumeBullets: [],  // ← Phase 132: replace with selected bullet texts
});
```

**Implication:** Need to compute `selectedBulletTexts` before the `generateDraft` call and pass it in.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Jest (server: `jest.config.js`; client: project default) |
| Server test pattern | `*.spec.ts` in `src/` directories |
| Client test pattern | `*.test.ts` in `__tests__/` directories |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Validation |
|--------|----------|-----------|------------|
| APLT-03 | Resume bullets passed to generateDraft | unit | Verify `generateDraft` called with non-empty `resumeBullets` array when bullets are selected |
| APLT-04a | AI flag ON → LLM-assisted ranking | integration | Mock LLM, verify bullets ranked by job relevance |
| APLT-04b | AI flag OFF → keyword matching | unit | Verify `selectBulletsKeywordMatch` returns bullets sorted by taxonomy keyword overlap |

### Test Scenarios

1. **AI flag OFF, no job selected:** Pass empty `[]` to generateDraft (no bullets to match against job)
2. **AI flag OFF, job selected, bullets selected:** Rank bullets by keyword overlap with job description, pass top 5
3. **AI flag ON, job selected, bullets selected:** Call LLM to rank bullets, pass top 5
4. **No bullets selected:** Pass empty `[]` to generateDraft (graceful degradation)

### Existing Test Coverage

- `server/src/cover-letter-ai/__tests__/cover-letter-ai.service.spec.ts` — existing, covers generateDraft
- `client/src/features/coverLetters/__tests__/coverLetterAi.test.ts` — existing, covers client generateDraft wrapper

---

## Open Questions

### Question 1: How many bullets should be passed to the LLM?

**What we know:** The prompt builder injects bullets as a flat list. No explicit limit in the current code.
**What's unclear:** Is there a practical limit (token count)? Should we cap at 5, 10, or all selected bullets?
**Recommendation:** Start with all selected bullets. The LLM prompt truncation at 3000 chars for job description already limits token pressure. If issues arise, cap at 10 most relevant.

### Question 2: How is "relevance" defined for LLM-assisted ranking?

**What we know:** When AI flag is ON, the LLM should rank bullets by job relevance.
**What's unclear:** What criteria? keyword overlap? strength score? recency?
**Recommendation:** Ask the LLM to rank bullets based on "relevance to the job description" — let the model decide the criteria. This is a `TODO(human)` decision point.

### Question 3: Should bullet selection failure block auto-pilot?

**What we know:** Phase 132 UI spec says bullet selection failure is non-blocking — generation proceeds without bullets.
**What's unclear:** Is this the right UX? Should there be a warning?
**Recommendation:** Per the UI spec: non-blocking with warning alert. This is already decided.

---

## Sources

### Primary (HIGH confidence)

- `server/src/cover-letter-ai/dto/generate-draft.dto.ts` — GenerateDraftDto with resumeBullets field
- `server/src/cover-letter-ai/cover-letter-ai.service.ts` — generateDraft passes resumeBullets to prompt
- `server/src/cover-letter-ai/cover-letter-ai.prompt.ts` — buildDraftPrompt includes bullets in prompt
- `client/src/features/coverLetters/coverLetterAi.ts` — client generateDraft wrapper
- `client/src/services/bullets.ts` — Bullet interface definition
- `client/src/features/resumes/hooks/useResumeBuilder.ts` — bullets accessed via useGetBulletsQuery
- `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` — handleAutoPilot with empty resumeBullets
- `client/src/features/feature-flags/useFeatureFlag.ts` — useAiEnabled hook
- `client/src/features/resumes/utils/clientMatcher.ts` — ClientMatcher with keyword extraction and job matching

### Secondary (MEDIUM confidence)

- `client/src/features/resumes/redux/builderSlice.ts` — bullet ID selections in state
- `.planning/phases/132-resume-bullets-wiring/132-UI-SPEC.md` — UI spec confirming no new components

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — existing codebase patterns, no new libraries
- Architecture: HIGH — clear extension points (bullet selection function, handleAutoPilot update)
- API contract: HIGH — resumeBullets parameter already exists end-to-end

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (30 days — this is a data-wiring phase with stable API contracts)
