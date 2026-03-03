# Phase 23: Work History Selection - Research

**Researched:** 2026-03-02
**Domain:** React UI components, MUI Accordion patterns, data integration with existing resume builder
**Confidence:** HIGH

## Summary

Phase 23 implements Work History selection in the Resume Builder, allowing users to select which jobs and bullets to include in their resume. The implementation leverages existing infrastructure: WorkHistoryService already provides jobs with linked bullets, ResumeBuilder already has bullet selection logic, and the selectedBullets field already stores bullet IDs.

The primary challenge is creating a new UI component (WorkHistorySelector) that displays work history entries in an accordion format with nested bullet checkboxes, then integrating it into the existing ResumeBuilder layout. The existing BulletSelector filters bullets by job - this phase inverts that pattern to show jobs as the primary grouping with bullets nested inside.

**Primary recommendation:** Create a new WorkHistorySelector component using MUI Accordion, integrate it into ResumeBuilder alongside or replacing the existing BulletSelector, and update the client-side workHistory.ts service to include bullets in the WorkHistory type.

---

<user_constraints>

## User Constraints (from CONTEXT.md)

### Locked Decisions
- Work History merges into the existing Experience section (replaces JBA-based Experience)
- Work history bullets appear in the same unified list as JBA bullets
- All work history entries are available for selection
- No fallback to JBA - if no work history exists, show "add work history" prompt
- Duplicate detection: warn user if same bullet ID exists in both Work History and JBA
- Accordion-style UI with nested checkboxes
- Click job header to expand/collapse
- Job header shows: checkbox, company name, job title, dates, bullet count badge
- Each bullet shows text only (truncated if long)
- Job-level checkbox toggles all bullets; individual bullets can override
- Jobs ordered by most recent first
- Full header style - all info visible in collapsed state
- Store bullet IDs in existing `selectedBullets` field (same as JBA bullets)
- Runtime lookup to determine which job each selected bullet belongs to
- If user deletes Work History entry with selected bullets: keep bullet IDs but show warning when editing resume

### Claude's Discretion
- "Combine work history and JBA bullets into one seamless Experience section"
- Warning should appear as alert when editing resume with orphaned bullets

### Deferred Ideas (OUT OF SCOPE)
- Drag-drop reordering of work history entries within the selector (Phase 24)
- PDF rendering of Work History section (Phase 25)
- Pre-select bullets based on Job Description analysis (v3.0)

</user_constraints>

---

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| WHSE-01 | Work History section appears as selectable option in Resume Builder | ResumeBuilder.tsx already has section management; need to add WorkHistorySelector component |
| WHSE-02 | User sees checkbox list of their existing Work History entries | WorkHistoryService.findAll() provides jobs with bullets; need UI component to display |
| WHSE-03 | User can expand a job entry to see linked bullets | MUI Accordion component provides expand/collapse functionality |
| WHSE-04 | User can select/deselect which bullets to include under each job | Nested checkbox state management in WorkHistorySelector |
| WHSE-05 | Selected work history entries persist with the resume | Use existing selectedBullets field in Resume; update client service to fetch work history bullets |

</phase_requirements>

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material | Latest | Accordion, Checkbox, Paper, Box, Typography | Already used in BulletSelector and throughout project |
| @dnd-kit | Latest | Drag-drop (future Phase 24) | Already used in ResumeBuilder for section reordering |
| React hooks | Built-in | useState, useEffect, useMemo, useCallback | Already used throughout components |

### Supporting (Existing)
| Library | Purpose | When to Use |
|---------|---------|-------------|
| workHistory.ts | Client service for fetching work history | Already exists - needs bullets in type |
| bullets.ts | Bullet type and service | Already exists |
| resumes.ts | Resume type with selectedBullets | Already exists |

### No Installation Needed
All required libraries are already installed in the project.

---

## Architecture Patterns

### Project Structure
```
client/src/
├── features/
│   └── resumes/
│       └── components/
│           ├── ResumeBuilder.tsx      # Main form - needs WorkHistorySelector integration
│           ├── BulletSelector.tsx     # Existing - filters bullets by job
│           ├── WorkHistorySelector.tsx # NEW - accordion UI for work history
│           ├── ResumePDF.tsx          # PDF rendering (Phase 25)
│           └── ResumePreview.tsx      # HTML preview (Phase 25)
└── services/
    ├── workHistory.ts                 # Needs update: add bullets to WorkHistory type
    ├── bullets.ts                     # Already exists
    └── resumes.ts                     # Already has selectedBullets field

server/src/
└── work-history/
    └── work-history.service.ts       # Already has findAll() with bullets include
```

### Pattern: WorkHistorySelector Component

The WorkHistorySelector displays work history entries in an accordion format:

```typescript
// client/src/features/resumes/components/WorkHistorySelector.tsx (NEW)

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { getWorkHistoryList } from '../../../services/workHistory';
import type { WorkHistory, Bullet } from '../../../services/workHistory';

interface WorkHistoryWithBullets extends WorkHistory {
  bullets: Bullet[];
}

interface WorkHistorySelectorProps {
  selectedBulletIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

export default function WorkHistorySelector({
  selectedBulletIds,
  onSelectionChange,
}: WorkHistorySelectorProps) {
  const [workHistory, setWorkHistory] = useState<WorkHistoryWithBullets[]>([]);

  useEffect(() => {
    // Fetch work history with bullets
    getWorkHistoryList().then(setWorkHistory);
  }, []);

  // Group bullets by work history entry
  // Handle job-level and bullet-level checkbox state
  // Return accordion with checkboxes
}
```

### Pattern: Integration with ResumeBuilder

```typescript
// In ResumeBuilder.tsx - adding work history state

import { getWorkHistoryList, type WorkHistory } from '../../../services/workHistory';

// Add state
const [workHistory, setWorkHistory] = useState<WorkHistory[]>([]);

// Fetch on mount
useEffect(() => {
  getWorkHistoryList().then(setWorkHistory);
}, []);

// When selecting bullets, merge JBA bullets with work history bullets
const allSelectedBullets = [...jbaBullets, ...workHistoryBullets];
```

### Pattern: Pre-select All Bullets for New Resume

```typescript
// In ResumeBuilder.tsx - initial selection logic

// When creating a new resume, pre-select all work history bullets
const handleNewResumeInit = async () => {
  const wh = await getWorkHistoryList();
  const allWHBullets = wh.flatMap((job) => job.bullets.map((b) => b.id));
  setSelectedBulletIds(allWHBullets);
};
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Accordion UI | Custom expand/collapse | MUI Accordion | Already used in project; accessible, tested |
| Date formatting | Custom date parsers | Existing formatDate utility | Project already has date utilities |
| Bullet selection state | Custom checkbox logic | Follow BulletSelector pattern | Consistent with existing UX |

---

## Common Pitfalls

### Pitfall 1: WorkHistory Type Missing Bullets
**What goes wrong:** Client service returns work history but bullets are undefined
**Why it happens:** Client WorkHistory type doesn't include bullets property
**How to avoid:** Update WorkHistory interface in workHistory.ts to include bullets array

### Pitfall 2: Forgetting to Include Bullets in Server Response
**What goes wrong:** Bullets array is empty even though linked bullets exist
**Why it happens:** Server findAll() needs to include bullets in the query
**How to avoid:** Already handled - WorkHistoryService.findAll() includes bullets

### Pitfall 3: Bullet ID Collision Between JBA and Work History
**What goes wrong:** Same bullet appears selected from both sources
**Why it happens:** Bullets can be linked to both Job and WorkHistory
**How to avoid:** Deduplicate bullet IDs when merging selections; show warning per CONTEXT.md

### Pitfall 4: Orphaned Bullets After Work History Delete
**What goes wrong:** Selected bullet IDs point to deleted work history entries
**Why it happens:** User deletes work history entry that had selected bullets
**How to avoid:** Runtime lookup to validate bullet IDs; show warning when orphaned

### Pitfall 5: Missing Default Sections Entry
**What goes wrong:** Work History section doesn't appear in section list
**Why it happens:** Forgetting to add to default sections array
**How to avoid:** Add Work History to default sections in ResumeBuilder.tsx

---

## Code Examples

### Updated WorkHistory Type (client/src/services/workHistory.ts)
```typescript
export interface WorkHistory {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate: string | null;
  location?: string;
  description?: string;
  userId: string;
  bullets?: {  // ADD THIS
    id: string;
    text: string;
    strength: number;
  }[];
  createdAt: string;
  updatedAt: string;
}
```

### Accordion Header with Checkbox (MUI Pattern)
```typescript
<Accordion>
  <AccordionSummary
    expandIcon={<ExpandMoreIcon />}
    sx={{ '& .MuiAccordionSummary-content': { alignItems: 'center' } }}
  >
    <Checkbox
      checked={allSelected}
      indeterminate={someSelected}
      onClick={(e) => e.stopPropagation()}
      onChange={() => handleJobToggle(job.id)}
    />
    <Box sx={{ ml: 1, flex: 1 }}>
      <Typography variant="subtitle1">{job.title}</Typography>
      <Typography variant="body2" color="text.secondary">
        {job.company} | {formatDate(job.startDate)} - {job.endDate ? formatDate(job.endDate) : 'Present'}
      </Typography>
    </Box>
    <Chip label={`${job.bullets?.length || 0} bullets`} size="small" sx={{ ml: 1 }} />
  </AccordionSummary>
  <AccordionDetails>
    <List>
      {job.bullets?.map((bullet) => (
        <ListItem key={bullet.id}>
          <ListItemIcon>
            <Checkbox
              checked={selectedBulletIds.includes(bullet.id)}
              onChange={() => handleBulletToggle(bullet.id)}
            />
          </ListItemIcon>
          <ListItemText primary={bullet.text} />
        </ListItem>
      ))}
    </List>
  </AccordionDetails>
</Accordion>
```

### Merging JBA and Work History Bullets
```typescript
// In ResumeBuilder - when loading bullets
const jbaBullets = bullets.filter((b) => selectedBulletIds.includes(b.id));

// Get work history bullets from selected IDs
const workHistoryBullets = workHistory
  .flatMap((wh) => wh.bullets || [])
  .filter((b) => selectedBulletIds.includes(b.id));

// Combine for display (deduplicated)
const allSelectedBullets = [...jbaBullets, ...workHistoryBullets];
// Use Map to deduplicate by ID
const uniqueBullets = Array.from(
  new Map([...jbaBullets, ...workHistoryBullets].map((b) => [b.id, b])).values()
);
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| JBA-only bullets | Work History + JBA unified | Phase 23 | Users can use either or both sources |
| Flat bullet list | Accordion with nested jobs | Phase 23 | Better UX for organizing bullets by job |

**Current state:** Work History integration is Phase 23, section management (drag-drop) is Phase 24, PDF rendering is Phase 25.

---

## Open Questions

1. **How to handle duplicate bullet IDs between JBA and Work History?**
   - What we know: Bullets can be linked to both a Job and a WorkHistory entry
   - What's unclear: Should we merge them seamlessly or warn the user?
   - Recommendation: Merge seamlessly for display, but warn user per CONTEXT.md

2. **Should Work History bullets replace or augment JBA bullets?**
   - What we know: CONTEXT.md says "unified list" and "no fallback to JBA"
   - What's unclear: Whether to show both sources simultaneously
   - Recommendation: Show both sources in the same unified list (all available bullets)

3. **How to handle empty work history state?**
   - What we know: CONTEXT.md says "show add work history prompt"
   - What's unclear: Should this link to Work History page or inline form?
   - Recommendation: Link to existing Work History management page

---

## Sources

### Primary (HIGH confidence)
- client/src/features/resumes/components/ResumeBuilder.tsx - Main integration point
- client/src/features/resumes/components/BulletSelector.tsx - Existing bullet selection pattern
- server/src/work-history/work-history.service.ts - Server-side data with bullets
- client/src/services/workHistory.ts - Client service (needs bullets field)
- client/src/services/bullets.ts - Bullet type definition

### Secondary (MEDIUM confidence)
- MUI Accordion component documentation
- Existing patterns from Phase 22 (Training integration)

---

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - All libraries already in project
- Architecture: HIGH - Clear patterns from existing code
- Pitfalls: HIGH - Identified from codebase review

**Research date:** 2026-03-02
**Valid until:** 90 days - Stack is stable
