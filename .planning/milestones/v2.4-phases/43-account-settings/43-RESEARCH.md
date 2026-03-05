# Phase 43: Account Settings - Research

**Researched:** 2026-03-04
**Domain:** Authenticated account credential management (email + password updates)
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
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

### Deferred Ideas (OUT OF SCOPE)
- Email verification-link confirmation flow for email changes (future phase if required).
- Session management beyond current-session logout behavior (e.g., logout all devices/sessions) as a future hardening phase.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SETTINGS-01 | User can change their login email. | Add authenticated endpoint with current-password verification and unique-email conflict handling; add `/settings` email card with inline errors + snackbar and auth state email sync. |
| SETTINGS-02 | User can change their password. | Add authenticated endpoint with current-password verification, server-side complexity checks, and forced client logout + redirect after success. |
</phase_requirements>

## Summary

Phase 43 should extend the existing `users` and `auth` patterns, not introduce a new auth subsystem. The backend already has JWT guard enforcement, class-validator DTO validation, Prisma-backed user lookups, and bcrypt password comparison/hashing. The frontend already has protected route scaffolding, card-based profile form UX, discard-confirmation logic for dirty forms, snackbar feedback, and centralized auth state/localStorage synchronization.

The phase should be planned as a small vertical slice across route/navigation, two settings service calls, two backend update endpoints (or service methods behind one endpoint contract), and targeted tests on both client and server. The highest-risk areas are security correctness (current-password verification for both actions, password complexity enforcement) and state consistency (email shown in nav/auth state after email change; forced logout after password change).

**Primary recommendation:** Implement settings using existing `/users/me` + auth slice conventions, with explicit DTOs and field-level error mapping, and treat password change success as an immediate logout boundary.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@nestjs/common` + `class-validator` | `^11.1.14` / `^0.14.3` | Secure validated API contracts for credential changes | Already global `ValidationPipe` + DTO decorators are established in server bootstrap and profile/auth DTOs |
| `@prisma/client` | `^6.19.2` | User record updates and unique email constraint handling | Existing source of truth for `User` model with `email @unique` |
| `bcryptjs` | `^2.4.3` | Current-password verification and new password hashing | Already used in register/login auth paths |
| React + MUI + Redux Toolkit | `^19.2.0` / `^7.3.8` / `^2.11.2` | `/settings` page, form state, snackbar, auth state updates | Matches Profile phase interaction and app-wide UI state patterns |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `react-router-dom` | `^7.13.0` | Add `/settings` protected route | Route wiring in `App.tsx` and nav IA updates |
| Vitest + RTL | `^4.0.18` + `^16.3.2` | Page/service behavior tests for settings UX and API calls | Client form validation, dirty-state nav block, logout-on-password-change flow |
| Jest (`ts-jest`) | `^30.2.0` (`^29.4.6`) | Controller/service unit tests for users/auth credential mutations | Server validation + error semantics for credential updates |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Add new `settings` module | Extend existing `users`/`auth` modules | New module adds indirection with no clear domain split at this scope |
| Client-only password rules | Server-only rules | Must enforce on server; client-only is bypassable. Keep both for UX + security |
| Modal re-auth confirmation | Inline current-password fields | Context decisions lock inline flow; modal adds complexity and breaks requirement |

**Installation:**
```bash
# No new dependencies required for Phase 43 on current architecture.
```

## Architecture Patterns

### Recommended Project Structure
```text
client/src/
  pages/SettingsPage.tsx
  pages/__tests__/SettingsPage.test.tsx
  services/settings.ts
  services/__tests__/settings.test.ts
  components/navigation/navigationModel.ts (update)
  App.tsx (route)

server/src/
  users/dto/update-email.dto.ts
  users/dto/update-password.dto.ts
  users/users.controller.ts (add settings endpoints)
  users/users.service.ts (credential update methods)
  users/__tests__/users.controller.spec.ts (extend)
  users/__tests__/users.service.spec.ts (extend)
```

### Pattern 1: Re-authenticated credential mutation
**What:** For both email and password updates, verify `currentPassword` against stored hash before any mutation.
**When to use:** Any credential-changing endpoint (`SETTINGS-01`, `SETTINGS-02`).
**Example:**
```typescript
const user = await this.prisma.user.findUnique({ where: { id } });
if (!user) throw new NotFoundException('User not found');

const ok = await bcrypt.compare(dto.currentPassword, user.password);
if (!ok) throw new UnauthorizedException('Current password is incorrect');
```

### Pattern 2: Deterministic API error contracts for field mapping
**What:** Throw specific HTTP exceptions (`UnauthorizedException`, `ConflictException`, `BadRequestException`) with user-facing messages that map to fields.
**When to use:** Invalid current password, duplicate email, invalid password policy.
**Example:**
```typescript
if (existingEmail) {
  throw new ConflictException('Email already in use');
}
if (!PASSWORD_REGEX.test(dto.newPassword)) {
  throw new BadRequestException('Password must be at least 8 characters and include mixed character classes');
}
```

### Pattern 3: Profile-style dirty-form protection reused for settings
**What:** Reuse the existing route-change interception + discard dialog behavior from `ProfilePage` for dirty settings forms.
**When to use:** Either settings card has unsaved edits.
**Example:**
```typescript
// Same intercept strategy as ProfilePage:
// intercept in-app anchor navigation, show discard dialog, allow proceed on confirmation.
```

### Anti-Patterns to Avoid
- **Skipping server-side password policy enforcement:** client checks alone are not security controls.
- **Updating email in DB but not auth client state:** nav/header can show stale email until next login.
- **Returning generic 400 for all failures:** prevents precise inline field errors and degrades UX.
- **Building separate transient re-auth session state:** violates locked decision (per-action verification only).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Password hashing | Custom crypto/hash logic | `bcryptjs` already in auth service | Prevents insecure storage and inconsistent hashing behavior |
| Input contract enforcement | Manual `if` validation trees only | DTO + `class-validator` + global `ValidationPipe` | Consistent error shape and centralized validation behavior |
| Auth persistence sync | Ad-hoc localStorage writes in page code | `authSlice` actions (`setUser`, `logout`) | Keeps Redux + localStorage in sync consistently |
| Unique email handling | Pre-check-only race-prone logic | DB unique constraint + handled conflict exception | Survives concurrent requests correctly |

**Key insight:** Most complexity here is consistency and security semantics, not UI layout; leverage existing auth/profile primitives rather than introducing new infrastructure.

## Common Pitfalls

### Pitfall 1: Incorrect current-password verification source
**What goes wrong:** Comparing entered current password to token payload or cached value instead of persisted hash.
**Why it happens:** Conflating authentication identity with credential verification.
**How to avoid:** Always load current user row and `bcrypt.compare(dto.currentPassword, user.password)`.
**Warning signs:** Current-password checks pass without DB hit.

### Pitfall 2: Email update succeeds but nav email stays stale
**What goes wrong:** Backend returns updated email, but client does not update `auth.user.email` and `auth_user` localStorage.
**Why it happens:** Treating settings response as isolated page state.
**How to avoid:** Dispatch `setUser({ ...existingUser, email: updatedEmail })` after successful email mutation.
**Warning signs:** `/settings` shows new email while nav still shows old email.

### Pitfall 3: Password change does not force logout
**What goes wrong:** User remains authenticated after password change, violating locked phase behavior.
**Why it happens:** Implementing password update as standard profile save.
**How to avoid:** On success, dispatch `logout()` and navigate to `/login` with success notice.
**Warning signs:** Token/user remain in localStorage after password mutation.

### Pitfall 4: DTO policy mismatch between register/login and settings
**What goes wrong:** Existing login/register DTO minimum length is 6, while phase requires stronger 8+ mixed classes for new passwords.
**Why it happens:** Reusing old constraints without phase-specific update-password DTO.
**How to avoid:** Create dedicated `UpdatePasswordDto` with explicit regex/validator message for phase policy.
**Warning signs:** New password `aaaaaaa` (7 chars) passes settings validation.

### Pitfall 5: Sensitive fields logged
**What goes wrong:** Logs include `currentPassword`/`newPassword` from request body.
**Why it happens:** Interceptor sanitizes only `password` key today.
**How to avoid:** Extend logging sanitizer to redact `currentPassword`, `newPassword`, `confirmPassword`.
**Warning signs:** Credential-like strings visible in server debug logs.

## Code Examples

Verified patterns from this codebase:

### Auth-style service error contract (frontend expectation)
```typescript
if (!response.ok) {
  const error = await response.json().catch(() => ({ message: 'Failed to update settings' }));
  throw new Error(error.message || 'Failed to update settings');
}
```

### Auth state/localStorage synchronization
```typescript
dispatch(setUser(updatedUser));   // updates Redux + localStorage via authSlice reducer
// OR for password success boundary
dispatch(logout());
navigate('/login');
```

### Protected route registration for settings
```tsx
<Route
  path="/settings"
  element={
    <ProtectedRoute>
      <AuthenticatedLayout>
        <SettingsPage />
      </AuthenticatedLayout>
    </ProtectedRoute>
  }
/>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Single profile edit surface only (`/profile`) | Dedicated account settings surface (`/settings`) with action-specific re-auth | Planned in Phase 43 (post-Phase 42) | Clearer credential workflows and stronger security posture |
| Loose password minimum (`MinLength(6)` in auth DTOs) | Settings password policy: minimum 8 + mixed classes | Required by Phase 43 context | Requires dedicated DTO/policy path for password change |

**Deprecated/outdated:**
- Treating credential updates like normal profile edits without re-authentication is out of scope and conflicts with locked phase decisions.

## Open Questions

1. **Should successful email change rotate JWT immediately?**
- What we know: Existing JWT payload includes email; current requirements only demand immediate UI state refresh.
- What's unclear: Whether token claim freshness is required for downstream authorization decisions.
- Recommendation: For Phase 43, update client auth user state immediately; defer token rotation unless backend logic depends on email claim.

2. **Where should settings endpoints live (`PATCH /users/me` extended vs dedicated subroutes)?**
- What we know: Existing profile writes already use `PATCH /users/me` and users module is authenticated.
- What's unclear: Team preference for single endpoint with discriminated DTO vs separate credential endpoints.
- Recommendation: Prefer dedicated routes under users scope (e.g., `PATCH /users/me/email`, `PATCH /users/me/password`) for cleaner validation and error mapping.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Client: Vitest `^4.0.18` + RTL; Server: Jest `^30.2.0` + `ts-jest` |
| Config file | `client/vitest.config.ts`, `server/jest.config.js` |
| Quick run command | `cd client && npm run test:run -- src/pages/__tests__/SettingsPage.test.tsx src/services/__tests__/settings.test.ts` |
| Full suite command | `cd client && npm run test:run && cd ../server && npm test -- --runInBand` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SETTINGS-01 | Authenticated user changes email with current password; duplicate email maps to field error; auth state email refreshes | integration (client page), unit (server service/controller) | `cd client && npm run test:run -- src/pages/__tests__/SettingsPage.test.tsx src/services/__tests__/settings.test.ts && cd ../server && npm test -- users/__tests__/users.service.spec.ts users/__tests__/users.controller.spec.ts` | ❌ Wave 0 (settings-specific tests not present) |
| SETTINGS-02 | Authenticated user changes password with policy validation and forced logout | integration (client page), unit (server service/controller) | `cd client && npm run test:run -- src/pages/__tests__/SettingsPage.test.tsx src/services/__tests__/settings.test.ts src/features/auth/authSlice.test.ts && cd ../server && npm test -- users/__tests__/users.service.spec.ts users/__tests__/users.controller.spec.ts` | ❌ Wave 0 (settings-specific tests not present) |

### Sampling Rate
- **Per task commit:** `cd client && npm run test:run -- src/services/__tests__/settings.test.ts src/pages/__tests__/SettingsPage.test.tsx`
- **Per wave merge:** `cd client && npm run test:run && cd ../server && npm test -- --runInBand`
- **Phase gate:** Full suite green before `$gsd-verify-work`

### Wave 0 Gaps
- [ ] `client/src/services/settings.ts` + `client/src/services/__tests__/settings.test.ts` — API contract for email/password mutations
- [ ] `client/src/pages/SettingsPage.tsx` + `client/src/pages/__tests__/SettingsPage.test.tsx` — UX behavior and dirty-form protections
- [ ] Extend `server/src/users/__tests__/users.service.spec.ts` — password verify/update and unique-email cases
- [ ] Extend `server/src/users/__tests__/users.controller.spec.ts` — new settings route delegation + DTO validation cases
- [ ] (Optional hardening) Add regression test for `server/src/common/logging.interceptor.ts` redaction of new sensitive keys

## Sources

### Primary (HIGH confidence)
- Local phase context and requirements:
  - `.planning/phases/43-account-settings/43-CONTEXT.md`
  - `.planning/REQUIREMENTS.md`
  - `.planning/STATE.md`
  - `.planning/ROADMAP.md`
  - `.planning/config.json`
- Local implementation patterns:
  - `client/src/pages/ProfilePage.tsx`
  - `client/src/App.tsx`
  - `client/src/components/navigation/navigationModel.ts`
  - `client/src/features/auth/authSlice.ts`
  - `client/src/features/ui/uiSlice.ts`
  - `client/src/services/profile.ts`
  - `server/prisma/schema.prisma`
  - `server/src/main.ts`
  - `server/src/auth/auth.service.ts`
  - `server/src/users/users.controller.ts`
  - `server/src/users/users.service.ts`
  - `server/src/common/all-exceptions.filter.ts`
  - `server/src/common/logging.interceptor.ts`

### Secondary (MEDIUM confidence)
- None (no external sources required; phase-specific decisions are codebase-constrained).

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - directly derived from checked `package.json` and active code paths.
- Architecture: HIGH - based on implemented Profile/Auth patterns and locked phase decisions.
- Pitfalls: HIGH - inferred from concrete existing behavior (DTOs, logging interceptor, auth state handling).

**Research date:** 2026-03-04
**Valid until:** 2026-04-03 (30 days; stack is stable but project code can evolve)
