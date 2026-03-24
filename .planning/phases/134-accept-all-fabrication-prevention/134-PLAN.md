# Phase 134 Plan: Accept All + Fabrication Prevention

## Context Summary

Phase adds: (1) **Diff visibility** — expandable before/after per block, (2) **Fabrication warnings** — inline wavy underlines + collapsible summary panel, (3) **Accept All gated on confidence** — disabled when any block is low-confidence. No new Reject All button; existing `handleDiscard` handles reject-all.

---

## Implementation Order

### 1. Server: Fabrication Detection in Prompt + Response

**File:** `server/src/cover-letter-ai/cover-letter-ai.prompt.ts`

Update `buildDraftPrompt` to ask LLM to flag fabricated content per block. Add to the JSON response schema:
```json
{
  "salutation": "...",
  "salutationConfidence": "high|medium|low",
  "salutationFabricatedFacts": ["fact 1", "fact 2"],
  ...
}
```

Fabricated facts = names, numbers, dates AI generated that are NOT in resume bullets or job posting.

---

**File:** `server/src/cover-letter-ai/cover-letter-ai.service.ts`

Update `DraftResponse` interface:
```typescript
export interface DraftResponse {
  content: { ... };
  confidence: 'high' | 'medium' | 'low';
  blockConfidence: Record<BlockName, 'high' | 'medium' | 'low'>;
  fabricatedFactsByBlock: Record<BlockName, string[]>;
}
```

Update `parseDraftResponse` to extract `salutationFabricatedFacts`, `openingFabricatedFacts`, etc. and assemble into `fabricatedFactsByBlock`. Use empty arrays as fallback.

Also update `regenerateBlock` response type and `parseSingleBlockResponse` to include fabricated facts.

---

### 2. Client: Update Type + API Response Types

**File:** `client/src/features/coverLetters/coverLetterAi.ts`

Update `GenerateDraftResponse`:
```typescript
export interface GenerateDraftResponse {
  content: CoverLetterContent;
  confidence: 'high' | 'medium' | 'low';
  blockConfidence: Record<BlockName, 'high' | 'medium' | 'low'>;
  fabricatedFactsByBlock: Record<BlockName, string[]>;
}
```

Also update `RegenerateBlockResponse` type if needed.

---

### 3. New Component: FabricationSummaryPanel

**File:** `client/src/features/coverLetters/components/FabricationSummaryPanel.tsx`

```typescript
import { Box, Chip, IconButton, List, ListItem, ListItemText, Paper, Typography } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

interface FabricationSummaryPanelProps {
  fabricatedFactsByBlock: Record<string, string[]>;
}

export const FabricationSummaryPanel: React.FC<FabricationSummaryPanelProps> = ({ fabricatedFactsByBlock }) => {
  const [expanded, setExpanded] = useState(false);
  const totalCount = Object.values(fabricatedFactsByBlock).flat().length;

  if (totalCount === 0) return null;

  return (
    <Paper sx={{ mb: 2, border: '1px solid', borderColor: 'status.error', backgroundColor: 'alpha(#B22222, 0.08)' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningIcon color="error" fontSize="small" />
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Fabrication Warnings
          </Typography>
          <Chip size="small" color="error" label={totalCount} />
        </Box>
        <IconButton size="small" onClick={() => setExpanded(!expanded)}>
          {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </Box>
      {expanded && (
        <Box sx={{ px: 2, pb: 2 }}>
          <List dense disablePadding>
            {Object.entries(fabricatedFactsByBlock).map(([block, facts]) => (
              <ListItem key={block} disablePadding sx={{ py: 0.5 }}>
                <ListItemText
                  primary={`${block}: ${facts.join(', ')}`}
                  primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      )}
    </Paper>
  );
};
```

---

### 4. BlockHighlightWrapper: Add Diff Toggle + Inline Fabrication

**File:** `client/src/features/coverLetters/components/BlockHighlightWrapper.tsx`

**New props:**
```typescript
originalContent?: string;      // pre-AI template content for diff
fabricatedFacts?: string[];     // facts AI invented
```

**Changes:**
- Add local `diffExpanded: boolean` state (default false)
- Add "See changes" / "Hide changes" text button (size="small", color="inherit") in per-block controls row — only show when `originalContent` is provided
- When `diffExpanded && originalContent`:
  - Render diff view above children: "Before" row (gray, strikethrough, `alpha(#0059D6, 0.04)` bg) → "After" row (normal)
  - Use `Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}` with `Typography variant="body2"`
- When `fabricatedFacts?.length > 0`:
  - Add fabrication chip below confidence chip: `color="error"`, label = "1 fabricated fact" / "N fabricated facts"
  - Note: actual inline wavy underline is handled in CoverLetterContentFields by wrapping fabricated phrases (see step 6)

---

### 5. CoverLetterReviewBanner: Accept All Low-Confidence Gate

**File:** `client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx`

**New props:**
```typescript
perBlockConfidence?: Record<string, 'high' | 'medium' | 'low'> | null;
```

**Changes:**
- Compute `hasLowConfidenceBlock` from `perBlockConfidence`: `Object.values(perBlockConfidence ?? {}).some(c => c === 'low')`
- Accept All button: add `disabled={hasLowConfidenceBlock}`
- When disabled: add `title="Accept All is blocked until low-confidence blocks are reviewed individually"`

---

### 6. CoverLetterContentFields: Wire Diff + Fabrication Props

**File:** `client/src/features/coverLetters/components/CoverLetterContentFields.tsx`

**New props:**
```typescript
/** Original template content per block — for diff display */
originalContentPerBlock?: Partial<Record<BlockName, string>>;
/** Fabricated facts per block — from AI response */
fabricatedFactsPerBlock?: Partial<Record<BlockName, string[]>>;
```

**Changes:**
- Pass `originalContent={originalContentPerBlock?.[blockName]}` to each BlockHighlightWrapper
- Pass `fabricatedFacts={fabricatedFactsPerBlock?.[blockName]}` to each BlockHighlightWrapper
- Render `FabricationSummaryPanel` at top of content fields (when `reviewMode="per-block"` and any fabricated facts exist)

---

### 7. CoverLetterStep: State + Wiring

**File:** `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx`

**New state:**
```typescript
const [fabricatedFactsByBlock, setFabricatedFactsByBlock] = useState<Record<string, string[]>>({});
const [originalContentPerBlock, setOriginalContentPerBlock] = useState<Record<string, string>>({});
```

**In `handleAutoPilot`** — after `setGeneratedDraft` and `setPerBlockConfidence`, also:
- Store `result.fabricatedFactsByBlock` into state
- Store template blocks as `originalContentPerBlock` for diff (compare current form values before AI)

**In `handleAcceptAll`** — also reset `fabricatedFactsByBlock` to `{}`

**In `handleDiscard`** — already resets per-block confidence; also reset `fabricatedFactsByBlock`

**Pass to CoverLetterContentFields:**
```tsx
<CoverLetterContentFields
  ...
  originalContentPerBlock={originalContentPerBlock}
  fabricatedFactsPerBlock={fabricatedFactsByBlock}
/>
```

**Pass to CoverLetterReviewBanner:**
```tsx
<CoverLetterReviewBanner
  confidence={overallConfidence ?? 'low'}
  onAcceptAll={handleAcceptAll}
  onEdit={handleEdit}
  onDiscard={handleDiscard}
  perBlockConfidence={perBlockConfidence}
/>
```

---

### 8. Optional: DiffView Internal Component

For cleaner code, extract diff rendering into a local `DiffView` component inside `BlockHighlightWrapper.tsx`:

```typescript
const DiffView = ({ before, after }: { before: string; after: string }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
    <Box sx={{ backgroundColor: 'alpha(#0059D6, 0.04)', borderRadius: 0.5, px: 1, py: 0.5 }}>
      <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
        {before}
      </Typography>
    </Box>
    <Typography variant="body2" color="text.primary">
      {after}
    </Typography>
  </Box>
);
```

---

## Files to Modify

| File | Change |
|------|--------|
| `server/src/cover-letter-ai/cover-letter-ai.prompt.ts` | Add fabrication detection to prompt |
| `server/src/cover-letter-ai/cover-letter-ai.service.ts` | Update types + parse fabricated facts |
| `client/src/features/coverLetters/coverLetterAi.ts` | Update response types |
| `client/src/features/coverLetters/components/FabricationSummaryPanel.tsx` | **NEW** |
| `client/src/features/coverLetters/components/BlockHighlightWrapper.tsx` | Add diff toggle + fabrication props |
| `client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx` | Add disabled gate |
| `client/src/features/coverLetters/components/CoverLetterContentFields.tsx` | Wire new props |
| `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` | State + wiring |

## Testing Considerations

1. **Accept All disabled when low-confidence**: Verify banner button is disabled when any block confidence is 'low'
2. **Diff toggle**: Click "See changes" → before/after shown; click "Hide changes" → diff hidden
3. **Fabrication summary panel**: When AI fabricates facts, panel appears with count chip
4. **Fabrication chip per block**: Block with fabricated facts shows error chip with count
5. **Discard clears fabrication state**: Calling handleDiscard resets fabricatedFactsByBlock

## Deferred to Phase 135

- Ollama error hardening with retry logic
- Character-level diff highlighting (stretch goal)
