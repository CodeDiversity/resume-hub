# Phase 19: Training Section - Research

**Researched:** 2026-03-01
**Domain:** Full-stack CRUD implementation for training/certification entries (NestJS backend, React frontend with MUI)
**Confidence:** HIGH

## Summary

Phase 19 implements CRUD operations for training/certification entries on resumes. The phase mirrors established patterns from Education (Phase 18), Projects (Phase 16), and Skills (Phase 17) sections. Backend uses NestJS with Prisma ORM, frontend uses React with Material-UI components. This is the fourth resume section phase following Projects, Skills, and Education.

**Primary recommendation:** Mirror the Education backend (Controller, Service, DTOs) and frontend (Card/Form/List/Page components) exactly, adapting field names for Training. The Training model is simpler than Education - fewer fields, no GPA equivalent, but does include credential/certificate tracking.

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TRAN-01 | User can add training section with course name, provider, date, credential/certificate | Backend DTO validation + Frontend form handles all fields |
| TRAN-02 | User can edit training entries | Update DTO + form pre-population pattern from Education |
| TRAN-03 | User can delete training entries | Delete endpoint + confirmation dialog pattern from Education |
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
# Backend - add Training module (mirrors Education)
npx nest generate module training
npx nest generate service training/training
npx nest generate controller training/training

# Frontend - add API service and components
# No additional npm install needed - all packages already in use
```

---

## Architecture Patterns

### Recommended Project Structure

**Backend (mirrors Education):**
```
server/src/
├── training/
│   ├── dto/
│   │   ├── create-training.dto.ts
│   │   └── update-training.dto.ts
│   ├── training.controller.ts
│   ├── training.module.ts
│   └── training.service.ts
```

**Frontend (mirrors Education):**
```
client/src/
├── features/
│   └── training/
│       ├── TrainingCard.tsx      # Card display (mirrors EducationCard)
│       ├── TrainingForm.tsx       # Modal form (mirrors EducationForm)
│       ├── TrainingList.tsx       # List container (mirrors EducationList)
│       └── TrainingPage.tsx       # Page container (mirrors EducationPage)
├── services/
│   └── training.ts                # API calls (mirrors education.ts)
```

### Pattern 1: Training Model in Prisma
**What:** Prisma model for training entries with required and optional fields
**When to use:** Database schema for training data
**Example:**
```prisma
model Training {
  id          String    @id @default(cuid())
  courseName  String
  provider    String
  startDate   DateTime
  endDate     DateTime?
  credential  String?   @db.Text
  description String?   @db.Text
  userId      String
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@index([userId])
}
```

### Pattern 2: Backend CRUD Service
**What:** NestJS service with Prisma operations for CRUD
**When to use:** Every backend module
**Example:**
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/server/src/education/education.service.ts (adapted)
async create(userId: string, createDto: CreateTrainingDto) {
  const training = await this.prisma.training.create({
    data: {
      courseName: createDto.courseName,
      provider: createDto.provider,
      startDate: new Date(createDto.startDate),
      endDate: createDto.endDate ? new Date(createDto.endDate) : null,
      credential: createDto.credential,
      description: createDto.description,
      userId,
    },
  });
  return training;
}
```

### Pattern 3: Frontend API Service
**What:** React service with fetch calls to backend API
**When to use:** Frontend data fetching layer
**Example:**
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/education.ts (adapted)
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

export interface CreateTrainingDto {
  courseName: string;
  provider: string;
  startDate: string;
  endDate?: string | null;
  credential?: string;
  description?: string;
}
```

### Pattern 4: Date Handling with "Present" Option
**What:** Checkbox to indicate ongoing training, hiding end date field
**When to use:** Training/certification that is still in progress
**Example:**
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/education/EducationForm.tsx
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
  label="Currently in progress"
/>
{!isCurrent && (
  <TextField label="End Date" type="date" ... />
)}
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Form validation | Custom validation logic | class-validator decorators | Already established in project |
| API error handling | Custom error handling | HttpException from NestJS | Consistent with existing endpoints |
| Date formatting | Custom date parsers | toLocaleDateString pattern | Already used in EducationCard |
| Delete confirmation | Custom modal | window.confirm | Simple pattern established in Education |

**Key insight:** The project has established patterns for all CRUD operations. Training is very similar to Education but simpler (fewer fields, no GPA-like metric, but adds credential tracking which is specific to training/certs).

---

## Common Pitfalls

### Pitfall 1: Date Validation Missing
**What goes wrong:** End date accepted before start date
**Why it happens:** Backend only validates presence, not logical ordering
**How to avoid:** Add validation in CreateTrainingDto and UpdateTrainingDto:
```typescript
// Add custom validator or validate in service
if (startDate >= endDate) {
  throw new HttpException('End date must be after start date', HttpStatus.BAD_REQUEST);
}
```
**Warning signs:** User can enter "Jan 2025 - Sep 2024" without error

### Pitfall 2: Missing Prisma Migration
**What goes wrong:** Training model added to schema but not migrated
**Why it happens:** Forgetting to run prisma migrate
**How to avoid:** Run `npx prisma migrate dev --name add_training` after schema change
**Warning signs:** "Unknown table 'Training'" errors at runtime

### Pitfall 3: User Ownership Not Verified
**What goes wrong:** Users can access other users' training entries
**Why it happens:** Missing userId check in findOne, update, delete
**How to avoid:** Always include userId in Prisma where clause (pattern from Education/Skills)
**Example:**
```typescript
const training = await this.prisma.training.findFirst({
  where: { id, userId },
});
```

### Pitfall 4: Route and Navigation Not Updated
**What goes wrong:** Backend/frontend implemented but not accessible
**Why it happens:** Forgetting to add route in App.tsx and nav item in NavigationBar
**How to avoid:** Add route and nav item following Education pattern
**Warning signs:** 404 errors when navigating to /training

---

## Code Examples

### Backend DTO - Create Training
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/server/src/education/dto/create-education.dto.ts (adapted)
import { IsString, IsOptional, IsDateString, MaxLength } from 'class-validator';

export class CreateTrainingDto {
  @IsString()
  @MaxLength(255)
  courseName: string;

  @IsString()
  @MaxLength(255)
  provider: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  credential?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;
}
```

### Frontend Card Component
```typescript
// Source: /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/education/EducationCard.tsx (adapted)
function formatDate(dateString: string | null): string {
  if (!dateString) return 'Present';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function TrainingCard({ training, onEdit, onDelete }: TrainingCardProps) {
  return (
    <Card sx={{ boxShadow: 2, borderRadius: 2, mb: 2 }}>
      <CardContent>
        <Typography variant="h6">{training.courseName}</Typography>
        <Typography variant="body1">
          {training.provider}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {formatDate(training.startDate)} - {formatDate(training.endDate)}
        </Typography>
        {training.credential && (
          <Typography variant="body2">
            Credential: {training.credential}
          </Typography>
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

1. **Should training include credential URL?**
   - What we know: Requirement mentions "credential/certificate" as field
   - What's unclear: Whether this is just text or should be a URL/link
   - Recommendation: Start with text field, add URL field in follow-up if needed

2. **Provider vs Issuer naming?**
   - What we know: Education uses "institution", Training uses "provider"
   - What's unclear: Consistency concerns
   - Recommendation: Use "provider" per requirements, simpler than adding "issuer" concept

---

## Sources

### Primary (HIGH confidence)
- Education backend implementation: `/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/education/` - Complete CRUD pattern
- Education frontend implementation: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/education/` - Card/List/Form/Page pattern
- Education API service: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/education.ts` - API pattern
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

**Research date:** 2026-03-01
**Valid until:** 2026-03-31 (30 days - stable stack)
