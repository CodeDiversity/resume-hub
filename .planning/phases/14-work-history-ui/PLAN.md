---
wave: 1
depends_on:
  - phase-13-database-foundation
files_modified:
  - client/src/features/work-history/components/WorkHistoryCard.tsx
  - client/src/features/work-history/components/WorkHistoryForm.tsx
  - client/src/features/work-history/components/WorkHistoryList.tsx
  - client/src/features/work-history/WorkHistoryPage.tsx
  - client/src/services/workHistory.ts
  - client/src/App.tsx
autonomous: true
---

# Plan 14-01: Work History UI

**Phase:** 14 - Work History UI
**Created:** 2026-02-27

## Overview

Build the frontend UI layer for work history management. This plan creates a complete CRUD interface following the existing patterns in the codebase (jobs feature). The UI communicates with the Phase 13 backend APIs.

## Context

Phase 13 already implemented:
- WorkHistory Prisma model
- CRUD API endpoints (GET/POST/PATCH/DELETE /work-history)
- Date overlap validation on server

Phase 14 must build:
- Service layer to call these APIs
- UI components (card, form, list)
- Page with routing

## Requirements Coverage

| Requirement | Description | Implementation |
|-------------|-------------|----------------|
| WORK-01 | Create work history entry | WorkHistoryForm component with modal |
| WORK-02 | Edit existing entries | Same form, populated in edit mode |
| WORK-03 | Delete entries | Delete button on WorkHistoryCard |
| WORK-04 | View list of entries | WorkHistoryList + WorkHistoryPage |
| WORK-05 | Date overlap error display | API error shown in form helperText |

## User Decisions (Locked)

- Card-based layout with shadow and rounded corners
- Single column, full-width cards
- Entries ordered chronologically (most recent first)
- Cards collapsed by default, expandable for full details
- Company name and job title as primary info
- Dates in "Month Year" format (e.g., "Jan 2020 - Present")
- Location shown on each card
- Bullet points hidden in collapsed view, shown when expanded
- Empty state: Simple text message + single "Add Work History" button
- Modal dialog for add/edit forms

## Tasks

### Task 1: Create Work History API Service

**File:** `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/services/workHistory.ts`

Create the service layer following the pattern from `client/src/services/jobs.ts`:

```typescript
// Interfaces: WorkHistory, CreateWorkHistoryDto
// Functions:
// - getWorkHistoryList(): Promise<WorkHistory[]>
// - createWorkHistory(data: CreateWorkHistoryDto): Promise<WorkHistory>
// - updateWorkHistory(id: string, data: Partial<CreateWorkHistoryDto>): Promise<WorkHistory>
// - deleteWorkHistory(id: string): Promise<void>
```

Key implementation details:
- Use getAuthHeaders() for authentication
- Handle API errors and extract error messages for date overlap
- Convert dates to/from ISO format for API

<verify>npm run lint -- --quiet client/src/services/workHistory.ts</verify>

<done>
- workHistory.ts file exists and exports all 4 CRUD functions
- TypeScript compiles without errors
- Service follows same pattern as jobs.ts
</done>

### Task 2: Create Work History Components

**Files:**
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/components/WorkHistoryCard.tsx`
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/components/WorkHistoryForm.tsx`
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/components/WorkHistoryList.tsx`

**WorkHistoryCard:**
- MUI Card with shadow (sx={{ boxShadow: 2, borderRadius: 2 }})
- Collapsed by default, expandable with expand icon
- Display: title (h6), company (body1 primary), date range (body2), location with icon
- Actions: Edit and Delete icon buttons
- Bullets in Collapse component (shown when expanded)

**WorkHistoryForm:**
- MUI Dialog component
- Fields: Job Title, Company, Start Date (date input), "Currently working here" checkbox, End Date (conditional), Location, Description
- Validation: Required fields marked, submit disabled if invalid
- API error display in helperText
- Handle "Present" via isCurrent checkbox -> null endDate

**WorkHistoryList:**
- Container component managing state
- Sorts entries by startDate descending (most recent first)
- Renders WorkHistoryCard for each entry
- Empty state: "No work history yet" text + "Add Work History" button

<verify>npm run build -- --filter=client</verify>

<done>
- WorkHistoryCard.tsx renders MUI Card with shadow and collapse/expand
- WorkHistoryForm.tsx renders MUI Dialog with all required fields
- WorkHistoryList.tsx renders list of cards with empty state handling
- All 3 component files exist and compile without TypeScript errors
</done>

### Task 3: Create Work History Page and Routing

**Files:**
- `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/WorkHistoryPage.tsx`
- Update `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/App.tsx`

**WorkHistoryPage:**
- Container component using WorkHistoryList
- Manages form modal state (open/close, editing item)
- Integrates with service functions
- Displays loading and error states

**App.tsx Routing:**
- Add route: `/work-history` -> WorkHistoryPage
- Consider adding to navigation menu (existing pattern in App.tsx)

<verify>npm run build -- --filter=client</verify>

<done>
- WorkHistoryPage.tsx exists and loads WorkHistoryList component
- App.tsx has /work-history route defined
- Application builds successfully with new route
- Navigation includes link to /work-history
</done>

## Verification Criteria

1. **List View:** Navigate to /work-history shows all work history entries sorted by date (most recent first)
2. **Create:** Click "Add Work History", fill form, submit -> new entry appears in list
3. **Edit:** Click edit icon, modify fields, submit -> entry updates in list
4. **Delete:** Click delete icon -> entry removed from list
5. **Date Format:** Dates display as "Jan 2020 - Present" format
6. **Expand/Collapse:** Cards show company/title initially, expand to show details/bullets
7. **Empty State:** No entries shows "No work history yet" + button
8. **Validation Error:** Creating entry with overlapping dates shows error message from API
9. **Present Checkbox:** Checking "Currently working here" hides end date and sends null to API

## Must-Haves (Goal-Backward Verification)

From phase goal: "Users can manage work history entries through the frontend interface"

| Must-Have | Verification |
|-----------|--------------|
| View all entries | GET /work-history returns data, displayed in list |
| Create new entry | POST /work-history with form data, entry appears in list |
| Edit entry | PATCH /work-history/:id, UI reflects changes |
| Delete entry | DELETE /work-history/:id, entry removed from list |
| Date overlap error | Submit overlapping dates, see error message |
| Chronological order | Most recent entry appears first in list |
| Card UI | Cards have shadow, rounded corners, collapse/expand |
| Modal forms | Add/edit forms open in MUI Dialog |

## Notes

- Follow existing jobs feature patterns exactly
- Use MUI components (Card, Dialog, Collapse, etc.)
- No new npm packages required
- All dependencies (React 19, MUI 7, etc.) already installed
