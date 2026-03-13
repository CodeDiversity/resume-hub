# Phase 76: Edit Flow and Feedback Polish - Context

**Gathered:** 2026-03-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Refresh the profile edit experience so it matches the quality and structure of the Phase 75 read-only view, while preserving all existing validation behavior, discard confirmation, in-app navigation protection, browser unload protection, and existing global snackbar confirmation.

</domain>

<decisions>
## Implementation Decisions

### Edit layout and grouping
- Edit mode should mirror the Phase 75 read-only information architecture with three explicit sections: Identity, Location, and Professional Links.
- Keep a single overall page/card rather than breaking edit mode into separate cards.
- Within that single card, use subsection headers and spacing/dividers to create distinct groups.
- Keep email inside the Identity section as a disabled field so the section remains structurally complete.
- On wider layouts, keep City and State on the same row.

### Action clarity
- Keep edit entry as a clear top-right page-level `Edit Profile` button in read-only mode.
- In edit mode, primary actions should live in a bottom action row.
- The primary action label should remain `Save changes`.
- `Cancel` should remain visible as an outlined secondary action next to the stronger filled save action.

### Save feedback
- While the form is dirty, show a subtle in-page unsaved-state signal rather than relying only on action availability.
- While save is in progress, keep the disabled/button loading state and add nearby in-page `Saving...` status text.
- After a successful save, show a brief inline success confirmation in the page while keeping the existing global snackbar behavior.
- In-page status should live near the page header so the overall page state is immediately visible.

### Validation and safety presentation
- Link fields should stay visually clean before error, using placeholders rather than persistent helper copy.
- Validation messaging for LinkedIn and portfolio fields should stay direct and concise at the field level.
- The discard confirmation dialog should use calm, straightforward copy focused on unsaved edits and the choice to discard or keep editing.
- Unsaved-change protection should be reinforced by the in-page dirty-state signal so the dialog/browser prompt is not the first warning.

### Claude's Discretion
- Exact spacing, divider treatment, and typography for edit-mode subsection headers.
- Exact visual treatment of the in-page status banner/message near the header.
- Exact microcopy for the unsaved, saving, and saved states, as long as the tone stays calm and clear.
- Exact button sizing, alignment, and responsive polish for the bottom action row, provided the chosen hierarchy remains obvious.

</decisions>

<specifics>
## Specific Ideas

- Phase 76 should feel like the edit-mode counterpart to the polished Phase 75 read-only experience, not a separate interaction model.
- The page should communicate state proactively but not feel alarmist.
- The refreshed form should feel intentional and structured without introducing new profile fields or changing data semantics.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/pages/ProfilePage.tsx`: Already owns profile loading, local form state, edit-mode toggle, save flow, URL normalization, inline success message, discard dialog, and unsaved-change guards.
- `client/src/pages/ProfileReadOnlyView.tsx`: Already defines the section model to mirror in edit mode: Identity, Location, and Professional Links.
- `client/src/services/profile.ts`: Existing `getProfile()` and `updateProfile()` contract should remain unchanged for this phase.
- `client/src/features/ui/uiSlice.ts`: Existing snackbar pattern should remain intact alongside any new in-page save feedback.
- `client/src/pages/__tests__/ProfilePage.test.tsx`: Existing test coverage already exercises invalid URL blocking, save success feedback, cancel confirmation, in-app navigation blocking, and hash-link exceptions.

### Established Patterns
- The current profile page uses a single centered MUI `Card` with page-level header copy and an explicit edit/view mode toggle.
- URL validation occurs on blur for touched fields and again on save, with save blocked on invalid LinkedIn or portfolio URLs.
- Successful save currently exits edit mode, updates local profile state, shows an inline success alert, and dispatches a global success snackbar.
- Unsaved-change protection already covers cancel flow, internal anchor interception for route changes, and `beforeunload` browser protection.

### Integration Points
- Edit-mode visual grouping should be implemented inside `client/src/pages/ProfilePage.tsx` and stay aligned with the established read-only structure in `client/src/pages/ProfileReadOnlyView.tsx`.
- Any new in-page status treatment must work with the existing `saveSuccessMessage`, `saving`, `editMode`, and `isDirty` state already managed in `ProfilePage`.
- Planner should preserve the existing profile service payload shape and keep current tests passing while extending UI assertions for the refreshed layout and feedback presentation.

</code_context>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope.

</deferred>

---

*Phase: 76-edit-flow-and-feedback-polish*
*Context gathered: 2026-03-12*
