# Phase 42: Profile Foundation - Context

**Gathered:** 2026-03-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Provide a dedicated profile page where the user can view and edit basic profile information for this account: name and contact information (phone, LinkedIn, portfolio). This phase does not include profile photo or credential changes.

</domain>

<decisions>
## Implementation Decisions

### Profile fields and data shape
- Capture name as a single editable  field.
- Contact fields in this phase are , , and .
- Show account email on the page as visible read-only information.
- Phone, LinkedIn, and portfolio are optional.

### Profile page layout and editing model
- Use a single consolidated profile card (not tabs).
- Default to view mode with an explicit  action.
- Entering edit mode reveals editable inputs and bottom-row actions.
- Save/Cancel actions live in a bottom action row.
- Mobile layout is a single-column stacked form.

### Validation and save behavior
- Validate on blur for touched fields and on save for full-form validation.
- LinkedIn/portfolio inputs should be auto-normalized to canonical URLs when possible.
- If a link cannot be normalized/validated, block save and show field-level error messaging.
- If user exits edit mode or navigates away with unsaved changes, show a discard confirmation modal.
- On successful save, show inline success feedback plus global snackbar confirmation.

### Claude's Discretion
- Exact visual styling/microcopy of profile card, edit controls, and success/error copy.
- Precise normalization rules for URL edge cases (while preserving the block-on-invalid requirement).
- Exact ordering/spacing/iconography of read-only vs editable rows within the card.
- Whether profile page route is  or another dedicated path, as long as it integrates cleanly with existing Profile navigation group and does not add new capabilities.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- : Existing  navigation group can host a dedicated profile destination.
- : Existing desktop/mobile nav rendering and active-state semantics for new profile route wiring.
- : Central protected-route table where dedicated profile page route should be registered.
-  and : Existing global success/error snackbar pattern.
-  and : Existing authenticated user read endpoint pattern to extend for profile read/update.

### Established Patterns
- Authenticated pages use  and  with top nav spacing.
- Forms across app follow MUI input patterns with inline validation and explicit submit feedback.
- API calls are token-authenticated via existing auth header helpers and service-layer fetch wrappers.

### Integration Points
- Backend will need user profile persistence fields beyond current  schema (currently email/password-only profile data).
- Auth payload/local storage currently stores uid=501(michaelrobert) gid=20(staff) groups=20(staff),12(everyone),61(localaccounts),79(_appserverusr),80(admin),81(_appserveradm),701(com.apple.sharepoint.group.1),33(_appstore),98(_lpadmin),100(_lpoperator),204(_developer),250(_analyticsusers),395(com.apple.access_ftp),398(com.apple.access_screensharing),399(com.apple.access_ssh),400(com.apple.access_remote_ae) + ; planner should define whether profile display data is fetched on page load or expanded in auth user shape after updates.
- Navigation model, route matching, and page-level route wiring must stay in sync when adding profile page destination.

</code_context>

<specifics>
## Specific Ideas

- Keep the experience simple and explicit: view mode first, then intentional edit mode.
- Maintain trust through strict invalid-link handling and clear save/discard outcomes.
- Keep UI consistent with existing app patterns rather than introducing a separate profile-specific interaction system.

</specifics>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope.

</deferred>

---

*Phase: 42-profile-foundation*
*Context gathered: 2026-03-04*
