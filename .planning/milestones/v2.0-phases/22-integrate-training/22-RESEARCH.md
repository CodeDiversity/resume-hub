# Phase 22: Integrate Training in Resume Builder - Research

**Researched:** 2026-03-01
**Domain:** React PDF generation, MUI component patterns, React state management
**Confidence:** HIGH

## Summary

Phase 22 integrates the Training section (already implemented in Phase 19) into the Resume Builder. This is a gap closure phase that addresses two requirements: SECT-01 (sections appear in PDF export) and SECT-03 (show/hide sections per resume).

The project already has the pattern established for integrating sections - Projects, Skills, and Education are already wired into ResumePDF, ResumePreview, and ResumeBuilder. The implementation follows a consistent pattern:
1. Add type import to component
2. Add styles (for PDF) or use existing styles (for HTML preview)
3. Add data fetching in parent component
4. Add data to component props
5. Add conditional rendering based on section title
6. Add section to default sections list

**Primary recommendation:** Follow the existing pattern for Education section - it has the most similar data structure (course/training details with dates).

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SECT-01 | Resume sections appear in PDF export | ResumePDF.tsx already handles Projects, Skills, Education - Training needs same pattern |
| SECT-03 | User can show/hide sections per resume | Visibility toggle already exists in ResumeBuilder via Switch component |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @react-pdf/renderer | Latest | PDF generation | Used throughout project for ResumePDF |
| @mui/material | Latest | UI components | Material UI already used project-wide |
| @dnd-kit | Latest | Drag-drop reordering | Already implemented for sections in ResumeBuilder |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| React hooks (useState, useEffect) | Built-in | State management | Already used in ResumeBuilder |

### No Installation Needed
All required libraries are already installed in the project.

## Architecture Patterns

### Project Structure
```
client/src/
├── features/
│   └── resumes/
│       └── components/
│           ├── ResumeBuilder.tsx    # Main form with sections list
│           ├── ResumePDF.tsx         # PDF rendering with section data
│           └── ResumePreview.tsx     # HTML preview with section data
└── services/
    └── training.ts                   # Already exists - getTraining()
```

### Pattern: Adding Section to ResumePDF

The ResumePDF.tsx follows a consistent pattern for each section type:

1. Import the type
```typescript
import type { Training } from '../../../services/training';
```

2. Add to interface and props
```typescript
interface ResumePDFProps {
  // ... existing props
  training?: Training[];
}
```

3. Check if section exists in visible sections
```typescript
const hasTrainingSection = visibleSections.some((s) => s.title === 'Training');
```

4. Render section conditionally
```typescript
if (section.title === 'Training' && hasTrainingSection && training.length > 0) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Training</Text>
      {training.map((t) => (
        <View key={t.id} style={styles.trainingItem}>
          {/* Render training data */}
        </View>
      ))}
    </View>
  );
}
```

### Pattern: Adding Section to ResumeBuilder

1. Import service and type
```typescript
import { getTraining } from '../../../services/training';
import type { Training } from '../../../services/training';
```

2. Add state for training data
```typescript
const [training, setTraining] = useState<Training[]>([]);
```

3. Fetch data in useEffect
```typescript
const trainingData = await getTraining();
setTraining(trainingData);
```

4. Pass to child components
```typescript
<ResumePDF
  // ... existing props
  training={training}
/>
```

5. Add to default sections
```typescript
const defaultSections = [
  { title: 'Experience', bulletIds: [], visible: true },
  { title: 'Projects', bulletIds: [], visible: true },
  { title: 'Skills', bulletIds: [], visible: true },
  { title: 'Education', bulletIds: [], visible: true },
  { title: 'Training', bulletIds: [], visible: true },  // NEW
];
```

### Pattern: Section Visibility Toggle

The visibility toggle is already implemented in ResumeBuilder via the Switch component in SortableSection. When a user toggles the switch:
- The section's `visible` property is toggled in state
- The section is filtered out in ResumePDF and ResumePreview via `visibleSections`
- The change is persisted when saving the resume

### Drag-Drop Reordering

Implemented using @dnd-kit:
- SortableContext wraps section items
- handleSectionDragEnd uses arrayMove to reorder
- Works for all sections including the new Training section automatically

## Common Pitfalls

### Pitfall 1: Forgetting to Add Training to Default Sections
**What goes wrong:** Training section doesn't appear in the section list for new resumes
**Why it happens:** Only Experience, Projects, Skills, Education are in the default sections array
**How to avoid:** Add Training to the default sections array in ResumeBuilder.tsx initial state

### Pitfall 2: Forgetting Section Check in Both Preview and PDF
**What goes wrong:** Training appears in PDF but not in preview, or vice versa
**Why it happens:** Each component has its own hasXxxSection check
**How to avoid:** Update both ResumePDF.tsx and ResumePreview.tsx

### Pitfall 3: Missing Type Import Causes TypeScript Error
**What goes wrong:** Build fails with "Cannot find name 'Training'"
**Why it happens:** Training type not imported
**How to avoid:** Import Training type from '../../../services/training' in each component

## Code Examples

### Training Type (Already Exists)
```typescript
// client/src/services/training.ts
export interface Training {
  id: string;
  courseName: string;
  provider: string;
  startDate: string;
  endDate: string | null;
  credential?: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}
```

### PDF Styles for Training (Similar to Education)
```typescript
// Add to ResumePDF.tsx styles
trainingItem: {
  marginBottom: 8,
},
trainingHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 2,
},
trainingCourse: {
  fontSize: 12,
  fontWeight: 'bold',
},
trainingDate: {
  fontSize: 10,
  color: '#666',
},
trainingProvider: {
  fontSize: 10,
  color: '#444',
},
trainingCredential: {
  fontSize: 10,
  color: '#666',
},
```

### ResumePreview Training Section (Similar to Education)
```typescript
// In ResumePreview.tsx render function
if (section.title === 'Training' && hasTrainingSection && training.length > 0) {
  return (
    <Box key={index} sx={{ mb: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 600, borderBottom: '2px solid #333', pb: 0.5, mb: 1.5 }}>
        Training
      </Typography>
      {training.map((t) => (
        <Box key={t.id} sx={{ mb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {t.courseName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatDate(t.startDate)} - {t.endDate ? formatDate(t.endDate) : 'Present'}
            </Typography>
          </Box>
          <Typography variant="body2">
            {t.provider}
            {t.credential && ` | Credential: ${t.credential}`}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
```

## Open Questions

1. **Should Training be positioned before or after Education?**
   - What we know: Both are similar "qualifications" type sections
   - What's unclear: User preference for ordering
   - Recommendation: Add as last section by default (after Education) - users can drag to reorder

2. **What happens to existing resumes after this update?**
   - What we know: Existing resumes won't have Training in their sections array
   - What's unclear: Whether to auto-add Training to existing resumes
   - Recommendation: Leave existing resumes unchanged - users can add Training section manually via the UI

## Sources

### Primary (HIGH confidence)
- Existing code in client/src/features/resumes/components/ResumePDF.tsx
- Existing code in client/src/features/resumes/components/ResumePreview.tsx
- Existing code in client/src/features/resumes/components/ResumeBuilder.tsx
- Existing code in client/src/services/training.ts

### Secondary (MEDIUM confidence)
- @react-pdf/renderer documentation for PDF component patterns

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries already in use
- Architecture: HIGH - Clear patterns from existing sections
- Pitfalls: HIGH - Identified from existing code review

**Research date:** 2026-03-01
**Valid until:** 90 days - Stack is stable, patterns are well-established
