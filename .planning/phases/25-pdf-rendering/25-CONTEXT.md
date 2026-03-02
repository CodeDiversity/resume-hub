# Phase 25: PDF Rendering - Context

**Gathered:** 2026-03-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Render Work History section correctly in PDF output. Work History entries show company name, job title, dates, location, and selected bullets. Must match Resume Preview layout. This is about implementing the PDF rendering — the Work History data management is handled in previous phases.

</domain>

<decisions>
## Implementation Decisions

### Section label
- Use "Work History" as the section title
- This aligns with WorkHistorySelector naming convention

### Job entry layout
- Company name and job title on the same line
- Dates displayed on the right side of the line
- Location displayed below the title/company line
- Follows established pattern from Education and Training sections in PDF

### Bullet presentation
- Display bullets as indented bullet list under each job entry
- Use the existing bullet dot pattern from other sections
- Each bullet displays the linked bullet text from WorkHistorySelector associations

### Section visibility
- Work History section respects global section visibility toggle
- Consistent with how Projects, Skills, Education, and Training sections handle visibility

### Data integration
- Pass workHistory array to ResumePDF component from ResumeBuilder
- Each WorkHistory entry includes its linked bullets

### Claude's Discretion
- Exact spacing and typography (follow existing PDF styles)
- How to handle jobs with no linked bullets (show job info only)
- Date formatting details (already uses formatDate utility)

</decisions>

<specifics>
## Specific Ideas

No specific references from user — using standard resume best practices:
- Work history typically appears after header, before or after projects
- Clean, scannable layout with clear job separation
- Dates in consistent format across all sections

</specifics>

\codebase_context
## Existing Code Insights

### Reusable Assets
- ResumePDF.tsx: Existing PDF component using @react-pdf/renderer
- WorkHistorySelector: Manages work history with linked bullets
- formatDate utility: Already used in PDF for other sections
- Existing styles for sections, bullets, headers in ResumePDF

### Established Patterns
- Section rendering pattern: Filter by visible, render with title + content
- Education/Training layout: Header row with dates on right, details below
- Bullet rendering: bulletDot + bulletText pattern

### Integration Points
- ResumeBuilder.tsx: Must pass workHistory prop to ResumePDF
- ResumePDF interface: Must add workHistory prop
- Section visibility: Already in sections array, just needs Work History check

</codebase_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 25-pdf-rendering*
*Context gathered: 2026-03-02*
