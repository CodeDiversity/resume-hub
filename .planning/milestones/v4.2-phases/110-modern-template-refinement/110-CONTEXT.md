# Phase 110: Modern Template Refinement - Context

**Gathered:** 2026-03-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Improve visual design of the Modern template with better typography, spacing, and hierarchy. This is a visual polish/refinement of the existing Modern template — not a new template or structural changes.

**Deliverables:**
- Header card redesigned without "Resume Snapshot" label
- Contact pills refined with consistent outlined style
- Section headings with clear typographic hierarchy (uppercase + accent underline)
- Consistent section spacing throughout
- Cohesive modern, clean-minimal aesthetic

</domain>

<decisions>
## Implementation Decisions

### Header Card Redesign
- **Remove "Resume Snapshot" label entirely** — no replacement label
- Name and title stack on the left with tighter, left-aligned positioning
- Clean header card with tinted background (`themeColor + 12` opacity), subtle border, rounded corners

### Contact Pill Styling
- **Refined outlined pills** — no white background fill, use colored outline only (theme color)
- Pills remain inside the header card
- Rounded pill shape, consistent sizing (text-xs)
- Pills placed to the right of name/title content

### Section Heading Hierarchy
- **Uppercase with accent underline** — editorial style heading treatment
- Section title in small caps with colored underline accent (theme color)
- Clear distinction from Classic template's centered + border-bottom style

### Overall Spacing
- **Uniform spacing throughout** — same vertical gap between all sections
- Consistent, predictable rhythm throughout the document

### Aesthetic Direction
- **Clean minimal** — lots of white space, subtle colors, clean typography
- Professional and uncluttered
- More restrained than "bold accent" approach

### Claude's Discretion
- Exact pixel/tailwind values for spacing and typography sizing
- Specific underline thickness and offset
- Pill border width and color opacity
- Header card padding values
- Transition/hover states (if any for PDF)

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `ModernTemplate.tsx` — current implementation with header at lines 14-77, ModernHeader component
- `PDFSection` — shared section wrapper used by all sections
- `sectionVariant="modern"` prop — distinguishes modern from classic styling
- `createTw` utility — for tailwind class generation with custom theme

### Established Patterns
- Theme color usage: `themeColor` prop passed to template, used for bullets and accents
- Font family: configurable via `fontFamily` prop (default Roboto)
- Contact resolution: `resolveTemplateHeader()` utility handles contact parsing

### Integration Points
- Template registry: `templateRegistry.ts` likely registers ModernTemplate
- Section components accept `sectionVariant` prop for modern/classic differentiation
- Works with existing PDF rendering pipeline

</code_context>

<specifics>
## Specific Ideas

- No specific reference templates cited
- User wants clean, contemporary feel — inspired by modern SaaS product design
- Should feel distinct from Classic template while remaining professional

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within TPL-01 scope

</deferred>

---

*Phase: 110-modern-template-refinement*
*Context gathered: 2026-03-19*
