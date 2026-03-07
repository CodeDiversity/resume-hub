# Context: Phase 44 - Data Management

## Decision Log

### 1. Data Export Format & Portability
- **Decision**: "Clean Portable" JSON.
- **Rationale**: Users should be able to read or import their career data into other tools. Internal database UUIDs and system-only metadata (like `updatedAt`) will be stripped.
- **Structure**: A single JSON object containing arrays for: `profile`, `bullets`, `workHistory`, `projects`, `skills`, `education`, `training`, `jobs`, and `resumes`.
- **Delivery**: Direct download via a single API request returning `application/json` with a file attachment header.

### 2. Account Deletion Security (High Friction)
- **Decision**: Multi-step verification.
- **Verification Steps**:
    1.  **Dialog**: Warning stating that all data (resumes, bullets, etc.) will be permanently erased.
    2.  **Password**: User must re-authenticate with their current password.
    3.  **Text Confirmation**: User must type the word "DELETE" (case-sensitive) to enable the final button.
- **Backend**: Single `DELETE /users/me` endpoint. Relies on Prisma's `onDelete: Cascade` logic defined in `schema.prisma`.

### 3. UI/UX Organization
- **Decision**: "Danger Zone" separation.
- **Layout**: 
    - **Data Management Card**: Standard card for "Download My Data".
    - **Danger Zone Card**: Visually distinct (red accents/borders) at the bottom of the Settings page for "Delete Account".
- **Completion State**: Upon successful deletion, the user is logged out, the Redux store is purged, and the user is redirected to the Landing Page.

## Code Context & Integration Points

- **Backend Route**: New controller methods in `UsersController` or a dedicated `SettingsController`.
- **Prisma Schema**: Verified that `Bullet`, `Job`, `Application`, `Resume`, `WorkHistory`, `Project`, `Skill`, `Education`, and `Training` all have `onDelete: Cascade` linked to the `User` model.
- **Frontend Integration**: Append new cards to `client/src/pages/SettingsPage.tsx`.
- **Services**: Extend `client/src/services/settings.ts` to include `downloadData` and `deleteAccount`.

## Verification Plan

- **Export Test**: Verify that the downloaded JSON contains all user-authored content but no internal IDs.
- **Deletion Test**: Verify that after deleting a user, no orphaned records remain in any related table in the database.
- **Security Test**: Ensure `DELETE /users/me` fails without the correct password.
