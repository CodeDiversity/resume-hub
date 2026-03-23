# Phase 130: cover-letter-formatting-and-styling-and-contents - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix cover letter formatting, styling, and content issues across the build-resume flow and PDF generation.
</domain>

<decisions>
## Implementation Decisions

### PDF header format
- Sender name (user's name from header.displayName) at top, left-aligned, larger font
- Contact info (email, phone, location, LinkedIn, website) on separate line below name, separated by bullets
- Recipient company on its own line after date
- NOT centered, NOT showing company name as sender

### Date format/placement
- Left-aligned (already fixed)
- Format: "March 23, 2026" (long month, numeric day, full year)
- Placed after contact info, before recipient company

### AI content handling
- Ollama connection failures should show meaningful fallback content (not empty strings)
- Control characters (\n, \f, \r) must be cleaned before rendering
- Fallback content: professional placeholder text, not echoing user's empty input

### Preview fidelity
- Live preview should match PDF output
- Use same component/formatting in preview and export

### Font selection
- Cover letter needs independent font selection (separate from resume styling)
- Should use available fonts from fontLoader utility
- User should be able to select font family in the cover letter step UI
</decisions>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- CoverLetterPDF component: renders PDF with @react-pdf/renderer
- CoverLetterPreviewContent: renders preview with MUI Typography
- substitutePlaceholders: handles {{company}}, {{jobTitle}}, {{hiringManager}} substitution

### Established Patterns
- Theme colors from draft.styling.themeColor
- Font family from draft.styling.fontFamily

### Integration Points
- exportCoverLetter in BuildResumeWorkflow.tsx generates PDF
- downloadCoverLetterPDF for application-based downloads
</codebase_context>

<deferred>
## Deferred Ideas

None yet — discussion focused on existing bugs
</deferred>
