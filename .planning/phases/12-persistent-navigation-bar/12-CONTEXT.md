# Phase 12: Persistent Navigation Bar - Context

**Gathered:** 2026-02-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Users see a persistent navigation bar on all authenticated pages with links to all main sections, active state highlighting, mobile-responsive drawer, and user account menu. This phase delivers the navigation component and its integration into authenticated pages.

</domain>

<decisions>
## Implementation Decisions

### Active state indication
- Color change only (not underline or bold) to indicate current page
- Specific color: Claude's discretion - pick based on existing design system
- Inactive link color: Claude's discretion
- Hover state: Claude's discretion

### Mobile drawer behavior
- Slide direction: Claude's discretion
- Overlay behind drawer: Claude's discretion
- Close behavior: Claude's discretion
- Animation duration: 300ms (normal)

### User info display
- User info to display: Claude's discretion
- Logout button placement: Claude's discretion

### Visual placement & styling
- Position: Fixed at top (not sticky)
- Height: 48px (compact)
- Background: White with subtle shadow
- Logo: Text logo "Resume Hub" on the left side

### Claude's Discretion
- Active link color selection (blue vs dark gray)
- Inactive link color
- Hover state behavior
- Mobile drawer slide direction
- Mobile overlay presence and opacity
- Mobile drawer close behavior
- User info display format (email only, avatar, dropdown)
- Logout button placement

</decisions>

<specifics>
## Specific Ideas

- "I want a text logo 'Resume Hub' in the nav"
- "48px compact height - modern feel"
- "White background with shadow - clean look"

</specifics>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope

</deferred>

---

*Phase: 12-persistent-navigation-bar*
*Context gathered: 2026-02-26*
