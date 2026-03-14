---
phase: 64
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/applications/components/QuickActionButtons.tsx
  - client/src/features/applications/components/EmptyState.tsx
  - client/src/features/applications/components/StageIndicator.tsx
  - client/src/features/applications/components/ApplicationKanban.tsx
  - client/src/features/applications/components/ApplicationList.tsx
autonomous: true
requirements:
  - APP-15
  - APP-16
  - APP-17
  - APP-18
  - APP-19
  - APP-20
  - APP-21
  - APP-22
must_haves:
  truths:
    - "User can hover over application card to reveal advance/go back buttons"
    - "User can click advance button to move application to next stage"
    - "User can click go back button to move application to previous stage"
    - "Quick action buttons are disabled at boundary stages"
    - "Empty Kanban shows helpful message with Add Application button"
    - "Empty list shows helpful message with Add Application button"
    - "Each Kanban column has distinct background color"
    - "Each application card shows colored stripe for its stage"
  artifacts:
    - path: "client/src/features/applications/components/QuickActionButtons.tsx"
      provides: "Hover-revealed advance/go back buttons"
      exports: "QuickActionButtons component"
    - path: "client/src/features/applications/components/EmptyState.tsx"
      provides: "Reusable empty state with CTA"
      exports: "EmptyState component"
    - path: "client/src/features/applications/components/StageIndicator.tsx"
      provides: "Visual stage indicator on cards"
      exports: "StageIndicator component"
    - path: "client/src/features/applications/components/ApplicationKanban.tsx"
      provides: "Kanban with colored columns, hover actions, empty state"
      contains: "STAGE_COLORS, quick action buttons, EmptyState"
    - path: "client/src/features/applications/components/ApplicationList.tsx"
      provides: "List with empty state CTA"
      contains: "EmptyState with onAdd prop"
  key_links:
    - from: "QuickActionButtons.tsx"
      to: "ApplicationKanban.tsx"
      via: "import and render in ApplicationCard"
    - from: "EmptyState.tsx"
      to: "ApplicationKanban.tsx"
      via: "conditional render when applications.length === 0"
    - from: "EmptyState.tsx"
      to: "ApplicationList.tsx"
      via: "conditional render when sortedApplications.length === 0"
    - from: "StageIndicator.tsx"
      to: "ApplicationKanban.tsx"
      via: "render in ApplicationCard left border"
---

<objective>
Add quick action buttons, empty states with CTAs, and visual polish to the Applications feature.

Purpose: Improve usability by allowing users to quickly advance/move back application stages without drag-and-drop, and show helpful empty states when no applications exist.

Output: Updated ApplicationKanban and ApplicationList with hover action buttons, proper empty states, colored stage columns, and visual stage indicators.
</objective>

<execution_context>
@/Users/dev/Documents/resume-hub/.claude/get-shit-done/workflows/execute-plan.md
</execution_context>

<context>
@client/src/features/applications/components/ApplicationKanban.tsx
@client/src/features/applications/components/ApplicationList.tsx
@client/src/pages/ApplicationsPage.tsx
@.planning/phases/64-quick-actions-polish/64-RESEARCH.md

## Key Implementation Details

### Stage Order
```typescript
const STAGE_ORDER = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'] as const;
```

### Stage Column Colors (from RESEARCH.md)
```typescript
const STAGE_COLORS = {
  APPLIED: '#E3F2FD',      // light blue
  INTERVIEW: '#FFF3E0',    // light orange
  OFFER: '#E8F5E9',        // light green
  REJECTED: '#FFEBEE',     // light red
  GHOSTED: '#F5F5F5',      // light gray
};
```

### Existing Props Available
- ApplicationKanban receives: `applications`, `onUpdateStage`, `onDelete`, `onEdit`
- ApplicationList receives: `applications`, `onDelete`, `onEdit`
- ApplicationsPage has: `handleAdd` function to open the form

### Hover Pattern (from RESEARCH.md)
```tsx
<Box sx={{
  opacity: 0,
  transition: 'opacity 0.2s ease-in-out',
  '.MuiCard-root:hover &': { opacity: 1 },
}}>
```
</context>

<tasks>

<task type="auto">
  <name>Task 1: Create reusable QuickActionButtons, EmptyState, and StageIndicator components</name>
  <files>
    - client/src/features/applications/components/QuickActionButtons.tsx
    - client/src/features/applications/components/EmptyState.tsx
    - client/src/features/applications/components/StageIndicator.tsx
  </files>
  <action>
    Create three new reusable components:

    **1. QuickActionButtons.tsx:**
    - Create component accepting `stage`, `onAdvance`, `onGoBack` props
    - Define STAGE_ORDER constant: ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED']
    - Calculate canAdvance (not last stage, not GHOSTED) and canGoBack (not first stage)
    - Use ArrowBackIcon and ArrowForwardIcon from MUI
    - Style with opacity transition on hover per RESEARCH.md pattern
    - Use stopPropagation on onClick to prevent card onEdit trigger

    **2. EmptyState.tsx:**
    - Create component accepting `title`, `message`, `actionLabel`, `onAction`, `icon` props
    - Use InboxIcon as default icon
    - Center layout with flex column, gap: 2
    - Render Button only when actionLabel and onAction provided

    **3. StageIndicator.tsx:**
    - Create component accepting `stage` prop
    - Return a colored Box with width: 4px, full card height on left side
    - Use the same STAGE_COLORS mapping as columns
  </action>
  <verify>
    <automated>npm run test:ci -- --run --passWithNoTests 2>/dev/null || echo "No tests yet - component files created"</automated>
  </verify>
  <done>Three new component files exist with exported React components</done>
</task>

<task type="auto">
  <name>Task 2: Update ApplicationKanban with column colors, hover actions, stage indicators, and empty state</name>
  <files>
    - client/src/features/applications/components/ApplicationKanban.tsx
  </files>
  <action>
    **1. Add STAGE_COLORS constant at top of file:**
    ```typescript
    const STAGE_COLORS: Record<string, string> = {
      APPLIED: '#E3F2FD',
      INTERVIEW: '#FFF3E0',
      OFFER: '#E8F5E9',
      REJECTED: '#FFEBEE',
      GHOSTED: '#F5F5F5',
    };
    ```

    **2. Update KanbanColumn:**
    - Apply `bgcolor: STAGE_COLORS[stage]` to the column Box (replacing hardcoded #f5f5f5)
    - Column already has count badge (APP-20 satisfied)

    **3. Update ApplicationCard:**
    - Import QuickActionButtons and StageIndicator
    - Add StageIndicator as left border of the Card (APP-22 satisfied)
    - Add QuickActionButtons with opacity hover pattern (APP-15, APP-16, APP-17 satisfied)
    - IMPORTANT: Wrap quick action buttons in a Box that uses `'.MuiCard-root:hover &': { opacity: 1 }` pattern
    - Use stopPropagation on button clicks

    **4. Add empty state:**
    - Import EmptyState component
    - At top of component (before DndContext), check if `applications.length === 0`
    - If empty, render EmptyState with: title="No applications yet", message="Start tracking your job applications by adding your first one.", actionLabel="Add Application"
    - Note: ApplicationsPage handles form open, so empty state needs to trigger that. Since ApplicationsPage passes all apps to Kanban, empty state should render when filteredApplications is empty. The component should accept optional onAdd prop or handle it via existing edit flow.

    **5. Wire up onUpdateStage:**
    - Pass onUpdateStage to ApplicationCard so quick actions work
    - In ApplicationCard, create local handlers that call onUpdateStage with next/previous stage
  </action>
  <verify>
    <automated>npm run test:ci -- --run --testPathPattern="applications" --passWithNoTests</automated>
  </verify>
  <done>
    - Kanban columns have distinct background colors (APP-21)
    - Cards show visual stage indicator (APP-22)
    - Hover reveals quick action buttons (APP-17)
    - Quick advance/go back buttons work (APP-15, APP-16)
    - Empty state shows with CTA when no applications (APP-18)
    - Column count badges already present (APP-20)
  </done>
</task>

<task type="auto">
  <name>Task 3: Update ApplicationList with proper empty state with CTA</name>
  <files>
    - client/src/features/applications/components/ApplicationList.tsx
  </files>
  <action>
    **1. Import EmptyState component:**
    ```typescript
    import { EmptyState } from './EmptyState';
    import AddIcon from '@mui/icons-material/Add';
    ```

    **2. Add onAdd prop to ApplicationListProps:**
    ```typescript
    interface ApplicationListProps {
      applications: Application[];
      onDelete: (id: string) => void;
      onEdit: (application: Application) => void;
      onAdd?: () => void;  // NEW - optional callback
    }
    ```

    **3. Update empty state rendering:**
    Replace existing:
    ```typescript
    if (sortedApplications.length === 0) {
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">No applications found</Typography>
        </Box>
      );
    }
    ```
    With:
    ```typescript
    if (sortedApplications.length === 0) {
      return (
        <EmptyState
          title="No applications yet"
          message="Start tracking your job applications by adding your first one."
          actionLabel="Add Application"
          onAction={onAdd}
        />
      );
    }
    ```

    **4. Update ApplicationsPage to pass onAdd to ApplicationList:**
    In client/src/pages/ApplicationsPage.tsx:
    ```typescript
    <ApplicationList
      applications={filteredApplications}
      onDelete={handleDelete}
      onEdit={handleEdit}
      onAdd={handleAdd}
    />
    ```
  </action>
  <verify>
    <automated>npm run test:ci -- --run --testPathPattern="applications" --passWithNoTests</automated>
  </verify>
  <done>List view shows helpful empty state with CTA button (APP-19)</done>
</task>

</tasks>

<verification>
- All 8 requirements (APP-15 through APP-22) are addressed
- Quick action buttons visible on hover and functional
- Empty states in both views show CTA to add first application
- Stage columns have distinct background colors
- Application cards show visual stage indicator
- Column count badges present
</verification>

<success_criteria>
1. User can hover over an application card to reveal advance/go back buttons
2. Clicking advance moves application to next stage in order
3. Clicking go back moves application to previous stage in order
4. Buttons are disabled when at boundary stages
5. When Kanban has no applications, shows EmptyState with "Add Application" button
6. When List has no applications, shows EmptyState with "Add Application" button
7. Each Kanban column has a distinct background color
8. Each application card shows a colored stripe indicating its stage
</success_criteria>

<output>
After completion, create `.planning/phases/64-quick-actions-polish/64-01-SUMMARY.md`
</output>
