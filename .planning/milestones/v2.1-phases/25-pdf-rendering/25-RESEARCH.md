# Phase 25: PDF Rendering - Research

**Researched:** 2026-03-02
**Domain:** React PDF generation with @react-pdf/renderer
**Confidence:** HIGH

## Summary

This phase implements Work History section rendering in the PDF output. The existing ResumePDF component already handles Projects, Skills, Education, and Training sections using @react-pdf/renderer v4.3.2. The WorkHistorySelector already manages work history data with linked bullets. This phase requires integrating workHistory data into ResumePDF with proper job entry layout matching the Resume Preview.

**Primary recommendation:** Pass workHistory array to ResumePDF and add Work History section rendering following the established pattern for Education/Training sections (header row with dates on right, details below).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Use "Work History" as the section title (aligns with WorkHistorySelector naming)
- Company name and job title on same line, dates on right side
- Location displayed below the title/company line
- Bullets displayed as indented bullet list under each job entry (existing bulletDot + bulletText pattern)
- Work History section respects global section visibility toggle (like Projects, Skills, Education, Training)
- Pass workHistory array to ResumePDF from ResumeBuilder

### Claude's Discretion
- Exact spacing and typography (follow existing PDF styles)
- How to handle jobs with no linked bullets (show job info only)
- Date formatting details (already uses formatDate utility)

### Deferred Ideas (OUT OF SCOPE)
None - discussion stayed within phase scope

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PDFR-01 | Work History section renders in PDF output | ResumePDF already handles section visibility; WorkHistorySelector provides data with bullets |
| PDFR-02 | Each job entry shows company name, job title, dates, location | WorkHistory type includes all fields; existing Education/Training layout pattern to follow |
| PDFR-03 | Selected bullets render under each job entry in PDF | WorkHistory.bullets array available; existing bulletDot + bulletText pattern in PDF |
| PDFR-04 | PDF output matches Resume Preview layout | ResumePreview.tsx provides reference layout; formatDate utility shared |

</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @react-pdf/renderer | ^4.3.2 | PDF document generation in React | Industry standard for React PDF generation, used in this project |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| formatDate utility | N/A | Date formatting ("Mar 2026") | Already exists in client/src/utils/dateFormatter.ts |

**Installation:**
No new packages required - @react-pdf/renderer already installed.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/components/
├── ResumeBuilder.tsx       # Already fetches workHistory, passes to ResumePDF
├── ResumePDF.tsx           # Add WorkHistory section rendering here
├── ResumePreview.tsx       # Reference for layout (already implemented)
└── WorkHistorySelector.tsx # Already manages workHistory data
```

### Pattern 1: Section Rendering in ResumePDF
**What:** Each section (Projects, Skills, Education, Training, Work History) has specialized rendering logic based on section title
**When to use:** When section needs custom layout beyond simple bullets
**Example:**
```typescript
// Source: client/src/features/resumes/components/ResumePDF.tsx (lines 232-331)
// Education section pattern to follow for Work History
if (section.title === 'Education' && hasEducationSection && education.length > 0) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Education</Text>
      {education.map((edu) => (
        <View key={edu.id} style={styles.educationItem}>
          <View style={styles.educationHeader}>
            <Text style={styles.educationSchool}>{edu.institution}</Text>
            <Text style={styles.educationDate}>
              {formatDate(edu.startDate)} - {edu.endDate ? formatDate(edu.endDate) : 'Present'}
            </Text>
          </View>
          <Text style={styles.educationDegree}>
            {edu.degree} in {edu.fieldOfStudy}
          </Text>
        </View>
      ))}
    </View>
  );
}
```

### Pattern 2: WorkHistory Data Structure
**What:** WorkHistory type with linked bullets
**When to use:** When rendering work history entries with selected bullets
**Example:**
```typescript
// Source: client/src/services/workHistory.ts
export interface WorkHistory {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate: string | null;
  location?: string;
  description?: string;
  bullets?: Bullet[]; // Optional bullets from Job-Bullet Association
}
```

### Pattern 3: Section Visibility Toggle
**What:** Sections respect global visibility toggle via `visible` property
**When to use:** When controlling whether a section appears in output
**Example:**
```typescript
// Source: ResumePDF.tsx (lines 201-208)
const visibleSections = sections.filter((section) => section.visible !== false);
const hasWorkHistorySection = visibleSections.some((s) => s.title === 'Work History');
```

### Anti-Patterns to Avoid
- **Don't render Experience section twice:** Currently "Experience" in sections array renders as simple bullets. Need to check for "Work History" section title specifically and render properly
- **Don't forget to pass workHistory prop:** ResumeBuilder already fetches workHistory but doesn't pass to ResumePDF

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| PDF generation | Custom PDF library | @react-pdf/renderer | Already integrated, handles styling, fonts, pagination |
| Date formatting | Custom date parser | formatDate utility | Already handles ISO dates, consistent with other sections |

**Key insight:** The PDF rendering infrastructure is already in place. This phase is about extending it to handle Work History data.

## Common Pitfalls

### Pitfall 1: Section Title Mismatch
**What goes wrong:** PDF looks for "Experience" but sections array uses "Work History" or vice versa
**Why it happens:** WorkHistorySelector uses "Work History", but ResumeBuilder's initialSections uses "Experience"
**How to avoid:** Use consistent naming - check ResumeBuilder sections array and ensure ResumePDF checks for correct title
**Warning signs:** Work History section not appearing in PDF output

### Pitfall 2: Passing workHistory to ResumePDF
**What goes wrong:** ResumePDF doesn't receive workHistory data
**Why it happens:** ResumeBuilder fetches workHistory but doesn't pass it to ResumePDF in handleExportPDF
**How to avoid:** Add workHistory prop to ResumePDF component call in ResumeBuilder.tsx
**Warning signs:** No job entries appearing in PDF despite having work history

### Pitfall 3: Bullet Filtering Logic
**What goes wrong:** Selected bullets not appearing under correct job entry
**Why it happens:** Need to filter bullets by selectedBulletIds from sections, then associate with correct job
**How to avoid:** Create a map of job ID to selected bullets, render accordingly
**Warning signs:** All bullets showing or no bullets showing

## Code Examples

### Adding WorkHistory to ResumePDF Props
```typescript
// Source: client/src/features/resumes/components/ResumePDF.tsx
import type { WorkHistory } from '../../../services/workHistory';

interface ResumePDFProps {
  // ... existing props
  workHistory?: WorkHistory[];  // Add this
}

// In component:
const hasWorkHistorySection = visibleSections.some((s) => s.title === 'Work History');
```

### Work History Section Style (add to styles)
```typescript
// Following Education pattern from ResumePDF.tsx
workHistoryItem: {
  marginBottom: 8,
},
workHistoryHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 2,
},
workHistoryTitle: {
  fontSize: 12,
  fontWeight: 'bold',
},
workHistoryDate: {
  fontSize: 10,
  color: '#666',
},
workHistoryLocation: {
  fontSize: 10,
  color: '#444',
  marginBottom: 4,
},
```

### Rendering Work History in PDF
```typescript
// In the sections map function, add Work History handling
if (section.title === 'Work History' && hasWorkHistorySection && workHistory && workHistory.length > 0) {
  // Get selected bullet IDs for Work History section
  const whSection = sections.find(s => s.title === 'Work History');
  const selectedBulletIds = new Set(whSection?.bulletIds || []);

  return (
    <View key={index} style={styles.section}>
      <Text style={styles.sectionTitle}>Work History</Text>
      {workHistory.map((job) => {
        // Filter bullets for this job that are selected
        const jobBullets = job.bullets?.filter(b => selectedBulletIds.has(b.id)) || [];

        return (
          <View key={job.id} style={styles.workHistoryItem}>
            <View style={styles.workHistoryHeader}>
              <Text style={styles.workHistoryTitle}>
                {job.title} at {job.company}
              </Text>
              <Text style={styles.workHistoryDate}>
                {formatDate(job.startDate)} - {job.endDate ? formatDate(job.endDate) : 'Present'}
              </Text>
            </View>
            {job.location && (
              <Text style={styles.workHistoryLocation}>{job.location}</Text>
            )}
            {jobBullets.map((bullet) => (
              <View key={bullet.id} style={styles.bullet}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{bullet.text}</Text>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}
```

### Updating ResumeBuilder to Pass workHistory
```typescript
// In ResumeBuilder.tsx handleExportPDF (around line 317)
const doc = (
  <ResumePDF
    name={name}
    job={selectedJob}
    bullets={selectedBullets}
    sections={sections}
    projects={projects}
    skills={skills}
    education={education}
    training={training}
    workHistory={workHistory}  // Add this line
  />
);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Experience section renders as simple bullet list | Work History section with proper job entry layout | Phase 25 | Proper resume formatting with job details |

**Deprecated/outdated:**
- Simple bullet list rendering for work history - replaced with structured job entries

## Open Questions

1. **Section title consistency**
   - What we know: WorkHistorySelector uses "Work History", ResumeBuilder initialSections uses "Experience"
   - What's unclear: Which title should be used in sections array for PDF to recognize
   - Recommendation: Use "Work History" to match WorkHistorySelector; update ResumeBuilder if needed

2. **Jobs with no linked bullets**
   - What we know: WorkHistory entries may have zero bullets
   - What's unclear: Should jobs with zero selected bullets still appear in PDF?
   - Recommendation: Show job info (company, title, dates, location) even with no bullets - per Claude's discretion

3. **ResumePreview alignment**
   - What we know: ResumePreview.tsx doesn't currently have Work History section rendering
   - What's unclear: Should PDF match ResumePreview exactly, or is PDF the priority?
   - Recommendation: Update both ResumePreview and ResumePDF for consistency, or focus on PDF per requirements

## Sources

### Primary (HIGH confidence)
- @react-pdf/renderer v4.3.2 - existing in client/package.json
- client/src/features/resumes/components/ResumePDF.tsx - existing implementation
- client/src/features/resumes/components/ResumeBuilder.tsx - integration point
- client/src/services/workHistory.ts - WorkHistory type definition
- client/src/utils/dateFormatter.ts - formatDate utility

### Secondary (MEDIUM confidence)
- ResumePreview.tsx - reference layout pattern (though doesn't have Work History yet)

### Tertiary (LOW confidence)
- N/A - all information verified from codebase

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - @react-pdf/renderer already in use
- Architecture: HIGH - clear patterns from existing sections
- Pitfalls: HIGH - identified from codebase analysis

**Research date:** 2026-03-02
**Valid until:** 30 days (stable domain)
