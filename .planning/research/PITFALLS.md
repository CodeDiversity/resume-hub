# Domain Pitfalls: Work History Integration to Resume Builder

**Domain:** Adding Work History selection to existing Resume Builder
**Project:** Resume Hub v2.1
**Researched:** 2026-03-02
**Confidence:** MEDIUM (codebase analysis + domain expertise, web search unavailable)

---

## Overview

This document identifies pitfalls specific to integrating Work History selection into an existing Resume Builder. The key challenge is that the current architecture stores resume sections as flat bullet lists, while Work History requires a hierarchical structure (company > title > dates > bullets per job).

---

## Critical Pitfalls

### Pitfall 1: Section Data Structure Mismatch

**What goes wrong:**
The current Resume model stores sections as JSON:
```typescript
{ title: string; bulletIds: string[]; visible?: boolean }
```

Work History requires a nested structure per job entry:
```typescript
{
  title: string;  // e.g., "Experience"
  visible: boolean;
  entries: Array<{
    workHistoryId: string;
    bulletIds: string[];  // bullets selected for THIS job
  }>
}
```

**Why it happens:**
The current schema assumes a flat bullet list per section. Work History is fundamentally different - each job can have its own set of bullets, and jobs themselves are selectable.

**Consequences:**
- Cannot simply add Work History to sections array without schema change
- PDF rendering needs to handle two different section types (flat bullets vs job entries)
- Backend needs to store different data structure

**Prevention:**
Define the new section structure before implementation:
```typescript
type Section =
  | { type: 'bullets'; title: string; bulletIds: string[]; visible?: boolean }
  | { type: 'workHistory'; title: string; entries: WorkHistoryEntry[]; visible?: boolean };

interface WorkHistoryEntry {
  workHistoryId: string;
  bulletIds: string[];
}
```

**Detection:**
- Unit tests fail when rendering mixed section types
- PDF output shows wrong data structure
- Resume save/load produces unexpected results

**Phase to address:** Phase 1 - Schema & Data Model

---

### Pitfall 2: Orphaned Resume References After Work History Delete

**What goes wrong:**
When a user deletes a WorkHistory entry that is referenced in a saved Resume, the resume still holds the old workHistoryId. The PDF may render with missing data or throw errors.

**Why it happens:**
- No foreign key relationship between Resume sections and WorkHistory
- Resume sections stored as JSON without referential integrity
- Delete operation on WorkHistory doesn't cascade or clean up resume references

**Consequences:**
- PDF export fails for resumes with deleted work history
- User sees empty company entries in resume
- Data inconsistency between WorkHistory table and Resume.sections

**Prevention:**
1. **Soft delete** WorkHistory records instead of hard delete
2. **Add validation** on resume load - flag resumes with invalid workHistoryIds
3. **Migration script** to clean up orphaned references when loading resumes
4. **Warning dialog** before delete: "This work history is used in X resumes. Deleting it will remove it from those resumes."

**Detection:**
- Resume load logs warnings about missing workHistoryId
- PDF render shows "[Deleted Job]" placeholder

**Phase to address:** Phase 2 - Delete Handling & Data Integrity

---

### Pitfall 3: Bullet Selection UX Confusion

**What goes wrong:**
Users already have two ways to select bullets:
1. Global bullet library selection (current)
2. Job-bullet association in Work History

When adding Work History to resume, users may be confused about which bullets to select - do they select from the global library or from job-linked bullets?

**Why it happens:**
- Two overlapping selection mechanisms exist
- No clear indication which bullets appear where in the final resume
- Auto-distribution logic (lines 253-264 in ResumeBuilder.tsx) may interfere with job-specific selections

**Consequences:**
- Users select bullets globally but expect them under specific jobs
- Duplicate bullets appear in resume (global + job-specific)
- UX friction leads to abandoned resumes

**Prevention:**
1. **Unified selection UI** - show bullets grouped by job in the selector
2. **Clear indication** - highlight which bullets are linked to which job
3. **Disable auto-distribution** when Work History section is enabled
4. **Migration path** - convert existing global bullet selections to job-specific on first use

**Detection:**
- Users report bullets appearing in wrong sections
- Support tickets about duplicate bullets

**Phase to address:** Phase 1 - UX Design & Phase 3 - Integration

---

### Pitfall 4: PDF Rendering for Hierarchical Work History

**What goes wrong:**
The current ResumePDF component (lines 227-348) iterates over sections and renders bullets linearly. Work History requires:
- Company name + title + dates as header
- Bullets nested under each job entry

**Why it happens:**
- PDF component wasn't designed for nested job entries
- Current loop assumes flat bullet array per section

**Consequences:**
- Work History section doesn't render correctly in PDF
- Missing company names, dates, or wrong bullet grouping

**Prevention:**
Add Work History rendering to ResumePDF before implementation:
```typescript
// Inside the sections map
if (section.title === 'Experience' && section.type === 'workHistory') {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Experience</Text>
      {section.entries.map((entry) => {
        const workHistory = workHistoryMap.get(entry.workHistoryId);
        if (!workHistory) return null;
        return (
          <View key={entry.workHistoryId} style={styles.jobEntry}>
            <View style={styles.jobHeader}>
              <Text style={styles.jobTitle}>{workHistory.title}</Text>
              <Text style={styles.jobDate}>...</Text>
            </View>
            <Text style={styles.jobCompany}>{workHistory.company}</Text>
            {entry.bulletIds.map(...) }
          </View>
        );
      })}
    </View>
  );
}
```

**Detection:**
- PDF preview shows wrong format for Work History
- Missing company/location/date fields

**Phase to address:** Phase 2 - PDF Integration

---

## Moderate Pitfalls

### Pitfall 5: Backward Compatibility with Existing Resumes

**What goes wrong:**
Existing resumes have sections with flat bullet arrays. After adding Work History support, loading these old resumes may break or show unexpected behavior.

**Why it happens:**
- Old sections lack `type` field to distinguish bullet sections from work history sections
- Default initialization assumes flat structure

**Consequences:**
- Existing resumes fail to load correctly
- Users lose access to previously saved resumes

**Prevention:**
1. Add type field with migration logic:
```typescript
const sections = oldResume.sections.map(s => ({
  ...s,
  type: (s as any).type || 'bullets'  // default to bullets for old data
}));
```
2. Version the schema in Resume model
3. Run migration on first load

**Phase to address:** Phase 1 - Data Migration

---

### Pitfall 6: Work History API Not Integrated into Resume Builder

**What goes wrong:**
WorkHistory has its own service (`/client/src/services/workHistory.ts`) but ResumeBuilder doesn't fetch or use WorkHistory data. Adding Work History selection requires API integration that doesn't exist yet.

**Why it happens:**
- Work History was built as standalone feature in v2.0
- No API endpoint to fetch work history for resume context
- Missing RTK Query hook for work history in resume context

**Consequences:**
- Cannot select Work History entries in UI
- PDF has no work history data to render

**Prevention:**
1. Create work history API hook: `useGetWorkHistoryQuery()`
2. Add work history fetch to ResumeBuilder useEffect
3. Pass workHistory data to ResumePDF component

**Phase to address:** Phase 1 - API Integration

---

### Pitfall 7: Resume Preview Component Mismatch

**What goes wrong:**
ResumePreview.tsx shows the same sections as ResumePDF but may not handle Work History structure, causing preview to differ from exported PDF.

**Why it happens:**
- ResumePreview was built for flat bullet sections
- Two separate rendering implementations (preview vs PDF)

**Consequences:**
- User sees different output in preview vs PDF export
- Confusing user experience

**Prevention:**
- Update ResumePreview to match ResumePDF Work History handling
- Or extract shared rendering logic to ensure consistency

**Phase to address:** Phase 2 - Preview & Export Consistency

---

## Minor Pitfalls

### Pitfall 8: Missing Work History Fields in PDF

**What goes wrong:**
WorkHistory model has fields (location, description) that may not render in PDF, making resume look incomplete.

**Prevention:**
Add location and description to Work History PDF styles and rendering.

### Pitfall 9: Date Format Inconsistency

**What goes wrong:**
Work History dates may render differently than other sections due to different date handling.

**Prevention:**
Use existing `formatDate` utility consistently across all sections.

### Pitfall 10: Empty Work History Section Handling

**What goes wrong:**
If user adds Work History section but selects no jobs, PDF may show empty section or error.

**Prevention:**
Add guard: `if (section.entries.length === 0) return null;`

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Phase 1: Schema & Data Model | Pitfall 1, 5 | Define section types upfront, add migration |
| Phase 1: API Integration | Pitfall 6 | Add work history query hook early |
| Phase 1: UX Design | Pitfall 3 | Design unified bullet selection before coding |
| Phase 2: Delete Handling | Pitfall 2 | Implement soft delete or cleanup validation |
| Phase 2: PDF Integration | Pitfall 4 | Add Work History rendering to PDF first |
| Phase 2: Preview Consistency | Pitfall 7 | Update ResumePreview in same phase as PDF |
| Phase 3: Full Integration | Pitfall 3 | Test end-to-end with real data |

---

## Integration Checklist

Before completing Work History integration:

- [ ] Section data structure supports both bullet and work history types
- [ ] Resume model handles backward compatibility
- [ ] Work History API integrated into ResumeBuilder
- [ ] Work History section renders correctly in PDF
- [ ] Resume Preview matches PDF output
- [ ] Delete Work History shows usage warning
- [ ] Orphaned references handled gracefully
- [ ] Bullet selection UX is clear and unified

---

## Sources

- Codebase analysis: ResumeBuilder.tsx, ResumePDF.tsx, schema.prisma
- Resume model: server/src/resumes/resumes.service.ts
- Work History service: client/src/services/workHistory.ts
