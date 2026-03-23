# Phase 130: Cover Letter Formatting, Styling, and Contents - Research

**Researched:** 2026-03-23
**Domain:** Cover letter PDF rendering, preview fidelity, AI content fallback, font selection
**Confidence:** HIGH

## Summary

Phase 130 addresses four distinct issues in the cover letter feature: PDF header formatting, AI content fallback handling, preview-to-PDF fidelity, and independent font selection. The current implementation has a disconnect between how contact info is assembled (pre-joined string) versus how it should be rendered (individual parts with bullet separators). The backend has proper control character cleaning, but the fallback content may still contain unescaped newlines. Preview and PDF use entirely different rendering systems (MUI vs @react-pdf/renderer), causing potential visual drift. Font selection exists for resumes but is not available for cover letters.

**Primary recommendation:** Add `fontFamily` to `ResumeBuilderCoverLetterDraft`, refactor `CoverLetterPDF` to accept structured contact info, ensure backend fallback uses `cleanText`, and add font selector to `CoverLetterStep`.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **PDF header format:** Sender name (user's name from header.displayName) at top, left-aligned, larger font; Contact info on separate line below name, separated by bullets; Recipient company on its own line after date; NOT centered, NOT showing company name as sender
- **Date format/placement:** Left-aligned, Format: "March 23, 2026" (long month, numeric day, full year), Placed after contact info, before recipient company
- **AI content handling:** Ollama connection failures show meaningful fallback content (not empty strings); Control characters (\n, \f, \r) cleaned before rendering; Fallback: professional placeholder text
- **Preview fidelity:** Live preview matches PDF output; Same component/formatting in preview and export
- **Font selection:** Cover letter has independent font selection (separate from resume styling); Uses fonts from fontLoader utility; User can select font family in cover letter step UI

### Claude's Discretion
- How to structure the contact info data passing to CoverLetterPDF (current: single joined string, needs: structured parts)
- Implementation approach for preview fidelity (shared component vs parallel implementations)

### Deferred Ideas (OUT OF SCOPE)
None

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| (new) | Cover letter independent font selection | `FONT_FAMILIES` from fontLoader.ts, `ResumeStyleControls` as UI pattern |
| (new) | PDF header contact info formatting | `CoverLetterPDF` accepts single `contactInfo` string, needs structured parts |
| (new) | AI content fallback with cleaned control chars | Backend `cleanText()` in cover-letter-ai.service.ts handles \n, \r, \f |
| (new) | Preview fidelity | `CoverLetterPreviewContent` uses MUI Typography, `CoverLetterPDF` uses @react-pdf/renderer |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|--------|---------|--------------|
| @react-pdf/renderer | ^2.x | PDF generation | Industry standard for React PDF generation |
| MUI Typography | ^5.x | Web preview rendering | Project standard for UI text |
| react-hook-form | ^7.x | Form state management | Already used in CoverLetterStep |

### Supporting
| Library | Purpose | When to Use |
|---------|---------|-------------|
| fontLoader.ts | Font registration (web + PDF) | Loading fonts for both preview and PDF |
| FONT_FAMILIES | Allowed font list | Available fonts for user selection |

**Installation:** No new packages needed - all dependencies already in use.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/coverLetters/
├── components/
│   ├── cover-letter-pdf/
│   │   ├── CoverLetterPDF.tsx        # PDF rendering component
│   │   ├── CoverLetterPDFTheme.ts    # PDF styles
│   │   └── __tests__/                # Existing tests
│   ├── CoverLetterPreviewContent.tsx # Web preview (MUI)
│   └── CoverLetterContentFields.tsx  # Form fields
├── utils/
│   └── downloadCoverLetterPDF.tsx    # PDF download utility
└── types/
    └── coverLetter.d.ts              # CoverLetterContent interface
```

### Pattern 1: Shared Cover Letter Component for Preview and PDF
**What:** Create a shared rendering approach where the same content structure drives both preview and PDF.

**When to use:** When preview fidelity is critical and separate implementations diverge.

**Approach options:**
1. **Shared component** - Create `CoverLetterContentRenderer` that accepts content + styling props and renders consistently
2. **Format normalization** - Ensure both MUI and PDF use identical text styling (fonts, sizes, spacing)

**Current issue:** `CoverLetterPreviewContent` uses MUI Typography with `whiteSpace: 'pre-wrap'`. `CoverLetterPDF` uses @react-pdf/renderer Text with `textAlign: 'justify'` for paragraphs.

### Pattern 2: Structured Contact Info Passing
**What:** Pass contact info as structured array/object instead of pre-joined string.

**Current:**
```typescript
// downloadCoverLetterPDF.tsx (line 36-43)
const contactParts = [email, phone, location, linkedIn, website].filter(Boolean);
const contactInfo = contactParts.join(' • '); // Pre-joined string
```

**Needed:**
```typescript
// Should pass individual parts to CoverLetterPDF
interface CoverLetterPDFProps {
  name: string;
  contactParts?: string[]; // Individual parts for bullet rendering
  date?: string;
  recipientCompany?: string;
  // ... rest
}
```

### Pattern 3: Independent Cover Letter Font Selection
**What:** Add fontFamily to cover letter draft state, separate from resume styling.

**Implementation:**
1. Add `fontFamily?: FontFamily` to `ResumeBuilderCoverLetterDraft` type
2. Add font selector to `CoverLetterStep` UI
3. Pass cover letter's fontFamily to `CoverLetterPDF` in `exportCoverLetter`

**Existing pattern (ResumeStyleControls):**
```typescript
// ResumeStyleControls.tsx (line 18)
const FONT_OPTIONS: FontFamily[] = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Source Sans 3', 'Montserrat', 'Lora', 'Arial'];
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Font loading | Custom font registration | `fontLoader.ts` `registerFonts()` | Handles both web (Google Fonts) and PDF (react-pdf) font registration |
| Control character cleaning | Custom regex for \n \r \f | Backend `cleanText()` in cover-letter-ai.service.ts | Already implements proper cleaning with normalization |
| Date formatting | Custom date string building | `toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })` | Already in CoverLetterPDF (line 28-32), produces "March 23, 2026" |

**Key insight:** The backend `cleanText()` method (lines 195-207 in cover-letter-ai.service.ts) properly handles literal `\n` -> actual newline, removes control characters \f\x00-\x09\x0B\x0E-\x1F\x7F, and normalizes line endings. The frontend has no equivalent cleaning.

## Common Pitfalls

### Pitfall 1: Contact Info Rendering Mismatch
**What goes wrong:** PDF renders contact info as single line "email • phone • location" instead of bullet-separated lines.

**Why it happens:** `downloadCoverLetterPDF` joins contact parts with " • " and passes as single string to `CoverLetterPDF`. The PDF theme has no concept of bullet separation - it just renders the string.

**How to avoid:** Refactor `CoverLetterPDF` to accept `contactParts?: string[]` and render each part, then update callers to pass array instead of joined string.

**Warning signs:** " • " appears in PDF output, contact info wraps incorrectly.

### Pitfall 2: Backend Fallback Not Cleaned
**What goes wrong:** Ollama failure returns fallback content with literal `\n` in signature string.

**Why it happens:** The catch block in `generateDraft` (lines 82-93) creates fallback content with `'Sincerely,\n[Your Name]'` which is a literal backslash-n. `cleanText()` is not applied to this fallback.

**How to avoid:** Ensure fallback content goes through `cleanText()` before returning.

**Warning signs:** "\n" appears literally in PDF signature output.

### Pitfall 3: Preview Uses Different Font Than PDF
**What goes wrong:** User selects Montserrat in UI, preview shows Montserrat, but PDF renders in Roboto.

**Why it happens:** `CoverLetterPreviewContent` uses system web fonts via Google Fonts link, while `CoverLetterPDF` uses registered PDF fonts. If font isn't registered in `fontLoader.ts`, PDF falls back.

**How to avoid:** Verify all FONT_OPTIONS are registered in `fontLoader.ts` - they are (lines 66-149).

### Pitfall 4: Missing Font Family in Cover Letter Draft
**What goes wrong:** Cover letter always uses resume's fontFamily because draft type doesn't have fontFamily field.

**Why it happens:** `ResumeBuilderCoverLetterDraft` (types.ts line 57-64) has no fontFamily - `exportCoverLetter` uses `draft.styling.fontFamily`.

**How to avoid:** Add `fontFamily?: FontFamily` to `ResumeBuilderCoverLetterDraft` and update `exportCoverLetter`.

## Code Examples

### Backend Fallback Content Cleaning (NEEDS FIX)
```typescript
// server/src/cover-letter-ai/cover-letter-ai.service.ts line 79-94
catch (error) {
  this.logger.error(`Draft generation error: ${error}`);
  // Generate placeholder content instead of returning empty template
  return {
    content: {
      // BUG: signature has literal \n not actual newline, and cleanText not called
      signature: dto.templateBlocks.signature || 'Sincerely,\n[Your Name]',
      // ...
    },
    confidence: 'low',
  };
}
```

**Fix needed:** Apply `this.cleanContent()` to fallback before returning.

### Current CoverLetterPDF Props (NEEDS REFACTOR)
```typescript
// client/src/features/coverLetters/components/cover-letter-pdf/CoverLetterPDF.tsx line 5-13
export interface CoverLetterPDFProps {
  name: string;
  contactInfo?: string;           // Currently single pre-joined string
  date?: string;
  recipientCompany?: string;
  content: CoverLetterContent;
  themeColor: string;
  fontFamily: string;
}
```

**Refactor to:**
```typescript
export interface CoverLetterPDFProps {
  name: string;
  contactParts?: string[];         // Individual parts for bullet rendering
  date?: string;
  recipientCompany?: string;
  content: CoverLetterContent;
  themeColor: string;
  fontFamily: string;
}
```

### Export Cover Letter Using Draft Font (NEEDS UPDATE)
```typescript
// BuildResumeWorkflow.tsx exportCoverLetter function (line 566-567)
// Currently:
const fontFamily = draft.styling.fontFamily;  // Uses resume font

// Should be:
const fontFamily = draft.coverLetter.fontFamily ?? draft.styling.fontFamily;
```

## State of the Art

| Aspect | Current State | Needed Change |
|--------|--------------|---------------|
| Date formatting | "March 23, 2026" via toLocaleDateString | Already correct |
| Contact info | Single joined string " • " | Structured array with bullet rendering |
| AI fallback | Returns fallback but doesn't clean | Apply cleanText to fallback |
| Font selection | Resume font shared with cover letter | Independent coverLetter.fontFamily |
| Preview fidelity | MUI Typography | Align with PDF rendering |

## Open Questions

1. **Should we create a shared CoverLetterRenderer component?**
   - What we know: Preview uses MUI, PDF uses react-pdf renderer
   - What's unclear: Whether the effort to create a unified component is worth the fidelity gain
   - Recommendation: Start with ensuring identical styling values (fonts, sizes, colors) before creating shared component

2. **Should cover letter have independent themeColor too?**
   - Context says "Cover letter needs independent font selection" but doesn't mention themeColor
   - Current: Cover letter uses `draft.styling.themeColor`
   - Recommendation: Only add fontFamily independence unless user expands scope

3. **Should the date be editable by users or auto-generated?**
   - Current: Auto-generated from `new Date()` in CoverLetterPDF
   - What's unclear: Whether users should be able to set a custom date
   - Recommendation: Keep auto-generated, format is correct per CONTEXT

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest + React Testing Library |
| Config file | vitest.config.ts in client/ |
| Quick run command | `npm test -- --run client/src/features/coverLetters/components/cover-letter-pdf/__tests__/CoverLetterPDF.test.tsx` |
| Full suite command | `npm test -- --run client/src/features/coverLetters/` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| (new) | Cover letter PDF renders with structured contact parts | unit | `npm test -- --run CoverLetterPDF.test.tsx` | yes |
| (new) | Font selector appears in CoverLetterStep when enabled | unit | `npm test -- --run CoverLetterStep.test.tsx` | yes |
| (new) | Backend fallback content is cleaned of control chars | unit | `npm test -- --run server/src/cover-letter-ai/__tests__/` | yes |

### Sampling Rate
- **Per task commit:** Run affected test file
- **Per wave merge:** Full cover letter feature test suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- None identified - existing test infrastructure covers the affected components

## Sources

### Primary (HIGH confidence)
- Context7: Not used - this is existing codebase research
- Official docs: @react-pdf/renderer API documented in codebase usage
- Source code: All findings verified against actual implementation

### Secondary (MEDIUM confidence)
- Backend cleanText() behavior - verified against source but not explicitly tested in failure scenarios

### Tertiary (LOW confidence)
None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all libraries already in use
- Architecture: HIGH - patterns match existing codebase conventions
- Pitfalls: HIGH - identified from actual code review

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (30 days - stable domain)
