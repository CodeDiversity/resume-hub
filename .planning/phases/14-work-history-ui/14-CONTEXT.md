# Phase 14: Work History UI - Context

**Gathered:** 2026-02-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Frontend CRUD interface for managing work history entries. Users can view a list of entries, create new entries, edit existing entries, and delete entries with date overlap validation. This is purely the UI layer — data persistence is handled by Phase 13 APIs.

</domain>

<decisions>
## Implementation Decisions

### Layout style
- Card-based layout with shadow and rounded corners
- Single column, full-width cards
- Entries ordered chronologically (most recent first)
- Cards collapsed by default, expandable for full details

### Entry details
- Company name and job title as primary info
- Dates in "Month Year" format (e.g., "Jan 2020 - Present")
- Location shown on each card
- Bullet points hidden in collapsed view, shown when expanded

### Empty state
- Simple text message + single "Add Work History" button
- No illustration or complex UI
- Brief message: "No work history yet"

### Form location
- Modal dialog for add/edit forms (user selected "you decide" for exact implementation)

</decisions>

<specifics>
## Specific Ideas

No specific references or examples provided — open to standard approaches.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 14-work-history-ui*
*Context gathered: 2026-02-27*
