# Phase 17: Skills Section - Context

**Gathered:** 2026-02-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can manage skills on their resumes with categorization. Users can add, edit, and delete skills organized by category (Technical, Soft, Language, Tool). Each skill has a name and proficiency level.

</domain>

<decisions>
## Implementation Decisions

### Category grouping
- Tabs by category (Technical, Soft, Language, Tool) - separate sections for each
- Show count badge in each tab (e.g., "Technical (5)")
- Auto-assign category from current tab when adding skill
- Allow re-categorizing when editing a skill

### Skill display
- Skill pills/tags layout - compact tag-style display
- Color-coded by category (each category has distinct color)
- Inline delete via X button on each pill
- Drag-to-reorder within a category

### Add workflow
- Quick-add input field in each category tab
- Press Enter to add, input clears after each addition
- Prevent duplicate skill names within same category
- No confirmation dialog for delete - direct delete

### Skill detail
- Name + proficiency level for each skill
- 4 proficiency levels: Beginner, Intermediate, Advanced, Expert
- Proficiency shown directly on the pill (e.g., "React - Expert")

### Claude's Discretion
- Exact color palette for category pills
- Drag-and-drop library choice
- Proficiency level default when adding
- Input validation (max length, special characters)

</decisions>

<specifics>
## Specific Ideas

- Tab-based organization similar to common tag management interfaces
- Pills should feel compact like GitHub topic tags
- Quick-add workflow similar to adding tags in Notion or GitHub

</specifics>

<deferred>
## Deferred Ideas

- None - discussion stayed within phase scope

</deferred>

---

*Phase: 17-skills-section*
*Context gathered: 2026-02-28*
