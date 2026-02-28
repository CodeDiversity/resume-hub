# Phase 18: Education Section - Context

**Gathered:** 2026-02-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can add, edit, and delete education entries on their resumes. This is CRUD for education entries — PDF export and section reordering are handled in Phase 20.

</domain>

<decisions>
## Implementation Decisions

### Data Fields
- Full detail fields: Institution, Degree, Field of Study, Start Date, End Date, GPA, Honors/Awards, Description
- GPA: Standard 4.0 scale (e.g., 3.8/4.0)
- Degree type: Typeahead dropdown with common degrees + free text fallback
- All extra fields (GPA, Honors, Description) are optional

### UI Presentation
- Card-based layout (matches Projects pattern)
- Full details visible on each card (Institution, Degree + Field, Dates, GPA if entered)
- Add/Edit via modal form (matches Skills pattern)
- Empty state with "Add Education" CTA and helpful message

### Date Handling
- Allow "Present" / "In Progress" for ongoing education
- Display as "Sep 2022 - Present"
- Format: Month Year (e.g., "Sep 2022")

### Validation Rules
- Required: Institution, Degree, Field of Study, Start Date
- Optional: End Date (can be "Present"), GPA, Honors, Description
- GPA: No validation (user enters whatever)
- Date validation: Start date must be before end date (if end date entered)
- Degree type: Typeahead with free text fallback

### Claude's Discretion
- Exact degree typeahead suggestions list
- Empty state copy and design
- Card styling and spacing
- Form field ordering

</decisions>

<specifics>
## Specific Ideas

No specific references — user approved the recommended defaults for all choices.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- Projects backend: Controller, Service, DTOs pattern can be mirrored for Education
- Projects frontend: ProjectCard, ProjectForm, ProjectList, ProjectsPage — replace "Project" with "Education"
- Skills frontend: SkillEditModal pattern for modal-based forms

### Established Patterns
- NestJS backend: RESTful CRUD with JWT auth, error handling via HttpException
- Frontend: Feature-based folder structure with Card/Form/List/Page components
- Prisma: Need to create Education model with similar structure to Project/WorkHistory

### Integration Points
- Backend: Add education module to app.module, controller at /education
- Frontend: Add education route, integrate with existing navigation
- Database: Create Education table in Prisma schema

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 18-education-section*
*Context gathered: 2026-02-28*
