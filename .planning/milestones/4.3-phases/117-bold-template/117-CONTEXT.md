# Phase 117: Bold Template - Context

**Gathered:** 2026-03-21
**Status:** Ready for planning
**Source:** PM Assistant `/pm:phase-context`

<domain>
## Phase Boundary
Create a Bold resume template with a strong left vertical accent bar, left-aligned header, and high typographic contrast. The template must be ATS-friendly with single-column layout and semantic HTML. This is the 6th template in the system (Classic, Modern, Minimal, Two-Column, Executive, Bold).

**Must deliver:**
1. `BoldTemplate.tsx` - PDF renderer with left accent bar design
2. `BoldHtml.tsx` - HTML renderer matching PDF layout exactly
3. Template registration in `templateRegistry.ts` with id `bold`
4. UI-SPEC.md design contract fulfillment (already generated)
</domain>

<decisions>
## Implementation Decisions

### Data Model
- **Template ID:** `bold` (must match UI-SPEC.md `Template ID: bold`)
- **Type:** Single-column layout (NOT two-column, NOT centered-header)
- **Default theme color:** `#2563eb` (blue, matching Modern template default)

### Visual Design (Locked from UI-SPEC.md)
- **Left accent bar:** 12px wide, full-height, `themeColor` fill, NOT decorative content
- **Name:** 28px, fontWeight 700, color `#111827` (dark gray), left-aligned, line-height 1.1
- **Title:** 14px, color `themeColor`, left-aligned with name
- **Contact info:** 10px, color `#6b7280`, pipe-separated, left-aligned row
- **Section headers:** 14px, fontWeight 700, `themeColor`, uppercase, letter-spacing 0.1em, left accent bar (4px wide, 18px tall), bottom border 1px `#e5e7eb`
- **Body text:** 14px, color `#374151`, line-height 1.5
- **Bullets:** `themeColor` colored bullets
- **Skills pills:** `themeColor` at 15% opacity background, full `themeColor` text, border-radius 10px

### User Flow
- Template appears as 6th option in template picker (after Executive)
- User selects "Bold" → resume renders with left accent bar design
- PDF export uses `BoldTemplate.tsx`
- HTML preview uses `BoldHtml.tsx`

### Architecture
- Follow existing template patterns (ExecutiveTemplate.tsx as closest reference)
- Reuse: `resolveTemplateHeader()`, `formatDate()`, `WORK_HISTORY_TITLE`, section components
- Single-column layout with accent bar via absolute-positioned `View` (PDF) or `div` (HTML)
- Page size: A4 for PDF

### Claude's Discretion
- Exact padding/margin values within sections (follow existing template patterns)
- How to implement the accent bar (absolute positioning vs background)
- Skill pill exact dimensions (follow TwoColumnTemplate pattern)
- Section component variants (use "modern" like other templates)

</decisions>

<canonical_refs>
## Canonical References
- `.planning/phases/117-bold-template/117-UI-SPEC.md` - Design contract (MUST read before planning)
- `client/src/features/resumes/components/resume-pdf/templates/ExecutiveTemplate.tsx` - Closest pattern reference
- `client/src/features/resumes/components/templates/ExecutiveHtml.tsx` - HTML template pattern
- `client/src/features/resumes/components/resume-pdf/templates/TwoColumnTemplate.tsx` - Accent bar implementation reference
- `client/src/features/resumes/utils/templateRegistry.ts` - Registration pattern
</canonical_refs>

<specifics>
## Specific Ideas

### Template Registration (templateRegistry.ts)
```typescript
// Add to TemplateId type
export type TemplateId = 'classic' | 'modern' | 'minimal' | 'two-column' | 'executive' | 'bold';

// Add to templateRegistry
export const templateRegistry: Record<TemplateId, FC<TemplateProps>> = {
  // ...existing...
  'bold': BoldTemplate,
};

// Add to templateDefinitions
{
  id: 'bold',
  name: 'Bold',
  renderPdf: BoldTemplate,
  renderHtml: BoldHtml,
},

// Add to htmlTemplateRegistry
export const htmlTemplateRegistry: Record<TemplateId, FC<TemplateProps>> = {
  // ...existing...
  'bold': BoldHtml,
};
```

### Layout Structure (from UI-SPEC.md)
```
+------------------+----------------------------------------+
|  ACCENT BAR      |  NAME (large, bold, high-contrast)     |
|  (themeColor,    |  Title at Company                      |
|  ~12px wide,     |                                        |
|  full height)    |  Contact info (email | phone | loc)    |
|                  +----------------------------------------+
|                  |  WORK HISTORY                          |
|                  |  (section title with accent bar)       |
+------------------+----------------------------------------+
```

### Key Differences from Other Templates
| Template | Header | Layout | Distinguishing Feature |
|----------|--------|--------|------------------------|
| Executive | Centered, thin gray divider below | Single column | Conservative serif feel, thin divider |
| Two-Column | Left sidebar | 30/70 split | Left sidebar with skills pills |
| **Bold** | Left-aligned, above content | Single column, accent bar on left | Strong left accent bar, high-contrast bold name |
</specifics>

<deferred>
## Deferred Ideas
- Template-specific copywriting (template only provides structure, user data fills content)
- Any additional visual effects beyond the accent bar
- Dark mode variants
- Custom fonts beyond the 8 supported font families
</deferred>

---
*Generated by PM Assistant*
