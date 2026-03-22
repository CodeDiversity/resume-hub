# Phase 126: PDF Generation - Research

**Researched:** 2026-03-22
**Domain:** Client-side PDF generation using @react-pdf/renderer
**Confidence:** HIGH

## Summary

Phase 126 implements cover letter PDF download using the existing `@react-pdf/renderer` v4.3.2 infrastructure already established for resume PDF generation. The key pattern is already implemented in `BuildResumeWorkflow.tsx` (lines 499-534): wrap content in `<Document>`, call `pdf(doc).toBlob()`, then trigger download via temporary link element.

**Primary recommendation:** Create `CoverLetterPDF.tsx` component following the same architecture as `ResumePDF.tsx`, use `downloadCoverLetterPDF()` utility with the same blob-link pattern, and integrate into `CoverLetterPreviewModal` by enabling the already-present (but disabled) "Download PDF" button.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@react-pdf/renderer` | `^4.3.2` | PDF document generation | Already in project for resume PDFs, stable API |
| `pdf()` | from `@react-pdf/renderer` | Async PDF blob generation | Standard approach in project (see `BuildResumeWorkflow.tsx:519`) |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `Document, Page, Text, View` | from `@react-pdf/renderer` | PDF structure primitives | Every PDF component |
| `registerFonts()` | from `@features/resumes/utils/fontLoader` | Font registration | Already called at app startup in `main.tsx` |

**Installation:** No new packages needed - `@react-pdf/renderer` already installed in `client/package.json`.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/coverLetters/components/
├── CoverLetterPreviewModal.tsx    # Already exists, enable Download PDF button
├── cover-letter-pdf/
│   ├── CoverLetterPDF.tsx        # NEW: PDF document component
│   └── CoverLetterPDFTheme.ts    # NEW: PDF-specific styles
└── utils/
    └── downloadCoverLetterPDF.ts # NEW: Download trigger utility
```

### Pattern 1: PDF Export (Same as Resume Export)
**What:** Async PDF generation with blob download
**When to use:** Any file download trigger
**Source:** `BuildResumeWorkflow.tsx:499-534`
```typescript
// The established pattern:
const doc = (
  <Document>
    <CoverLetterPDF
      name={senderName}
      content={substitutedContent}
      themeColor={themeColor}
      fontFamily={fontFamily}
    />
  </Document>
);
const blob = await pdf(doc).toBlob();
const link = document.createElement("a");
const url = URL.createObjectURL(blob);
link.href = url;
link.download = `${fileNameBase}.pdf`;
document.body.appendChild(link);
link.click();
link.remove();
URL.revokeObjectURL(url);
```

### Pattern 2: PDF Component Structure
**What:** @react-pdf/renderer components wrapping content
**When to use:** Creating PDF document components
**Source:** `ResumePDF.tsx` + `PDFLayout.tsx`
```typescript
import { Document, Page, Text, View } from '@react-pdf/renderer';
import { pdfStyles } from './CoverLetterPDFTheme';

interface CoverLetterPDFProps {
  name: string;
  content: CoverLetterContent; // Already substituted
  themeColor: string;
  fontFamily: string;
}

export function CoverLetterPDF({ name, content, themeColor, fontFamily }: CoverLetterPDFProps) {
  return (
    <Document title={`${name} - Cover Letter`} author={name}>
      <Page size="A4" style={pdfStyles.page}>
        {/* Header with sender info */}
        <View style={pdfStyles.header}>
          <Text style={pdfStyles.senderName}>{name}</Text>
        </View>
        {/* Content blocks */}
        <View style={pdfStyles.content}>
          <Text style={pdfStyles.salutation}>{content.salutation}</Text>
          <Text style={pdfStyles.paragraph}>{content.opening}</Text>
          {content.body.map((para, i) => (
            <Text key={i} style={pdfStyles.paragraph}>{para}</Text>
          ))}
          <Text style={pdfStyles.paragraph}>{content.closing}</Text>
          <Text style={pdfStyles.signature}>{content.signature}</Text>
        </View>
      </Page>
    </Document>
  );
}
```

### Pattern 3: Design Token Access from Paired Resume
**What:** Fetch the paired resume to get themeColor/fontFamily
**When to use:** When generating PDF for an application with resumeId
**Source:** `Application.resumeId` + `getResume(resumeId)` from `services/resumes.ts`

```typescript
import { getResume } from '@/services/resumes';
import { getTemplateDefinition } from '@/features/resumes/utils/templateRegistry';

// In download utility:
let themeColor = '#333333';
let fontFamily = 'Roboto';

if (application.resumeId) {
  try {
    const resume = await getResume(application.resumeId);
    themeColor = resume.themeColor;
    fontFamily = resume.fontFamily;
  } catch {
    // Fall back to defaults
  }
}
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Font registration | Custom font loading | `registerFonts()` from `fontLoader.ts` | Already handles all 7 supported fonts (Inter, Roboto, Open Sans, Lato, Source Sans 3, Montserrat, Lora) with proper variable font URLs |
| PDF generation | Canvas/HTML-to-PDF | `@react-pdf/renderer` | Already in project, works with React naturally |
| Blob URL download | fetch-to-blob approaches | Link click pattern | Established in codebase, works reliably |

**Key insight:** The project already has complete PDF infrastructure. The cover letter PDF is structurally simpler than resume PDF (no sections, bullets, etc.) - it just needs a new component and download utility.

## Common Pitfalls

### Pitfall 1: Unsubstituted Placeholders in PDF
**What goes wrong:** `{{company}}` literally appears in the PDF instead of "Acme Corp"
**Why it happens:** PDF uses raw template content instead of substituted content
**How to avoid:** Always pass `substitutedContent` (result of `substitutePlaceholders()`) to `CoverLetterPDF`, not raw template content
**Warning signs:** PDF contains curly braces with variable names

### Pitfall 2: Mismatched Design Tokens
**What goes wrong:** Cover letter PDF uses different font/color than the paired resume PDF
**Why it happens:** Not fetching the paired resume's styling, using hardcoded defaults instead
**How to avoid:** Always look up `themeColor` and `fontFamily` from `application.resumeId` when available
**Warning signs:** Cover letter looks visually different from resume when opened side-by-side

### Pitfall 3: Blocking the UI During PDF Generation
**What goes wrong:** PDF generation is synchronous, blocking the main thread
**Why it happens:** `pdf(doc).toBlob()` is async but caller doesn't await properly
**How to avoid:** Always `await pdf(doc).toBlob()` before creating the download link
**Warning signs:** Downloaded file is 0 bytes or invalid

## Code Examples

### Existing Resume PDF Download (Source: BuildResumeWorkflow.tsx:499-534)
```typescript
const exportResume = async () => {
  const doc = (
    <Document>
      <ResumePDF
        name={draft.metadata.name || resume?.name || "Resume"}
        header={draft.header}
        job={selectedJob}
        bullets={bullets}
        sections={sortedSections}
        projects={projects}
        skills={skills}
        education={education}
        training={training}
        workHistory={workHistory}
        templateId={draft.styling.templateId}
        themeColor={draft.styling.themeColor}
        fontFamily={draft.styling.fontFamily}
      />
    </Document>
  );
  const blob = await pdf(doc).toBlob();
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  const fileNameBase = (draft.metadata.name || resume?.name || "resume")
    .trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "resume";
  link.href = url;
  link.download = `${fileNameBase}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
```

### Existing PDFTheme.ts (Source: client/src/features/resumes/components/resume-pdf/PDFTheme.ts)
```typescript
import { StyleSheet } from '@react-pdf/renderer';
import { RESUME_STYLES } from '@/features/resumes/utils/resumeStyles';
import { registerFonts } from '@/features/resumes/utils/fontLoader';

registerFonts();

export const pdfStyles = StyleSheet.create({
  page: {
    padding: RESUME_STYLES.SPACING.PAGE_PADDING,
    fontFamily: RESUME_STYLES.FONT_FAMILY,
    fontSize: RESUME_STYLES.FONT_SIZES.BODY,
    lineHeight: 1.5,
    color: RESUME_STYLES.COLORS.TEXT_PRIMARY,
  },
  // ...
});
```

### Cover Letter Content Structure (Source: coverLetter.d.ts)
```typescript
export interface CoverLetterContent {
  salutation: string;
  opening: string;
  body: string[];       // Array of paragraphs
  closing: string;
  signature: string;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No cover letter PDF | Cover letter PDF via @react-pdf/renderer | Phase 126 | Users can export personalized cover letters |
| PDF generation scattered | Shared pattern via pdf(doc).toBlob() + link click | Pre-existing (resume) | Consistent UX across resume and cover letter export |

**Deprecated/outdated:** None relevant to this phase.

## Open Questions

1. **Should cover letter PDF include a date header?**
   - What we know: `CoverLetterContent` has salutation, opening, body[], closing, signature
   - What's unclear: Whether to add current date between signature and body, or as a header
   - Recommendation: Follow standard business letter format - date centered at top, before salutation

2. **What should the PDF filename be?**
   - What we know: Resume uses `resume-name.pdf`
   - What's unclear: Should cover letter use `cover-letter-{company}.pdf` or just `cover-letter.pdf`?
   - Recommendation: `cover-letter-{company}.pdf` for uniqueness when both are downloaded

3. **Should the paired resume's header (contact info) appear in the cover letter PDF?**
   - What we know: Resume PDF has a header with name/email/phone
   - What's unclear: Should cover letter share the same header or have its own?
   - Recommendation: Use the same header as the paired resume for consistency - the `name` and `header` from the application context

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (already in project) |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && npm run test:run -- --filter CoverLetterPDF` |
| Full suite command | `cd client && npm run test:run` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PDF-01 | User can download cover letter as PDF | unit | `vitest run src/features/coverLetters/utils/downloadCoverLetterPDF.test.ts` | Need to create |
| PDF-01 | Download button enabled when placeholders filled | unit | Already tested in `CoverLetterPreviewModal.test.tsx:77-79` | Yes |
| PDF-02 | PDF uses same font as paired resume | unit | `vitest run src/features/coverLetters/components/cover-letter-pdf/CoverLetterPDF.test.tsx` | Need to create |
| PDF-02 | PDF uses same theme color as paired resume | unit | Same as above | Need to create |
| PDF-03 | PDF is ATS-friendly (plain text, no complex layouts) | manual | Visual inspection of generated PDF | N/A |

### Sampling Rate
- **Per task commit:** `npm run test:run -- --filter coverLetter`
- **Per wave merge:** `npm run test:run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/coverLetters/components/cover-letter-pdf/CoverLetterPDF.tsx` - PDF document component
- [ ] `client/src/features/coverLetters/components/cover-letter-pdf/CoverLetterPDFTheme.ts` - PDF styles
- [ ] `client/src/features/coverLetters/utils/downloadCoverLetterPDF.ts` - Download utility
- [ ] `client/src/features/coverLetters/utils/__tests__/downloadCoverLetterPDF.test.ts` - Unit tests
- [ ] `client/src/features/coverLetters/components/cover-letter-pdf/__tests__/CoverLetterPDF.test.tsx` - Component tests

*(Existing test infrastructure covers preview modal - no shared fixtures needed)*

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx:499-534` - PDF export pattern
- `client/src/features/resumes/components/ResumePDF.tsx` - PDF component structure
- `client/src/features/resumes/components/resume-pdf/PDFTheme.ts` - PDF styles pattern
- `client/src/features/resumes/utils/fontLoader.ts` - Font registration (all supported fonts)
- `client/src/features/coverLetters/components/CoverLetterPreviewModal.tsx` - Integration point

### Secondary (MEDIUM confidence)
- `@react-pdf/renderer` documentation via Context7 (verify v4.3.2 API)
- `client/src/features/coverLetters/types/coverLetter.d.ts` - Content structure

### Tertiary (LOW confidence)
- ATS-friendly PDF best practices via WebSearch (generic guidance, needs verification)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - @react-pdf/renderer already in project, same pattern as resume export
- Architecture: HIGH - Following established patterns from BuildResumeWorkflow and ResumePDF
- Pitfalls: MEDIUM - Identified through code review, some assumptions about user flow

**Research date:** 2026-03-22
**Valid until:** 2026-04-22 (30 days - stable technology)
