# Phase 13: Database Foundation - Context

**Gathered:** 2026-02-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish Prisma data models and backend CRUD APIs for work history entries and bullet associations. Work history entries represent a user's employment history on their resume (separate from job application tracking). Bullets can be linked to work history entries to attribute achievements to specific positions.

**Scope includes:**
- WorkHistory model with CRUD operations
- Bullet-to-WorkHistory association (linking bullets to jobs)
- Date overlap validation for work history entries
- RESTful API endpoints

**Out of scope:**
- Frontend UI for work history (Phase 14)
- Import functionality (Phase 15)
- Projects, Skills, Education, Training sections (future phases)

</domain>

<decisions>
## Implementation Decisions

### Work History Model
- **New WorkHistory model** — Separate from existing Job model (which tracks job applications)
- **Full schema** — Include company, title, startDate, endDate (nullable for current position), location, description
- **Default ordering** — Newest first (descending by startDate)
- **User relation** — Per-user entries (each work history belongs to a User)

### Bullet Associations
- **Reuse allowed** — Same bullet can be linked to multiple work history entries (e.g., skills used across multiple jobs)
- **Unlink on delete** — When a work history entry is deleted, bullets are preserved and unlinked (not deleted)
- **Association approach** — Let engineer decide: foreign key on Bullet vs junction table
- **API structure** — Let engineer decide: nested endpoints vs filter parameters

### Date Validation
- **Overlap rejection** — System rejects overlapping work history dates with error message (per success criteria)
- Implementation approach: let engineer decide (database constraint vs application logic)

</decisions>

<specifics>
## Specific Ideas

- Work history is for resume entries, not job application tracking
- Bullets should be reusable across multiple job entries (common pattern for skills/achievements)
- "Full schema" means include description field for job responsibilities
- Keep it simple - focus on core CRUD first

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope

</deferred>

---

*Phase: 13-database-foundation*
*Context gathered: 2026-02-27*
