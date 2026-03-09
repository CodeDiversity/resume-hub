# Project Research Summary

**Project:** Resume Hub — Applications UX Refresh (v3.3)
**Domain:** Job Application Tracking (Kanban + List Views)
**Researched:** 2026-03-08
**Confidence:** HIGH

## Executive Summary

This research addresses the v3.3 refresh of the Applications module, focusing on fixing the broken Kanban drag-and-drop and adding essential UX improvements. The core finding is that the current dnd-kit implementation is incomplete — stage columns lack `useDroppable` hooks, preventing cross-column dragging. This is a well-documented dnd-kit pattern issue with a straightforward fix.

The existing stack (React 19, MUI 7, dnd-kit, RTK Query) is fully sufficient. No new libraries are required — `@mui/x-charts` is already installed for stats visualization. Research recommends fixing drag-and-drop first as the foundational issue, then building search/filter and stats features in sequence. Key risks include the click-vs-drag conflict on cards and optimistic updates without rollback. The recommended approach matches industry standards (Greenhouse, Lever) while keeping scope focused.

## Key Findings

### Recommended Stack

**Core finding:** No new packages needed. The current stack is complete for v3.3.

**Core technologies:**
- React 19.2.0 — UI framework, already current
- MUI 7.3.8 — component library, already current
- @dnd-kit/core 6.3.1 — drag-and-drop foundation, add `useDroppable` to columns
- @dnd-kit/sortable 10.0.0 — sortable cards within columns
- @mui/x-charts 8.27.0 — already installed, use for stats visualization
- RTK Query 2.11.2 — server state, already installed

### Expected Features

**Must have (table stakes):**
- Fix drag-and-drop — current implementation broken; cards cannot move between stages
- Stats overview — total applications, response rate, interview count, offer count
- Search bar — basic text search across title and company
- Stage counts — count badge on each Kanban column
- Quick stage buttons — move to next/previous stage without dragging

**Should have (competitive):**
- Filter by stage — dropdown to show only specific stages
- Visual stage differentiation — colors and icons per stage
- Empty state — helpful message and CTA for new users

**Defer (v2+):**
- Activity timeline per application
- Rich contact info storage
- Custom stages
- Email integration

### Architecture Approach

The architecture follows a React + Redux pattern with clear component boundaries. ApplicationsPage is the container that manages view switching and data fetching. ApplicationKanban handles the dnd-kit context and column rendering. Key architectural patterns identified:

**Major components:**
1. ApplicationsPage — container, view switching, form handling, data fetching via RTK Query
2. ApplicationKanban — DndContext setup, column rendering, drag handling with useDroppable columns
3. StatsBar — computed from applications array using useMemo, no additional API calls needed
4. SearchFilterBar — client-side filtering using useMemo with debounced search input
5. QuickStageButtons — optimistic updates via RTK Query mutations

### Critical Pitfalls

1. **Missing droppable containers** — Stage columns lack `useDroppable`, breaking cross-column drag. Fix by adding `useDroppable({ id: stage })` to each column.
2. **Optimistic UI without rollback** — UI updates on drag end but API failures leave incorrect state. Fix with try/catch and error handling.
3. **Click vs drag conflict** — Clicking card to edit triggers drag behavior. Fix with `activationConstraint: { distance: 8 }` and stop propagation.
4. **Stale DragOverlay data** — Dragged card shows outdated info during updates. Fix by capturing application in state at drag start.
5. **Performance degradation** — Large lists cause re-render issues. Fix with React.memo, useMemo, and debounced search.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Fix Drag-and-Drop Foundation
**Rationale:** This is the broken core feature. All other Kanban improvements depend on working cross-column drag.
**Delivers:** Functional drag-and-drop between stage columns
**Addresses:** FEATURES.md — Fix drag-and-drop (P1 priority)
**Avoids:** PITFALLS.md — Missing droppable containers

### Phase 2: Search and Filter Infrastructure
**Rationale:** Basic search is a table stake; filtering is independent of Kanban but enhances it. Can build in parallel with stats.
**Delivers:** Search bar, stage filter, filtered views
**Addresses:** FEATURES.md — Search bar, Filter by stage
**Uses:** MUI TextField, Select, client-side useMemo filtering
**Implements:** ARCHITECTURE.md — Search/Filter pattern with debounce

### Phase 3: Stats Dashboard
**Rationale:** Stats depend on application data but are independent of Kanban UI. Use already-installed @mui/x-charts.
**Delivers:** Stats overview (total, response rate, interview count, offer count)
**Addresses:** FEATURES.md — Stats overview (P1 priority)
**Uses:** @mui/x-charts BarChart, useMemo for calculations
**Avoids:** PITFALLS.md — Divide-by-zero errors in stats calculation

### Phase 4: Quick Actions and Polish
**Rationale:** Quick stage buttons enhance usability but are non-critical. Empty states improve new user experience.
**Delivers:** Quick stage buttons on cards, empty state components, visual stage differentiation
**Addresses:** FEATURES.md — Quick stage buttons, Empty state, Visual stage differentiation
**Implements:** ARCHITECTURE.md — QuickStageButtons component with optimistic mutations
**Avoids:** PITFALLS.md — Click/drag conflict

### Phase Ordering Rationale

- **DnD first:** Broken feature blocks everything else; foundational fix
- **Search/filter second:** Independent feature, enhances UX immediately
- **Stats third:** Adds core value without UI complexity
- **Quick actions last:** Nice-to-have polish, depends on working DnD

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 1 (DnD):** Standard dnd-kit pattern — no additional research needed
- **Phase 2 (Search/Filter):** Standard React patterns — no additional research needed
- **Phase 3 (Stats):** Standard calculation patterns, edge cases documented — minimal research
- **Phase 4 (Quick Actions):** Simple UI pattern — no additional research needed

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Current versions verified from package.json; dnd-kit patterns confirmed in docs |
| Features | HIGH | Table stakes and differentiators clearly identified; competitor analysis used |
| Architecture | HIGH | Detailed patterns documented; integration points mapped; anti-patterns identified |
| Pitfalls | HIGH | Code analysis confirms missing droppable; common patterns well-documented |

**Overall confidence:** HIGH

### Gaps to Address

- **Quick-add form in Kanban:** Not prioritized in v3.3 but mentioned as differentiator; consider for v3.3.x if time permits
- **List view toggle:** Not in P1 scope but expected by users; ensure view switching is extensible
- **Testing strategy:** Drag-and-drop testing is complex; may need dedicated phase for test coverage

## Sources

### Primary (HIGH confidence)
- dnd-kit documentation — Kanban multi-column examples with useDroppable
- @mui/x-charts official docs — Chart integration patterns
- Current project package.json — Verified installed versions

### Secondary (HIGH confidence)
- Atlassian react-beautiful-dnd documentation — Patterns for drag-and-drop UX
- Greenhouse and Lever product analysis — ATS industry standards
- Baymard Institute UX research — Search and filter patterns

### Tertiary (MEDIUM confidence)
- General Kanban UX best practices — Community consensus on features

---
*Research completed: 2026-03-08*
*Ready for roadmap: yes*
