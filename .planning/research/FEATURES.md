# Feature Research: AI Auto-Pilot Cover Letter Generation

**Domain:** Cover letter generation with AI assistance
**Researched:** 2026-03-23
**Confidence:** LOW (Web search unavailable; findings based on training data and codebase analysis)

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Full draft auto-generation | User clicks "auto-pilot" and expects complete letter without step-by-step guidance | MEDIUM | Requires single-shot AI call that fills all blocks |
| Per-block review before applying | Users want to see what AI wrote and selectively accept/reject | MEDIUM | Each block (salutation, opening, body[], closing, signature) should be individually visible |
| Accept All / Reject All actions | Users may want to accept entire draft or start over | LOW | Simple button actions that apply or dismiss generated content |
| Resume-aware personalization | AI should reference actual resume bullets, not generic claims | HIGH | Currently `resumeBullets` param exists in generateDraft but is NOT wired in CoverLetterStep |
| One-click apply to editor | Generated draft should immediately populate the structured editor | LOW | Currently exists as "Accept Draft" button |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Auto-pilot mode (one-click full generation) | Eliminates friction - user just clicks and reviews | MEDIUM | Current flow requires 2+ dialog interactions (Get suggestions -> Generate draft -> Accept); auto-pilot collapses to single action |
| Smart bullet selection | AI or system automatically selects resume bullets relevant to job keywords | HIGH | Requires keyword-to-bullet matching logic |
| Block-level confidence indicators | Show which parts of generated letter AI is most/least confident about | LOW | Backend already returns `confidence: 'high'\|'medium'\|'low'` per draft |
| Regenerate individual blocks | User can fix just the weak parts without regenerating entire letter | MEDIUM | Current "Regenerate" regenerates entire draft |
| Preview with actual personalization | See AI output with {{company}}, {{jobTitle}} already substituted | LOW | Already implemented in CoverLetterPreviewContent |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Auto-apply without review | Sounds efficient; user doesn't want to review | Breaks user trust; PROJECT.md explicitly flags "Automatic AI overwrite without user confirmation" as out of scope | Always show draft before applying |
| Full auto-write with no template | Let AI write from scratch | Lower quality output; no brand/voice consistency | Start from user's template, AI fills it |
| Real-time auto-regenerate on every edit | Keep letter in sync with changes | Annoying; creates infinite loops; AI cost | Triggered regenerate only, with user control |
| Generate without job context | User wants to draft ahead of time | Generic output; wastes AI calls | Require job selection or warn user |

## Feature Dependencies

```
[Auto-Pilot Button]
    └──requires──> [Full Draft Generation Service]
                       └──requires──> [Resume Bullets Integration]
                                          └──requires──> [Job-to-Bullets Selection]

[Accept All UX]
    └──requires──> [Per-Block Review UI]
                       └──requires──> [Block-Level Accept/Reject State]

[Individual Block Regenerate]
    └──requires──> [Single Block Prompt Engineering]
```

### Dependency Notes

- **Auto-pilot requires full draft generation:** Single-shot generation that fills all blocks without user prompts
- **Resume-aware personalization requires resumeBullets wiring:** Currently defined in generateDraft DTO but not passed from CoverLetterStep (line 515 passes templateBlocks, jobDescription, jobTitle, company but NOT resumeBullets)
- **Per-block review requires state management:** Track which blocks were AI-generated vs user-edited
- **Individual block regenerate requires prompt isolation:** Must generate one block at a time with context of the others

## MVP Definition

### Launch With (v1)

Minimum viable product for AI auto-pilot cover letter generation.

- [ ] **Auto-pilot button** in CoverLetterStep - single click generates full draft from template + job + resume bullets
- [ ] **Resume bullets integration** - wire the existing `resumeBullets` param through CoverLetterStep to generateDraft
- [ ] **Full draft generation** - single-shot AI call that populates all blocks (salutation, opening, body[], closing, signature)
- [ ] **Accept All / Reject All buttons** - apply entire draft or dismiss and keep original
- [ ] **Per-block review UI** - show generated content in a review state before committing to editor

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] **Block-level confidence display** - visual indicator on each block showing AI confidence
- [ ] **Individual block regenerate** - fix just the weak parts without full regeneration
- [ ] **Smart bullet selection** - automatically pick resume bullets most relevant to job keywords

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] **A/B generation** - generate two versions for user to compare
- [ ] **Voice/tone controls** - adjust AI output personality (formal, casual, etc.)
- [ ] **Historical drafts gallery** - browse and restore previous AI generations

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Auto-pilot button (one-click full generation) | HIGH | MEDIUM | P1 |
| Resume bullets wiring | HIGH | LOW | P1 |
| Accept All / Reject All | MEDIUM | LOW | P1 |
| Per-block review UI | HIGH | MEDIUM | P1 |
| Per-block confidence indicators | MEDIUM | LOW | P2 |
| Individual block regenerate | MEDIUM | MEDIUM | P2 |
| Smart bullet selection | HIGH | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Current State Analysis

### What's Already Built (v4.4)

| Feature | Phase | Status |
|---------|-------|--------|
| AI-generated cover letter drafts from job description | 129 | CL-08 shipped |
| Cover letter template CRUD | 120-121 | CL-01 to CL-06 shipped |
| Personalization placeholders ({{company}}, {{jobTitle}}, {{hiringManager}}) | 124 | PER-01 to PER-03 shipped |
| Live preview with substitution | 125 | PER-04 shipped |
| Build Resume workflow integration with checkbox | 128 | BRW-01 to BRW-03 shipped |
| AI assist dialog with keywords + draft generation | 129 | Shipped |

### Gap: Auto-Pilot vs Current Flow

**Current flow (2+ interactions):**
1. User clicks "Need help?" button
2. Dialog opens with "Get suggestions" and "Generate draft" buttons
3. User clicks "Get suggestions" (optional)
4. User clicks "Generate draft"
5. Draft appears with confidence indicator
6. User clicks "Accept Draft" to apply
7. Content populates in editor

**Auto-pilot flow (1 interaction):**
1. User clicks "Auto-pilot" button (or "Generate Full Draft")
2. AI generates full draft using template + job + resume bullets
3. Review screen shows all blocks with Accept All / Reject All / per-block controls
4. User accepts or makes edits

### Existing Infrastructure to Leverage

| Component | Location | Purpose |
|-----------|----------|---------|
| `generateDraft` function | `cover-letter-ai.service.ts` | Already handles full draft generation with resumeBullets param |
| `CoverLetterContent` type | `types/coverLetter.ts` | Already defines block structure |
| `AiCoverLetterAssistDialog` | `AiCoverLetterAssistDialog.tsx` | Already has review UI patterns |
| `CoverLetterPreviewContent` | `CoverLetterPreviewContent.tsx` | Already handles preview with personalization |
| `resumeBullets` DTO param | `generate-draft.dto.ts` | Already defined but unused |

## Competitor Feature Analysis

| Feature | competitors (Standard AI Cover Letter Tools) | Our Approach |
|---------|---------------------------------------------|--------------|
| One-click generation | Teal, Kickresume, CoverLeter AI all offer single-shot generation | Implement auto-pilot button that skips dialog |
| Resume integration | Most pull from uploaded resume | Wire existing resumeBullets param; add smart selection later |
| Block-level editing | Varies; some show blocks, some show raw text | Keep block structure from v4.4 |
| Accept/reject flow | Most have "regenerate" but few have per-block accept | Add per-block accept/reject state |
| Confidence indicators | Rare in consumer products | Differentiator opportunity |

## Sources

- **Current codebase analysis** - AiCoverLetterAssistDialog.tsx, CoverLetterStep.tsx, cover-letter-ai.service.ts, generate-draft.dto.ts
- **Training data** - General knowledge of AI cover letter tool patterns (LOW confidence)
- **PROJECT.md** - Existing validated features and out-of-scope decisions

---
*Feature research for: AI auto-pilot cover letter generation*
*Researched: 2026-03-23*
