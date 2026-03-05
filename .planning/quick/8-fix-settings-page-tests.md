# Quick Task: Fix SettingsPage and DeleteAccountDialog Tests

Fix two failing tests in `client/src/pages/__tests__/SettingsPage.test.tsx` caused by text matching issues and duplicate labels.

## Problem
1. **Text matching failure**: `expect(screen.getByText(/this action is permanent/i)).toBeInTheDocument();` fails because "PERMANENT" is wrapped in `<strong>`, breaking the text node.
2. **Duplicate labels**: `screen.getByLabelText(/current password/i)` fails because there are multiple "Current Password" inputs on the page (Email card, Password card, and now the Delete dialog).

## Proposed Changes

### 1. Update `client/src/pages/__tests__/SettingsPage.test.tsx`
- In `opens DeleteAccountDialog when delete button is clicked`:
    - Update text matcher for "this action is permanent" to be more flexible or use a different unique string.
- In `calls deleteAccount, logouts and navigates on successful deletion`:
    - Use `within(screen.getByRole('dialog')).getByLabelText(/current password/i)` to disambiguate the password input.
    - Also ensure "type 'DELETE' in all caps" is correctly matched (it currently uses `getByLabelText`, but the component uses a `Typography` label and a `TextField` without a formal label, only a placeholder).

### 2. Update `client/src/components/settings/DeleteAccountDialog.tsx` (Optional but recommended)
- Add a proper `label` to the "DELETE" confirmation `TextField` to make it accessible and easier to test with `getByLabelText`.

## Verification Plan
- Run the specific test file: `cd client && npm run test:run -- src/pages/__tests__/SettingsPage.test.tsx`
- Confirm all tests pass.
