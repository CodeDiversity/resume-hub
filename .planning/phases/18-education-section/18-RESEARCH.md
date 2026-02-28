# Phase 18: Education Section - Research

**Researched:** 2026-02-28
**Domain:** Full-stack CRUD implementation for education entries (NestJS backend, React frontend with MUI)
**Confidence:** HIGH

## Summary

Phase 18 implements CRUD operations for education entries on resumes. The phase mirrors established patterns from both Projects (card-based layout) and Skills (modal form) features. Backend uses NestJS with Prisma ORM, frontend uses React with Material-UI components.

**Primary recommendation:** Mirror the Projects backend (Controller, Service, DTOs) and frontend (Card/List/Form/Page components) exactly, adapting field names for Education. Use Skills modal pattern for the form UI.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Data Fields:** Institution, Degree, Field of Study, Start Date, End Date, GPA, Honors/Awards, Description
- **GPA:** Standard 4.0 scale (e.g., 3.8/4.0)
- **Degree type:** Typeahead dropdown with common degrees + free text fallback
- **All extra fields (GPA, Honors, Description) are optional**
- **UI Presentation:** Card-based layout (matches Projects pattern)
- **Add/Edit via modal form** (matches Skills pattern)
- **Empty state with "Add Education" CTA and helpful message**
- **Date Handling:** Allow "Present" / "In Progress" for ongoing education, Display as "Sep 2022 - Present", Format: Month Year
- **Required fields:** Institution, Degree, Field of Study, Start Date
- **Optional fields:** End Date (can be "Present"), GPA, Honors, Description
- **Date validation:** Start date must be before end date (if end date entered)
- **Backend pattern:** Mirror Projects backend (Controller, Service, DTOs)
- **Frontend pattern:** Mirror Projects frontend (Card/Form/List/Page components)

### Claude's Discretion
- Exact degree typeahead suggestions list
- Empty state copy and design
- Card styling and spacing
- Form field ordering

### Deferred Ideas (OUT OF SCOPE)
None

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| EDUC-01 | User can add education section with institution, degree, field of study, dates, GPA | Backend DTO validation + Frontend form handles all fields |
| EDUC-02 | User can edit education entries | Update DTO + form pre-population pattern from Projects |
| EDUC-03 | User can delete education entries | Delete endpoint + confirmation dialog pattern from Projects |
</phase_requirements>

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| NestJS | Latest (10.x) | Backend framework | Established in project |
| Prisma | Latest (5.x) | Database ORM | Established in project |
| React | 18.x | Frontend framework | Established in project |
| Material-UI (MUI) | 5.x | UI components | Established in project |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| class-validator | 0.14.x | DTO validation | Backend input validation |
| react-router-dom | 6.x | Client routing | Frontend routing |

**Installation:**
```bash
# Backend - add Education module (mirrors Projects)
npx nest generate module education
npx nest generate service education/education
npx nest generate controller education/education

# Frontend - add API service and components
# No additional npm install needed - all packages already in use
```

---

## Architecture Patterns

### Recommended Project Structure

**Backend (mirrors Projects):**
```
server/src/
├── education/
│   ├── dto/
│   │   ├── create-education.dto.ts
│   │   └── update-education.dto.ts
│   ├── education.controller.ts
│   ├── education.module.ts
│   └── education.service.ts
```

**Frontend (mirrors Projects + Skills):**
```
client/src/
├── features/
│   └── education/
│       ├── EducationCard.tsx      # Card display (mirrors ProjectCard)
│       ├── EducationForm.tsx      # Modal form (mirrors SkillEditModal + ProjectForm)
│       ├── EducationList.tsx      # List container (mirrors ProjectList)
│       └── EducationPage.tsx      # Page container (mirrors ProjectsPage)
├── services/
│   └── education.ts               # API calls (mirrors projects.ts)
```

### Pattern 1: Backend CRUD Service
**What:** NestJS service with Prisma operations for CRUD
**When to use:** Every backend module
**Example:**
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/server/src/projects/projects.service.ts
async create(userId: string, createDto: CreateEducationDto) {
  const education = await this.prisma.education.create({
    data: {
      institution: createDto.institution,
      degree: createDto.degree,
      fieldOfStudy: createDto.fieldOfStudy,
      startDate: new Date(createDto.startDate),
      endDate: createDto.endDate ? new Date(createDto.endDate) : null,
      gpa: createDto.gpa,
      honors: createDto.honors,
      description: createDto.description,
      userId,
    },
  });
  return education;
}
```

### Pattern 2: Frontend Modal Form with Validation
**What:** React component using MUI Dialog with form validation
**When to use:** Add/Edit forms for Education entries
**Example:**
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/skills/SkillEditModal.tsx
// Key pattern: useEffect to reset form when modal opens/closes
useEffect(() => {
  if (skill) {
    // Populate fields for editing
    setName(skill.name);
    // ...
  } else {
    // Reset for new entry
    setName('');
  }
}, [skill, isOpen]);
```

### Pattern 3: Date Handling with "Present" Option
**What:** Checkbox to indicate ongoing education, hiding end date field
**When to use:** Education entries that are still in progress
**Example:**
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/projects/ProjectForm.tsx
const [isCurrent, setIsCurrent] = useState(false);
const [endDate, setEndDate] = useState('');

// In form:
<FormControlLabel
  control={
    <Checkbox
      checked={isCurrent}
      onChange={(e) => setIsCurrent(e.target.checked)}
    />
  }
  label="Currently studying here"
/>
{!isCurrent && (
  <TextField label="End Date" type="date" ... />
)}
```

### Pattern 4: Degree Typeahead with Free Text
**What:** Autocomplete component with predefined options + free text input
**When to use:** Degree field selection
**Implementation approach:**
```typescript
// Use MUI Autocomplete with freeSolo prop
<Autocomplete
  freeSolo
  options={degreeOptions}
  onInputChange={(_, value) => setDegree(value)}
  renderInput={(params) => <TextField {...params} label="Degree" />}
/>
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Form validation | Custom validation logic | class-validator decorators | Already established in project |
| API error handling | Custom error handling | HttpException from NestJS | Consistent with existing endpoints |
| Date formatting | Custom date parsers | toLocaleDateString pattern | Already used in ProjectCard |
| Delete confirmation | Custom modal | window.confirm | Simple pattern established in Projects |

**Key insight:** The project has established patterns for all CRUD operations. Education is a straightforward data model similar to Projects - no novel implementation required.

---

## Common Pitfalls

### Pitfall 1: Date Validation Missing
**What goes wrong:** End date accepted before start date
**Why it happens:** Backend only validates presence, not logical ordering
**How to avoid:** Add validation in CreateEducationDto and UpdateEducationDto:
```typescript
@IsOptional()
@IsDateString()
endDate?: string | null;

// Add custom validator or validate in service
if (startDate >= endDate) {
  throw new HttpException('End date must be after start date', HttpStatus.BAD_REQUEST);
}
```
**Warning signs:** User can enter "Jan 2025 - Sep 2024" without error

### Pitfall 2: GPA Format Not Validated
**What goes wrong:** Users enter invalid GPA values (negative, > 4.0 without scale)
**Why it happens:** GPA is optional with no validation
**How to avoid:** Accept any input per CONTEXT.md ("No validation (user enters whatever)"), but consider adding helper text
**Warning signs:** None - this is by design per user decision

### Pitfall 3: Missing Prisma Migration
**What goes wrong:** Education model added to schema but not migrated
**Why it happens:** Forgetting to run prisma migrate
**How to avoid:** Run `npx prisma migrate dev --name add_education` after schema change
**Warning signs:** "Unknown table 'Education'" errors at runtime

### Pitfall 4: User Ownership Not Verified
**What goes wrong:** Users can access other users' education entries
**Why it happens:** Missing userId check in findOne, update, delete
**How to avoid:** Always include userId in Prisma where clause (pattern from Projects/Skills)
**Example:**
```typescript
const project = await this.prisma.project.findFirst({
  where: { id, userId },
});
```

---

## Code Examples

### Backend DTO - Create Education
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/server/src/projects/dto/create-project.dto.ts (adapted)
import { IsString, IsOptional, IsDateString, IsNumber, MaxLength } from 'class-validator';

export class CreateEducationDto {
  @IsString()
  @MaxLength(255)
  institution: string;

  @IsString()
  @MaxLength(100)
  degree: string;

  @IsString()
  @MaxLength(100)
  fieldOfStudy: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null;

  @IsOptional()
  @IsNumber()
  gpa?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  honors?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;
}
```

### Frontend API Service
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/projects.ts (adapted)
export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string | null;
  gpa?: number;
  honors?: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export async function getEducations(): Promise<Education[]> {
  const response = await fetch(`${API_BASE}/education`, {
    headers: getAuthHeaders(),
  });
  // ... error handling
}
```

### Frontend Card Component
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/projects/ProjectCard.tsx (adapted)
function formatDate(dateString: string | null): string {
  if (!dateString) return 'Present';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function EducationCard({ education, onEdit, onDelete }: EducationCardProps) {
  return (
    <Card sx={{ boxShadow: 2, borderRadius: 2, mb: 2 }}>
      <CardContent>
        <Typography variant="h6">{education.institution}</Typography>
        <Typography variant="body1">
          {education.degree} in {education.fieldOfStudy}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {formatDate(education.startDate)} - {formatDate(education.endDate)}
        </Typography>
        {education.gpa && (
          <Typography variant="body2">GPA: {education.gpa}</Typography>
        )}
        {/* Edit/Delete icons */}
      </CardContent>
    </Card>
  );
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Inline form editing | Modal dialog forms | Skills phase (Phase 17) | Better UX, consistent with project patterns |
| Basic date input | Checkbox for "Present" | Projects phase | Clearer UX for ongoing entries |

**Deprecated/outdated:**
- None relevant to this phase

---

## Open Questions

1. **Degree typeahead suggestions**
   - What we know: User wants typeahead with common degrees + free text fallback
   - What's unclear: Exact list of degree suggestions to include
   - Recommendation: Use Claude's discretion to define common degrees (Bachelor's, Master's, PhD, etc.)

2. **Empty state design**
   - What we know: User wants "Add Education" CTA with helpful message
   - What's unclear: Exact copy and visual design
   - Recommendation: Use Claude's discretion, follow Projects empty state pattern

---

## Sources

### Primary (HIGH confidence)
- Project backend implementation: `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/projects/` - Complete CRUD pattern
- Project frontend implementation: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/projects/` - Card/List/Form/Page pattern
- Skills frontend implementation: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/skills/SkillEditModal.tsx` - Modal form pattern
- Prisma schema: `/Users/michaelrobert/Documents/GitHub/resume-hub/server/prisma/schema.prisma` - Data model reference
- App module: `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/app.module.ts` - Module registration
- App routing: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/App.tsx` - Route registration
- Navigation: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/components/navigation/NavigationBar.tsx` - Nav items

### Secondary (MEDIUM confidence)
- None needed - existing patterns fully documented

### Tertiary (LOW confidence)
- None needed - existing patterns fully documented

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries/frameworks already established in project
- Architecture: HIGH - Direct mirrors of existing implementations
- Pitfalls: HIGH - Common mistakes identified from existing code patterns

**Research date:** 2026-02-28
**Valid until:** 2026-03-30 (30 days - stable stack)
