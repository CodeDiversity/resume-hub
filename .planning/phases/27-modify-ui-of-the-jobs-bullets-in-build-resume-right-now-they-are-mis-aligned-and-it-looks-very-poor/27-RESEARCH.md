# Phase 27: Modify UI of the Jobs/Bullets in Build Resume - Research

**Researched:** 2026-03-02
**Domain:** MUI Component Alignment / UI Polish
**Confidence:** HIGH

## Summary

Phase 27 focuses on fixing visual alignment issues in the WorkHistorySelector component within the Resume Builder. This is a UI polish task with locked decisions already documented in CONTEXT.md. The component currently uses MUI (v7.3.8) but has alignment problems in two areas: the accordion header (job title, company, dates) and the bullet list items. The fix requires using flexbox to center bullet text with checkboxes and applying consistent MUI spacing scale (0.5, 1, 2).

**Primary recommendation:** Apply flexbox alignment to ListItem + Checkbox combinations using MUI's sx prop, with consistent spacing from MUI's 8px base scale.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Use flexbox to perfectly center bullet text vertically with checkbox
- Consistent alignment across all bullet list items in Work History selector
- Use MUI's spacing scale (0.5, 1, 2) consistently
- 8px base unit for all margins and padding
- Typography hierarchy: subtitle2 (job title), body2 (company), caption (dates)
- Material Design style accordion with subtle border, light background on hover, clear expand icon

### Claude's Discretion
- Exact pixel values for flex alignment
- Specific spacing values within MUI scale
- Hover state colors and transitions
- Icon sizes and placement

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope

</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| N/A | No formal requirements defined yet - this is a UI polish phase | N/A |

**Note:** This phase has no formal requirement IDs as it focuses purely on visual alignment fixes.

</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material | 7.3.8 | UI component library | Already in use, provides Accordion, List, ListItem, Checkbox, Typography |
| @emotion/react | 11.14.0 | CSS-in-JS styling | Required by MUI, used via sx prop |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/icons-material | (existing) | Icons (ExpandMore, DragIndicator, Visibility) | Already integrated |
| @dnd-kit | (existing) | Drag-and-drop | Already integrated, not modified in this phase |

**No installation needed:** All required libraries are already in the project.

---

## Architecture Patterns

### Recommended Structure
This is a UI polish task - no structural changes needed. The WorkHistorySelector.tsx component exists at:
```
client/src/features/resumes/components/WorkHistorySelector.tsx
```

### Pattern 1: Flexbox Alignment for ListItem + Checkbox

**What:** Using flexbox to vertically center checkbox with adjacent text

**When to use:** When Checkbox and ListItemText need to be perfectly aligned

**Example:**
```typescript
// Current problematic code (lines 173-195):
<ListItem sx={{ px: 0, py: 0.25 }}>
  <Checkbox edge="start" size="small" sx={{ py: 0, my: 0 }} />
  <ListItemText primary={...} />
</ListItem>

// Fixed approach using flexbox:
<ListItem
  sx={{
    display: 'flex',
    alignItems: 'center',
    px: 0,
    py: 0.5,  // MUI spacing scale
  }}
>
  <Checkbox
    edge="start"
    size="small"
    sx={{ py: 0, my: 0 }}
  />
  <ListItemText
    primary={...}
    sx={{ my: 0 }} // Remove default vertical margin
  />
</ListItem>
```

### Pattern 2: Accordion Header Alignment

**What:** Properly spacing elements in accordion summary (drag handle, checkbox, text, chip, visibility button)

**When to use:** For job entry accordion with multiple aligned elements

**Example:**
```typescript
// Current code (lines 110-166) needs refinement for:
// - Consistent gap between elements (use 0.5, 1, 2 from MUI scale)
// - Proper vertical centering with flexbox
// - Chip and icon button positioning

<AccordionSummary
  expandIcon={<ExpandMoreIcon />}
  sx={{
    '& .MuiAccordionSummary-content': {
      display: 'flex',
      alignItems: 'center',
      gap: 1,  // MUI spacing - consistent with scale
      my: 0.5,
    },
  }}
>
```

### Pattern 3: MUI Typography Hierarchy

**What:** Using consistent typography variants for different text levels

**When to use:** Job title, company name, date display

**Implementation (already correct in code):**
```typescript
<Typography variant="subtitle2">Job Title</Typography>      // Bold, for job title
<Typography variant="body2" color="text.secondary">Company</Typography>  // Regular, for company
<Typography variant="caption" color="text.secondary">Date</Typography>   // Small, gray, for dates
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Vertical centering | Custom margin calculations | MUI flexbox (display: flex, alignItems: center) | More reliable, responsive |
| Spacing values | Hardcoded pixel values | MUI spacing scale (0.5=4px, 1=8px, 2=16px) | Consistent, responsive |
| Component styling | CSS files | MUI sx prop | Already in use, consistent |

**Key insight:** The project already uses MUI extensively. The fix is purely CSS/styling changes, not new functionality.

---

## Common Pitfalls

### Pitfall 1: Checkbox Vertical Misalignment
**What goes wrong:** Checkbox and text appear vertically off-center
**Why it happens:** Default ListItemText has margin that conflicts with Checkbox
**How to avoid:** Use `display: flex, alignItems: 'center'` on ListItem, and `my: 0` on ListItemText to remove default margins
**Warning signs:** Text appears higher or lower than checkbox center

### Pitfall 2: Inconsistent Spacing
**What goes wrong:** Some elements use 4px, others 8px, others random values
**Why it happens:** Not using MUI spacing scale consistently
**How to avoid:** Use only MUI scale values: 0.5, 1, 1.5, 2, 2.5, 3 (multiples of 8px)
**Warning signs:** Visual inconsistency between similar elements

### Pitfall 3: Accordion Summary Overflow
**What goes wrong:** Long job titles overflow or truncate incorrectly
**Why it happens:** Missing `minWidth: 0` on flex container
**How to avoid:** Add `minWidth: 0` to flex container Box (already present at line 141)
**Warning signs:** Title doesn't truncate with ellipsis when expected

---

## Code Examples

### Fixing Bullet List Alignment (Target: lines 173-195)

```typescript
// Recommended fix for bullet list items
<List dense disablePadding sx={{ pl: 1 }}>
  {job.bullets?.map((bullet: Bullet) => (
    <ListItem
      key={bullet.id}
      sx={{
        display: 'flex',
        alignItems: 'center',  // Key: vertical centering
        px: 0,
        py: 0.5,  // MUI spacing scale (4px)
      }}
    >
      <Checkbox
        edge="start"
        checked={selectedBulletIds.includes(bullet.id)}
        onChange={() => onBulletToggle(bullet.id)}
        size="small"
        sx={{ py: 0, my: 0 }}
      />
      <ListItemText
        primary={
          <Typography variant="body2">
            {truncateText(bullet.text, 100)}
          </Typography>
        }
        sx={{ my: 0 }}  // Remove default margin
      />
    </ListItem>
  ))}
</List>
```

### Fixing Accordion Header (Target: lines 110-166)

```typescript
// Recommended refinements for accordion summary
<AccordionSummary
  expandIcon={<ExpandMoreIcon />}
  sx={{
    '& .MuiAccordionSummary-content': {
      display: 'flex',
      alignItems: 'center',
      gap: 1,  // MUI spacing: 8px
      my: 0.5,
    },
  }}
>
  {/* Drag handle - consistent size */}
  <IconButton
    size="small"
    {...attributes}
    {...listeners}
    sx={{ cursor: 'grab', mr: 0.5 }}
    onClick={(e) => e.stopPropagation()}
  >
    <DragIndicatorIcon fontSize="small" />
  </IconButton>

  {/* Checkbox - reduced padding */}
  <Checkbox
    checked={isSelected}
    indeterminate={isPartial}
    onClick={(e) => {
      e.stopPropagation();
      onJobToggle();
    }}
    size="small"
    sx={{ py: 0, my: 0 }}
  />

  {/* Text container with proper truncation */}
  <Box sx={{ flex: 1, minWidth: 0 }}>
    <Typography variant="subtitle2" noWrap>
      {job.title}
    </Typography>
    <Typography variant="body2" color="text.secondary" noWrap>
      {job.company}
    </Typography>
    <Typography variant="caption" color="text.secondary">
      {formatDateRange(job.startDate, job.endDate)}
    </Typography>
  </Box>

  {/* Chip and visibility toggle */}
  <Chip
    label={`${bulletCount} bullets`}
    size="small"
    variant="outlined"
    sx={{ ml: 1 }}
  />
  <IconButton
    size="small"
    onClick={onToggleVisibility}
    sx={{ ml: 0.5 }}
  >
    {isHidden ? <VisibilityOffIcon /> : <VisibilityIcon />}
  </IconButton>
</AccordionSummary>
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom CSS classes | MUI sx prop | Project inception | Consistent styling system |
| Pixel values | MUI spacing scale | MUI adoption | Responsive, consistent spacing |
| Default ListItem | Custom flex alignment | This phase | Fixes misalignment |

**No deprecation concerns:** MUI v7 is current, no changes to sx prop or spacing system announced.

---

## Open Questions

1. **Hover state colors**
   - What we know: CONTEXT.md specifies "subtle border, light background on hover"
   - What's unclear: Exact color values for hover state
   - Recommendation: Use MUI's built-in hover states via `&:hover` in sx prop, or use `color="action"` for icons

2. **Specific pixel values for flex alignment**
   - What we know: Use flexbox with alignItems: 'center'
   - What's unclear: Exact px values not specified (marked as Claude's discretion)
   - Recommendation: Use MUI spacing scale (0.5=4px, 1=8px) which provides pixel values aligned to 8px grid

---

## Validation Architecture

**Note:** This is a UI polish phase with no new functionality. No automated testing is required. Visual verification should be performed manually.

### Manual Verification Checklist
- [ ] Bullet text is vertically centered with checkbox
- [ ] All bullet items have consistent spacing
- [ ] Accordion header elements are properly aligned
- [ ] Job title uses subtitle2, company uses body2, dates use caption
- [ ] Typography hierarchy is visually distinct
- [ ] Spacing uses MUI scale consistently (0.5, 1, 2)
- [ ] Hover states work correctly on accordion and buttons
- [ ] Long text truncates properly with ellipsis

---

## Sources

### Primary (HIGH confidence)
- WorkHistorySelector.tsx - Current implementation (lines 110-195)
- MUI v7.3.8 - Already in use in project
- CONTEXT.md - Locked decisions from /gsd:discuss-phase

### Secondary (MEDIUM confidence)
- MUI System - Spacing: 8px base unit
- MUI Components - Accordion, List, ListItem documentation

### Tertiary (LOW confidence)
- None required - straightforward UI polish task

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Already in use (MUI v7.3.8)
- Architecture: HIGH - Pattern is well-established in project
- Pitfalls: HIGH - Common MUI alignment issues with known solutions

**Research date:** 2026-03-02
**Valid until:** 90 days - MUI v7 stable, no changes expected to spacing system
