# Phase 27: modify UI of the jobs/bullets in build resume, right now they are mis aligned and it looks very poor - Context

**Gathered:** 2026-03-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix visual alignment issues in the Work History section selector and bullet list within the Resume Builder. This is a UI polish phase focused on making the existing components look properly aligned and professional. No new functionality — just visual fixes.

</domain>

<decisions>
## Implementation Decisions

### Checkbox alignment
- Use flexbox to perfectly center bullet text vertically with checkbox
- Consistent alignment across all bullet list items in Work History selector

### Spacing consistency
- Use MUI's spacing scale (0.5, 1, 2) consistently
- 8px base unit for all margins and padding

### Typography hierarchy
- Standard three-tier hierarchy:
  - Job title: subtitle2 (bold)
  - Company: body2 (regular)
  - Dates: caption (gray)

### Accordion styling
- Material Design style
- Subtle border, light background on hover
- Clear expand icon
- Modern Material appearance

### Claude's Discretion
- Exact pixel values for flex alignment
- Specific spacing values within MUI scale
- Hover state colors and transitions
- Icon sizes and placement

</decisions>

<specifics>
## Specific Ideas

- "The jobs/bullets in build resume are mis aligned and it looks very poor"
- Focus on WorkHistorySelector.tsx component
- Fix alignment in bullet list (lines 173-195)
- Fix alignment in accordion header (lines 110-166)

</specifics>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- MUI components: Accordion, List, ListItem, Checkbox, Typography, Box
- SortableJobAccordion component already exists in WorkHistorySelector.tsx
- @dnd-kit for drag-and-drop already integrated

### Established Patterns
- MUI sx prop for styling throughout
- Typography variants: subtitle2, body2, caption
- Chip component for bullet count display

### Integration Points
- WorkHistorySelector.tsx is used in ResumeBuilder.tsx (lines 349-353)
- No API changes needed — pure UI component updates

</codebase_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 27-modify-ui-of-the-jobs-bullets-in-build-resume*
*Context gathered: 2026-03-02*
