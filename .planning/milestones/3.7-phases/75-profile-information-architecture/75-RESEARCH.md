# Phase 75 Research: Profile Information Architecture

## Objective
Redesign the read-only profile experience with clearer sections, hierarchy, and incomplete-state presentation.

## Current State Analysis
- **File:** `client/src/pages/ProfilePage.tsx`
- **Data Model:**
  - `fullName`, `email`, `phone` (Personal Details)
  - `city`, `state` (Location)
  - `linkedInUrl`, `portfolioUrl` (Professional Presence)
- **Layout:**
  - Uses MUI `Card`, `CardContent`, `Grid`, `Stack`, `Typography`.
  - Grid layout (7/5 split) for read-only view.
  - `InfoItem` component for individual fields.
  - `ProfileSection` component for grouping.
- **Empty States:**
  - Currently renders "Not provided" in italics when a value is missing.
- **Visual Hierarchy:**
  - Flat structure within sections.
  - Titles are uppercase with letter spacing.

## Proposed Architecture
1. **Visual Hierarchy Improvements:**
   - Use distinct font weights and sizes to emphasize primary identity (Full Name, Email).
   - Group sections more logically:
     - **Identity:** Full Name, Email, Phone.
     - **Location:** City, State (combined view).
     - **Links:** LinkedIn, Portfolio.
2. **Section Redesign:**
   - Move from a simple grid to a more "dashboard-like" profile view.
   - Use icons consistently and effectively.
3. **Empty/Incomplete State Presentation:**
   - Use a more proactive UI cue for missing information (e.g., subtle warning icons or "Complete your profile" prompts).
   - Differentiate "Optional but recommended" from "Primary identity missing".
4. **Refactoring Strategy:**
   - Extract the read-only view into a dedicated component `ProfileReadOnlyView.tsx`.
   - Keep `ProfilePage.tsx` as the orchestrator for loading, error handling, and toggling between read and edit modes.

## Technical Considerations
- MUI v6 is used (based on the presence of `Grid` size prop).
- CSS-in-JS (MUI `sx` prop) is the standard styling pattern.
- No changes to backend API or data semantics required.

## Verification Plan
- Manual visual audit of the redesigned layout.
- Verify empty states by clearing profile fields.
- Ensure responsive behavior (though hardening is Phase 77, it shouldn't break in 75).
