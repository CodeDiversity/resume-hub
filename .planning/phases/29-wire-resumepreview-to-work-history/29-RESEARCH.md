# Phase 29: Wire ResumePreview to Work History - Research

**Researched:** 2026-03-02
**Domain:** React/TypeScript frontend integration
**Confidence:** HIGH

## Summary

Phase 29 aims to fix the integration between ResumePreview and Work History data to ensure selected bullets display correctly in both the Resume Preview modal and PDF output. Based on my code analysis, the ResumePreview component already has the `workHistory` prop defined and is being passed data from ResumeBuilder. However, there appears to be an issue with how bullets are filtered/displayed.

**Primary recommendation:** The implementation should verify that selected bullets from the Work History section's `bulletIds` array are properly filtered when rendering in ResumePreview and ResumePDF. The current code at line 291-292 of ResumePreview.tsx shows `const jobBullets = job.bullets || [];` which displays ALL bullets, not just selected ones.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PDFR-01 | Work History section renders in PDF output | Server includes bullets via Prisma `include`, ResumePDF has Work History rendering logic |
| PDFR-02 | Each job entry shows company name, job title, dates, location | ResumePreview lines 296-307 render all these fields |
| PDFR-03 | Selected bullets render under each job entry in PDF | Needs fix: current code shows all bullets, needs filtering by section.bulletIds |
| PDFR-04 | PDF output matches Resume Preview layout | Both components use similar rendering patterns |

## Current Implementation Analysis

### ResumePreview.tsx (lines 23-35)
```typescript
interface ResumePreviewProps {
  // ... other props
  workHistory?: WorkHistoryWithBullets[];
}
```
- WorkHistory prop already exists in interface
- Type is `WorkHistoryWithBullets[]` which includes bullets

### ResumeBuilder.tsx (lines 523-535)
```typescript
<ResumePreview
  open={previewOpen}
  onClose={() => setPreviewOpen(false)}
  name={name}
  job={selectedJob}
  bullets={selectedBullets}
  sections={sections}
  projects={projects}
  skills={skills}
  education={education}
  training={training}
  workHistory={workHistory}  // Already being passed
/>
```
- ResumePreview is already being passed `workHistory` prop

### Data Flow
1. Server's `GET /work-history` endpoint returns work history WITH bullets (via Prisma `include: { bullets: true }`)
2. Client's `getWorkHistoryList()` returns this data (though TypeScript type says `WorkHistory[]` - runtime has bullets)
3. ResumeBuilder stores in `workHistory` state
4. ResumePreview receives it via props
5. **Issue:** ResumePreview renders ALL bullets from each job, not filtered by selection

### The Bug (ResumePreview.tsx lines 289-315)
```typescript
{workHistory.map((job) => {
  // Show all bullets from the job - WorkHistorySelector already filters which jobs to include
  const jobBullets = job.bullets || [];  // BUG: Shows ALL bullets, not selected

  return (
    <Box key={job.id} sx={{ mb: 2 }}>
      // ... renders company, title, dates, location
      {jobBullets.map((bullet) => (  // Renders ALL bullets
        <Typography>• {bullet.text}</Typography>
      ))}
    </Box>
  );
})}
```

The comment claims filtering happens upstream, but the code doesn't filter. The Work History section in `sections` array has `bulletIds` that should be used to filter.

## Fix Required

The Work History section in ResumePreview needs to:
1. Get the Work History section's bulletIds: `const whSection = sections.find(s => s.title === 'Work History');`
2. Filter bullets to only show selected ones: `const jobBullets = job.bullets?.filter(b => whSection?.bulletIds.includes(b.id)) || [];`

This pattern is already correctly implemented in ResumePDF.tsx (lines 362-370):
```typescript
const whSection = sections.find(s => s.title === 'Work History');
const selectedBulletIds = new Set(whSection?.bulletIds || []);
const jobBullets = job.bullets?.filter(b => selectedBulletIds.has(b.id)) || [];
```

## Standard Stack

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 18.x | UI framework | Core React project |
| Material UI | 5.x | Component library | Used throughout project |
| @react-pdf/renderer | Latest | PDF generation | Used for ResumePDF |

## Code Examples

### Correct bullet filtering pattern (from ResumePDF.tsx)
```typescript
const whSection = sections.find(s => s.title === 'Work History');
const selectedBulletIds = new Set(whSection?.bulletIds || []);
const jobBullets = job.bullets?.filter(b => selectedBulletIds.has(b.id)) || [];
```

### Current (broken) pattern in ResumePreview.tsx
```typescript
const jobBullets = job.bullets || [];
// Missing: filtering by section.bulletIds
```

## Open Questions

1. **Bullet filtering in Preview vs PDF**
   - What we know: ResumePDF correctly filters bullets using section.bulletIds
   - What's unclear: Why ResumePreview doesn't use the same pattern
   - Recommendation: Apply the same filtering logic to ResumePreview

2. **Type mismatch**
   - What we know: Client service declares `getWorkHistoryList(): Promise<WorkHistory[]>` but server returns bullets
   - What's unclear: Whether TypeScript is causing type issues at runtime
   - Recommendation: Update type to `WorkHistoryWithBullets[]` or verify runtime behavior

## Sources

### Primary (HIGH confidence)
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/ResumePreview.tsx` - Lines 274-319 (Work History rendering)
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/ResumePDF.tsx` - Lines 360-393 (correct filtering pattern)
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/ResumeBuilder.tsx` - Lines 523-535 (ResumePreview usage)
- `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/work-history/work-history.service.ts` - Lines 30-41 (server includes bullets)

### Secondary (MEDIUM confidence)
- Previous Phase 26 plan (26-01-PLAN.md) - Same integration issues were addressed

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - React/MUI project with standard patterns
- Architecture: HIGH - Component structure is clear, data flow understood
- Pitfalls: HIGH - Bug identified: missing bullet filtering

**Research date:** 2026-03-02
**Valid until:** 30 days (stable tech stack)
