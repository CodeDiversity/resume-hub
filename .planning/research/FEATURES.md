# Feature Research

**Domain:** Resume Builder - Work History & Resume Sections
**Researched:** 2026-02-27
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Work History Entry (CRUD) | Core to any resume - users must list prior employment | MEDIUM | Requires new data model separate from existing Job (job listings) |
| Work History Fields | Standard resume fields expected by ATS | LOW | company, title, location, startDate, endDate, summary |
| Work History-Bullet Association | Users organize achievements by job | HIGH | Critical dependency on existing Bullet Library |
| Default Bullet Assignment | Streamlined workflow when adding bullets for a job | MEDIUM | When viewing a job, newly created bullets auto-associate |
| Projects Section | Common resume section for technical roles | MEDIUM | name, description, dates, URL, highlights |
| Skills Section | Expected on every resume, often screened by ATS | LOW | name, level (optional), keywords |
| Education Section | Standard resume section | LOW | institution, degree, field, dates, GPA (optional) |
| Training/Certifications Section | Important for technical roles | LOW | course name, provider, date, credential |
| Resume Section Reordering | Users want control over resume flow | LOW | Drag-drop or explicit ordering |
| Section Visibility Toggle | Not all sections apply to all users | LOW | Include/exclude sections per resume |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Bullet Suggestions by Job Context | AI-free assistance based on job title patterns | HIGH | Could suggest bullet categories based on work history |
| Work History Import (manual paste) | Reduces data entry friction | MEDIUM | Parse LinkedIn/external resume text into structured data |
| Skills Gap Analysis | Shows skills from JD not in user's profile | MEDIUM | Links to existing JD Parser feature |
| Section Templates | Quick start for common resume formats | LOW | Tech, PM, Design, etc. presets |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| LinkedIn Import | Users want frictionless data entry | LinkedIn API restrictions, rate limits, data ownership issues | Manual entry with paste-from-clipboard suggestions |
| AI-Generated Bullets | Speeds up writing | Contradicts core value "user-authored only", trust positioning | Keep as manual entry with templates |
| Auto-Populate from Public Data | Reduces entry effort | Privacy concerns, data accuracy, legal issues | Focus on internal data reuse |

## Feature Dependencies

```
[Work History Data Model]
    └──requires──> [Job-Bullet Association]
                       └──requires──> [Bullet Library (existing)]

[Resume Assembler (existing)]
    └──enhanced by──> [Resume Section Management]
                          └──requires──> [All Resume Sections: Work, Projects, Skills, Education, Training]

[JD Parser (existing)]
    └──enhanced by──> [Skills Gap Analysis]
```

### Dependency Notes

- **Work History requires new data model:** The existing `Job` model is for job listings (positions being applied to). Need a separate `WorkHistory` model for user's prior employment.
- **Job-Bullet Association requires Bullet Library:** The existing bullet system is the foundation. Association is a many-to-many relationship.
- **Resume Section Management requires all sections:** Before users can assemble resumes with sections, the sections must exist.
- **Skills Gap Analysis requires JD Parser:** Leverages existing keyword extraction to compare against user's skills.

## MVP Definition

### Launch With (v2.0)

Minimum viable product for work history and resume sections.

- [ ] Work History CRUD — Create, read, update, delete work history entries with standard fields
- [ ] Job-Bullet Association — Link bullets to work history entries, view bullets by job
- [ ] Projects Section — Full CRUD for projects on resumes
- [ ] Skills Section — Full CRUD with keyword-level skills
- [ ] Education Section — Full CRUD for education entries
- [ ] Training Section — Full CRUD for certifications/training
- [ ] Section Integration with Resume Assembler — Sections appear in PDF export

### Add After Validation (v2.x)

Features to add once core is working.

- [ ] Section Reordering — Drag-drop or explicit order control
- [ ] Section Visibility Toggle — Per-resume section include/exclude
- [ ] Default Bullet Assignment — Auto-link new bullets to current work history

### Future Consideration (v3+)

Features to defer until product-market fit is established.

- [ ] Skills Gap Analysis — Compare JD skills to user skills
- [ ] Work History Import — Parse pasted resume text
- [ ] Section Templates — Role-based presets

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Work History CRUD | HIGH | MEDIUM | P1 |
| Job-Bullet Association | HIGH | HIGH | P1 |
| Projects Section | HIGH | MEDIUM | P1 |
| Skills Section | HIGH | LOW | P1 |
| Education Section | HIGH | LOW | P1 |
| Training Section | MEDIUM | LOW | P1 |
| Section in Resume Export | HIGH | LOW | P1 |
| Section Reordering | MEDIUM | LOW | P2 |
| Default Bullet Assignment | MEDIUM | MEDIUM | P2 |
| Section Visibility Toggle | MEDIUM | LOW | P2 |
| Skills Gap Analysis | MEDIUM | MEDIUM | P3 |
| Work History Import | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for v2.0 launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Data Model Recommendations

Based on JSON Resume schema standard and existing Resume Hub structure:

### Work History (new model)

```typescript
interface WorkHistory {
  id: string;
  company: string;
  position: string;
  location?: string;
  startDate: Date;
  endDate?: Date; // null = current job
  summary?: string;
  userId: string;
  // Relation to bullets (many-to-many)
  bullets: Bullet[];
  createdAt: Date;
  updatedAt: Date;
}
```

### Projects

```typescript
interface Project {
  id: string;
  name: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  url?: string;
  highlights: string[]; // bullet points
  resumeId: string; // belongs to specific resume
}
```

### Skills

```typescript
interface Skill {
  id: string;
  name: string; // category like "Programming Languages"
  level?: string; // "Master", "Expert", etc.
  keywords: string[]; // ["JavaScript", "TypeScript", "React"]
  resumeId: string;
}
```

### Education

```typescript
interface Education {
  id: string;
  institution: string;
  area: string; // field of study
  studyType: string; // "Bachelor", "Master", etc.
  startDate?: Date;
  endDate?: Date;
  score?: string; // GPA
  courses?: string[];
  resumeId: string;
}
```

### Training

```typescript
interface Training {
  id: string;
  name: string; // course/training name
  provider: string;
  date?: Date;
  credential?: string;
  resumeId: string;
}
```

## Integration with Existing Resume Hub

### Bullet Library Integration (Critical)

The existing bullet system needs enhancement:

1. **Bullet-WorkHistory relation:** Add `workHistoryId` field to Bullet model or create join table
2. **Filter bullets by job:** Extend existing bullet API to filter by `workHistoryId`
3. **Default assignment UI:** When viewing a work history entry, "Add Bullet" button pre-fills the association

### Resume Assembler Integration

The existing `Resume` model has `sections: Json` field. This can store:
- Section order
- Section visibility
- Section-specific data (for sections not mapped to dedicated models)

For v2.0, consider migrating sections to dedicated models for better queryability.

## Sources

- [JSON Resume Schema](https://jsonresume.org/schema/) — Standard schema for resume data structures
- [ResumeBuilder.com](https://www.resumebuilder.com/) — Common resume builder features
- Existing Resume Hub codebase — Current Bullet, Job, Resume models

---

*Feature research for: Resume Hub v2.0 Work History & Resume Sections*
*Researched: 2026-02-27*
