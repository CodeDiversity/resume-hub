# Phase 20: Section Management - Research

**Researched:** 2026-03-01
**Domain:** PDF generation with resume sections, drag-drop reordering, visibility toggles
**Confidence:** HIGH

## Summary

Phase 20: Section Management requires integrating Projects, Skills, Education, and Training sections into the PDF export (SECT-01), ensuring drag-drop reordering works properly (SECT-02), and implementing visibility toggles per resume (SECT-03). The good news is that drag-drop reordering is already implemented in the codebase using @dnd-kit. The main work involves extending the ResumePDF component to include the four section types and adding visibility toggle functionality to the section data model and UI.

**Primary recommendation:** Extend Resume.sections JSON to include visibility flag, update ResumePDF to render Projects/Education/Training sections, and enhance the ResumeBuilder UI with visibility toggles.

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SECT-01 | Resume sections appear in PDF export | ResumePDF.tsx currently only renders bullet sections; needs to fetch and render Projects, Skills, Education, Training data |
| SECT-02 | User can reorder resume sections via drag-drop | Already implemented in ResumeBuilder.tsx using @dnd-kit/core and @dnd-kit/sortable |
| SECT-03 | User can show/hide sections per resume using visibility toggle | Need to extend section data model with `visible: boolean` flag and add toggle UI to ResumeBuilder |
</phase_requirements>

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @react-pdf/renderer | 4.x | PDF generation | Industry standard for React-based PDF generation |
| @dnd-kit/core | 6.x | Drag and drop | Already installed and used in ResumeBuilder |
| @dnd-kit/sortable | 10.x | Sortable lists | Already installed and used in ResumeBuilder |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/material | 7.x | UI components | Switch components for visibility toggles |
| @tanstack/react-query | 5.x | Data fetching | Fetch Projects, Skills, Education, Training for PDF |

---

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/
├── components/
│   ├── ResumeBuilder.tsx      # Already has drag-drop, needs visibility toggles
│   ├── ResumePDF.tsx           # Needs to include Projects/Skills/Education/Training
│   ├── SectionList.tsx         # NEW: List sections with visibility toggles
│   └── SectionItem.tsx         # NEW: Individual section with toggle
```

### Pattern 1: Extended Section Data Model
The existing Resume.sections JSON needs to be extended:

```typescript
// Current structure
type Section = { title: string; bulletIds: string[] };

// Extended structure (for Phase 20)
type ResumeSection =
  | { type: 'experience'; title: string; bulletIds: string[]; visible: boolean }
  | { type: 'projects'; visible: boolean }
  | { type: 'skills'; visible: boolean }
  | { type: 'education'; visible: boolean }
  | { type: 'training'; visible: boolean };
```

**Why:** This allows granular control over each section's visibility while maintaining backward compatibility with existing resumes.

### Pattern 2: PDF Section Rendering
The ResumePDF component needs to fetch and render data from multiple sources:

```typescript
// In ResumePDF.tsx
interface ResumePDFProps {
  name: string;
  job?: Job;
  bullets: Bullet[];
  sections: Array<{ title: string; bulletIds: string[]; visible?: boolean; type?: string }>;
  projects?: Project[];      // NEW
  skills?: Skill[];          // NEW
  education?: Education[];   // NEW
  training?: Training[];    // NEW (after Phase 19)
}
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| PDF generation | Custom PDF library | @react-pdf/renderer | Already installed, handles page breaks, streaming, download |
| Drag-drop | Custom drag-drop | @dnd-kit | Already installed, accessible, touch-friendly |
| Section reordering | Custom array manipulation | @dnd-kit/sortable + arrayMove | Already implemented in ResumeBuilder |

---

## Common Pitfalls

### Pitfall 1: PDF Page Overflow
**What goes wrong:** Too many sections cause PDF content to overflow pages
**Why it happens:** @react-pdf/renderer doesn't auto-paginate content within a View
**How to avoid:** Use `<Page>`, `<View>` correctly and consider content length estimation
**Warning signs:** Content cuts off at bottom of PDF page

### Pitfall 2: Data Fetching in PDF Generation
**What goes wrong:** PDF generation hangs or fails when data isn't loaded
**Why it happens:** ResumePDF is a React component that needs data passed as props
**How to avoid:** Fetch all required data before calling pdf(), pass as props (current pattern is correct)
**Warning signs:** "Cannot read property of undefined" in PDF generation

### Pitfall 3: Section Visibility Persistence
**What goes wrong:** Visibility toggles don't persist after page refresh
**Why it happens:** Visibility state only stored in React state, not in Resume.sections JSON
**How to avoid:** Save visibility to backend via Resume.sections JSON field
**Warning signs:** Visibility resets when navigating away

---

## Code Examples

### Current Drag-Drop Implementation (Already Working)
Source: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/ResumeBuilder.tsx`

```typescript
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensors, useSensor } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// In component:
const sensors = useSensors(
  useSensor(PointerSensor),
  useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
);

const handleSectionDragEnd = (event: DragEndEvent) => {
  const { active, over } = event;
  if (over && active.id !== over.id) {
    const oldIndex = sections.findIndex((_, i) => `section-${i}` === active.id);
    const newIndex = sections.findIndex((_, i) => `section-${i}` === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      setSections((prev) => arrayMove(prev, oldIndex, newIndex));
    }
  }
};
```

### Current PDF Export (Needs Extension)
Source: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/ResumePDF.tsx`

```typescript
// Current - only renders bullet sections
{sections.map((section) => {
  const sectionBullets = section.bulletIds.map((id) => bulletMap.get(id)).filter(Boolean);
  if (sectionBullets.length === 0) return null;
  return (
    <View key={index} style={styles.section}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      {sectionBullets.map((bullet) => (
        <View key={bullet.id} style={styles.bullet}>
          <Text style={styles.bulletDot}>-</Text>
          <Text style={styles.bulletText}>{bullet.text}</Text>
        </View>
      ))}
    </View>
  );
})}
```

### Visibility Toggle Implementation (NEW)
```typescript
// In ResumeBuilder.tsx - Section with visibility toggle
<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
  <IconButton {...attributes} {...listeners}>
    <DragIndicatorIcon />
  </IconButton>
  <Typography sx={{ flex: 1 }}>{section.title}</Typography>
  <Switch
    checked={section.visible !== false}
    onChange={() => handleToggleVisibility(index)}
    size="small"
  />
</Box>
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Sections as simple array | Sections with type + visibility | Phase 20 | Enables per-section visibility control |
| PDF only with bullets | PDF with Projects/Skills/Education/Training | Phase 20 | Full resume export capability |
| Hardcoded sections | Dynamic section configuration | Phase 20 | Flexibility for different resume layouts |

**Deprecated/outdated:**
- Hardcoded "Experience/Projects/Skills" sections - replaced by dynamic section configuration

---

## Open Questions

1. **Training Data Availability**
   - What we know: Phase 19 (Training Section) is planned but not implemented
   - What's unclear: Whether Training CRUD will be complete before Phase 20 implementation
   - Recommendation: Plan Phase 20 to work with or without Training data (graceful fallback)

2. **Section Content vs. Standalone Data**
   - What we know: Projects, Skills, Education are stored as separate models linked to User
   - What's unclear: Should sections reference the standalone data or have their own copies?
   - Recommendation: Reference standalone data for consistency (single source of truth)

3. **Default Section Visibility**
   - What we know: New resumes should include all sections by default
   - What's unclear: How to handle existing resumes without visibility flags
   - Recommendation: Default to `visible: true` for missing flags (backward compatible)

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (current project test setup) |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test -- --run` |
| Full suite command | `npm run test -- --run --coverage` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|---------------|
| SECT-01 | All sections appear in PDF | Integration | Render PDF, check sections exist | Need to create |
| SECT-02 | Drag-drop reordering works | Unit | Simulate drag-end, verify array order | Existing - ResumeBuilder.test.tsx (if exists) |
| SECT-03 | Visibility toggles persist | Integration | Toggle, save, reload, verify state | Need to create |

### Sampling Rate
- **Per task commit:** `npm run test -- --run --filter="resume"`
- **Per wave merge:** Full test suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/resumes/__tests__/ResumePDF.test.tsx` — covers SECT-01
- [ ] `client/src/features/resumes/__tests__/SectionVisibility.test.tsx` — covers SECT-03
- [ ] Framework install: Already configured (Vitest)

---

## Sources

### Primary (HIGH confidence)
- ResumeBuilder.tsx — Current drag-drop implementation with @dnd-kit
- ResumePDF.tsx — Current PDF generation with @react-pdf/renderer
- STACK.md — Standard libraries: @dnd-kit/core, @react-pdf/renderer, MUI Switch

### Secondary (MEDIUM confidence)
- @dnd-kit documentation — https://docs.dndkit.com
- @react-pdf/renderer documentation — https://react-pdf.org

### Tertiary (LOW confidence)
- None required — existing codebase patterns are clear

---

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - All required libraries already installed and in use
- Architecture: HIGH - Existing patterns in ResumeBuilder and ResumePDF clearly guide implementation
- Pitfalls: MEDIUM - PDF overflow is a known issue but manageable with proper View/Page structure

**Research date:** 2026-03-01
**Valid until:** 2026-04-01 (30 days - library APIs are stable)
