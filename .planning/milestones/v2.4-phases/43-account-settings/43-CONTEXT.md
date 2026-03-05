# Phase 43: Account Settings - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement account credential management so authenticated users can change their login email and password. This phase covers secure credential-update UX and behavior only; data export and account deletion remain Phase 44.

</domain>

<decisions>
## Implementation Decisions

### Re-authentication flow
- Require current-password confirmation for both email changes and password changes.
- Re-authentication applies only to the specific save action being submitted (no unlocked window).
- Current-password confirmation is inline within each credential section, not in a modal.
- On failed current-password validation, show inline field-level error and keep entered form values for quick retry.

### Email change behavior
- Email changes apply immediately after successful current-password confirmation.
- If requested email is already in use, show a field-level error on the new email input.
- After successful email update, refresh displayed signed-in email immediately in UI state.
- Show both inline success feedback and global snackbar confirmation.

### Password change behavior
- Password form requires current password, new password, and confirm password.
- New password policy for this phase: minimum 8 characters and mixed character classes.
- After successful password change, force logout and require re-login.
- Validation errors should be field-level and specific.

### Settings layout and interaction model
- Add a dedicated `/settings` route for account settings.
- Settings screen uses two separate cards: one for email changes, one for password changes.
- Both cards are always-editable forms (no separate edit-mode toggle).
- Reuse existing unsaved-changes discard confirmation behavior for dirty settings forms.

### Claude's Discretion
- Exact microcopy for helper/error/success messages.
- Exact card spacing, iconography, and button visual treatment within established theme system.
- Exact inline wording for password policy guidance, as long as it accurately matches enforced rules.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/pages/ProfilePage.tsx`: Existing card-based form structure, save/cancel flow patterns, field-level validation style, and discard-confirmation guard behavior.
- `client/src/features/ui/uiSlice.ts` and `client/src/features/ui/components/SnackbarProvider.tsx`: Global snackbar feedback channel to pair with inline success messages.
- `client/src/components/navigation/navigationModel.ts` and `client/src/App.tsx`: Existing navigation model + route wiring locations for introducing `/settings`.
- `client/src/services/auth.ts` and `client/src/features/auth/authSlice.ts`: Auth token/user storage and logout/session-state handling that settings flows must update.
- `server/src/auth/*` and `server/src/users/*`: Existing authenticated user, password hashing, and profile endpoint patterns to extend for credential updates.

### Established Patterns
- Protected routes are wrapped with `ProtectedRoute` and `AuthenticatedLayout`.
- Forms use MUI inputs with field-level validation and explicit action buttons.
- Credential/auth data uses JWT + localStorage (`auth_token`, `auth_user`) with Redux auth slice synchronization.
- API calls use typed service modules and throw message-bearing `Error` objects on non-OK responses.

### Integration Points
- Backend needs secure endpoints for updating email and password with current-password verification.
- Email-change success must propagate to stored auth user state so navbar identity updates immediately.
- Password-change success must trigger logout path and redirect to login flow.
- Navigation model needs a settings destination that fits existing profile/settings information architecture.

</code_context>

<specifics>
## Specific Ideas

- Keep sensitive account actions explicit and confidence-building: clear form boundaries, clear validation, and clear success/failure outcomes.
- Prefer consistent UX with established profile patterns where possible, while allowing always-editable forms for credential workflows.

</specifics>

<deferred>
## Deferred Ideas

- Email verification-link confirmation flow for email changes (future phase if required).
- Session management beyond current-session logout behavior (e.g., logout all devices/sessions) as a future hardening phase.

</deferred>

---

*Phase: 43-account-settings*
*Context gathered: 2026-03-05*
