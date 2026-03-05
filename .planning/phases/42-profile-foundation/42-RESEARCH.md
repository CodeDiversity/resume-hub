# Phase 42: Profile Foundation - Research

**Researched:** 2026-03-05
**Domain:** Authenticated profile read/update flow (NestJS + Prisma + React + MUI)
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
### Profile fields and data shape
- Capture name as a single editable `fullName` field.
- Contact fields in this phase are `phone`, `linkedInUrl`, and `portfolioUrl`.
- Show account email on the page as visible read-only information.
- Phone, LinkedIn, and portfolio are optional.

### Profile page layout and editing model
- Use a single consolidated profile card (not tabs).
- Default to view mode with an explicit `Edit` action.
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
- Whether profile page route is `/profile` or another dedicated path, as long as it integrates cleanly with existing Profile navigation group and does not add new capabilities.

### Deferred Ideas (OUT OF SCOPE)
None - discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PROFILE-01 | User can view their profile information on a dedicated page. | Route + navigation wiring pattern in `client/src/App.tsx` and `client/src/components/navigation/navigationModel.ts`; authenticated API read pattern from `server/src/users/users.controller.ts` and existing tokenized client services. |
| PROFILE-02 | User can edit their name and contact information (phone, LinkedIn, portfolio). | DTO + `ValidationPipe` backend contract pattern, Prisma-backed user update flow, MUI form + field error patterns, snackbar success pattern, and unsaved-change confirmation modal pattern. |
</phase_requirements>

## Summary

Phase 42 should be planned as a full vertical slice across Prisma schema, Nest users API, and a new profile UI route. The largest dependency is hidden in current data modeling: `User` currently has only `email/password/timestamps`, so `fullName`, `phone`, `linkedInUrl`, and `portfolioUrl` must be added to the schema and exposed through safe read/update API contracts.

Frontend conventions in this repo favor: protected route pages in `App.tsx`, grouped navigation metadata in `navigationModel.ts`, feature pages with local React state, MUI-based field validation, and service-layer `fetch` wrappers with bearer token headers. For this phase, keep to those patterns rather than introducing a new state/form framework.

Planning should include explicit handling for URL normalization and dirty-state discard confirmation because those are high-risk behavior requirements in the context decisions. The phase can be delivered without new dependencies by using existing platform/library capabilities already present in the project.

**Primary recommendation:** Plan this phase as 4 tasks: (1) DB + API contract, (2) profile service + route/nav wiring, (3) edit-mode UX with blur/save validation and discard modal, (4) tests for route/nav behavior plus profile service/controller validations.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | `19.2.0` | Profile page UI and edit-state transitions | Existing app standard for all pages/routes |
| MUI (`@mui/material`) | `7.3.8` | Card/form/layout components and dialogs | Existing design system and semantic theme integration |
| React Router DOM | `7.13.0` | Dedicated profile route and protected access | Existing route table and active-nav model depend on it |
| NestJS | `11.1.14` | Authenticated users read/update endpoints | Existing backend architecture and guards |
| Prisma | `6.19.2` | User profile field persistence | Existing DB access layer for all entities |
| class-validator + ValidationPipe | `0.14.3` + global pipe | Input validation for update DTO | Already enforced globally in `server/src/main.ts` |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Redux Toolkit | `2.11.2` | Global snackbar dispatch (`uiSlice`) | For save success/error toasts |
| Vitest + Testing Library | `4.0.18` + `16.3.2` | Frontend tests for nav/profile UI logic | Route/nav and form behavior tests |
| Jest + ts-jest | `30.2.0` + `29.4.6` | Backend unit tests for users service/controller | API validation and ownership behavior tests |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Existing service-layer `fetch` module | New RTK Query slice for profile | RTK Query is valid but inconsistent with existing profile-group pages (`work-history`, `projects`, `training`) that already use service modules |
| Local `useState` form control | React Hook Form + resolver | More automation, but adds conceptual/dependency overhead for a single-card form when current app mostly uses manual validation state |

**Installation:**
```bash
# No new packages required for Phase 42 baseline.
```

## Architecture Patterns

### Recommended Project Structure
```text
client/src/
├── pages/ProfilePage.tsx                  # Dedicated protected profile page
├── services/profile.ts                    # getProfile/updateProfile token-auth APIs
└── components/navigation/navigationModel.ts # Profile destination update

server/src/users/
├── dto/update-profile.dto.ts              # DTO validation rules
├── users.controller.ts                    # GET/PATCH profile endpoints
└── users.service.ts                       # profile read/update + ownership-safe queries

server/prisma/
└── schema.prisma                          # User model profile fields
```

### Pattern 1: Ownership-safe user profile endpoints
**What:** Scope reads/updates to authenticated user identity from JWT payload, never caller-supplied arbitrary user IDs for updates.
**When to use:** Any profile endpoint that modifies account data.
**Example:**
```typescript
// Source: server/src/users/users.controller.ts + server/src/auth/strategies/jwt.strategy.ts
@UseGuards(JwtAuthGuard)
@Patch('me')
updateMe(@Request() req: any, @Body() dto: UpdateProfileDto) {
  return this.usersService.updateProfile(req.user.id, dto);
}
```

### Pattern 2: MUI controlled form with touched-field blur validation
**What:** Keep field state local; track touched fields; validate on blur and full validate on save.
**When to use:** Profile card edit mode.
**Example:**
```typescript
// Source pattern: client/src/features/*/*Form.tsx
const [errors, setErrors] = useState<Record<string, string>>({});
const [touched, setTouched] = useState<Record<string, boolean>>({});

const handleBlur = (field: string) => {
  setTouched((prev) => ({ ...prev, [field]: true }));
  validateField(field);
};
```

### Pattern 3: Route + nav model must be updated together
**What:** Add route in `App.tsx` and corresponding destination entry in navigation model to keep active-state behavior correct.
**When to use:** Adding dedicated `/profile` page.
**Example:**
```typescript
// Source: client/src/App.tsx + client/src/components/navigation/navigationModel.ts
<Route path="/profile" element={<ProtectedRoute><AuthenticatedLayout><ProfilePage /></AuthenticatedLayout></ProtectedRoute>} />

{ id: 'profile', label: 'Profile', path: '/profile', order: 1, children: [...] }
```

### Anti-Patterns to Avoid
- **Adding profile fields to auth token/local-storage user shape:** creates stale client identity state and broad ripple effects; fetch profile data on page load and after save instead.
- **Using `window.confirm` for unsaved edits:** phase explicitly asks for a discard confirmation modal; use MUI `Dialog` pattern.
- **Splitting profile into multiple tabs now:** violates locked decision for single consolidated profile card.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| URL parsing/normalization | Custom regex-only URL parser | JavaScript `URL` constructor + explicit hostname/path rules | URL edge cases are deceptively complex and already handled by platform parser |
| Auth/session checks in profile page | Ad-hoc guards in component | Existing `ProtectedRoute` and auth slice checks | Keeps access control consistent across app |
| Toast infrastructure | Page-local snackbars only | Existing `uiSlice.showSnackbar` + `SnackbarProvider` | Global consistent UX already exists |
| Nav active-state logic | New page-specific route matching utility | Existing `resolveActiveNavigation` and `matchPaths` patterns | Prevents regressions in desktop/mobile nav indicators |

**Key insight:** Most risk is integration risk, not algorithmic complexity. Reuse existing auth/nav/form/snackbar primitives and limit new code to profile-specific contracts and UI.

## Common Pitfalls

### Pitfall 1: Schema/API mismatch after adding profile fields
**What goes wrong:** Frontend sends `fullName/phone/linkedInUrl/portfolioUrl` but backend returns/accepts old user shape.
**Why it happens:** `User` model currently does not contain these columns.
**How to avoid:** Plan DB schema update first, then DTO + service + controller updates before UI wiring.
**Warning signs:** 400/500 responses on save; TypeScript interfaces diverge from API payload.

### Pitfall 2: Navigation regressions in grouped Profile IA
**What goes wrong:** Desktop and mobile active indicators break or select wrong item.
**Why it happens:** Route added without synchronized `navigationModel` and route-matching expectations.
**How to avoid:** Update nav model and route tests together.
**Warning signs:** `aria-current` missing on expected button; failing navigation tests.

### Pitfall 3: Dirty-state losses when toggling edit mode
**What goes wrong:** User loses unsaved edits without warning.
**Why it happens:** Edit mode cancel/nav actions are wired directly without dirty check.
**How to avoid:** Track snapshot of initial values and gate cancel/navigation through discard dialog.
**Warning signs:** Cancel immediately closes editor despite changed fields.

### Pitfall 4: Over-normalization of LinkedIn/portfolio input
**What goes wrong:** Valid user URLs are incorrectly rewritten or rejected.
**Why it happens:** Canonicalization logic too strict or host/path assumptions too narrow.
**How to avoid:** Define explicit normalization matrix in planning (e.g., no scheme -> prepend `https://`; allow `linkedin.com/in/...` canonicalization).
**Warning signs:** Users cannot save known-good URLs; repeated validation failures on minor format variants.

## Code Examples

Verified patterns from existing codebase:

### Authenticated service call with bearer token
```typescript
// Source: client/src/services/workHistory.ts
function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}
```

### DTO-based backend validation with optional fields
```typescript
// Source pattern: server/src/training/dto/update-training.dto.ts
export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  fullName?: string;
}
```

### Global snackbar trigger pattern
```typescript
// Source: client/src/features/ui/uiSlice.ts
dispatch(showSnackbar({ message: 'Profile updated successfully', severity: 'success' }));
```

### Protected route shell pattern
```tsx
// Source: client/src/App.tsx
<ProtectedRoute>
  <AuthenticatedLayout>
    <ProfilePage />
  </AuthenticatedLayout>
</ProtectedRoute>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Ungrouped/simple nav assumptions | Grouped IA with parent/child profile destinations (`navigationGroups`, `resolveActiveNavigation`) | Already present as of 2026-03-05 codebase | New profile route must preserve grouped semantics across desktop/mobile |
| Feature-specific local alerts | Centralized global snackbar provider via `uiSlice` | Already present as of 2026-03-05 codebase | Profile save UX should include global snackbar in addition to inline success copy |
| Minimal user identity fields (`id`, `email`) | Needs expansion via dedicated profile fetch/update endpoints rather than auth payload inflation | Required by this phase | Keep auth payload stable; avoid cascading breakage in auth state/tests |

**Deprecated/outdated:**
- `window.confirm` for critical profile discard flow: acceptable for simple deletes elsewhere, but insufficient for this phase’s explicit modal requirement.

## Open Questions

1. **Canonical URL rules for LinkedIn and portfolio fields**
   - What we know: Must normalize when possible; must block save if invalid.
   - What's unclear: Exact accepted host/path patterns (e.g., LinkedIn company pages vs profile pages).
   - Recommendation: Define an explicit acceptance/normalization matrix during planning and test against it.

2. **Endpoint shape for profile read/update**
   - What we know: Existing `GET /users/:id` exists with ownership check; phase needs dedicated profile page and edit flow.
   - What's unclear: Whether to add `GET/PATCH /users/me` vs reuse `/:id` convention.
   - Recommendation: Prefer `me` endpoints to remove client-side user-id coupling and reduce accidental cross-user access risk.

3. **Where to place new profile destination in Profile nav group**
   - What we know: Context allows `/profile` or similar route if integrated with existing profile navigation group.
   - What's unclear: Whether `Profile` parent item should route to `/profile` while existing children remain nested.
   - Recommendation: Set parent `profile` destination path to dedicated profile page and preserve children list order under it.

## Sources

### Primary (HIGH confidence)
- `.planning/phases/42-profile-foundation/42-CONTEXT.md` - locked decisions, discretion, scope boundaries
- `.planning/REQUIREMENTS.md` - PROFILE-01 / PROFILE-02 definitions
- `client/package.json` - frontend stack and versions
- `server/package.json` - backend stack and versions
- `server/prisma/schema.prisma` - current `User` model lacks profile fields
- `server/src/main.ts` - global validation and API behavior baseline
- `server/src/users/users.controller.ts` and `server/src/users/users.service.ts` - existing authenticated user read pattern
- `client/src/App.tsx` - protected route registration pattern
- `client/src/components/navigation/navigationModel.ts` and `client/src/components/navigation/routeMatching.ts` - grouped nav and active matching patterns
- `client/src/components/navigation/__tests__/routeMatching.test.ts` and `client/src/components/navigation/__tests__/NavigationBar.*.test.tsx` - nav behavior contracts
- `client/src/services/workHistory.ts` and `client/src/features/work-history/WorkHistoryPage.tsx` - service-layer and page CRUD patterns
- `client/src/features/ui/uiSlice.ts` and `client/src/features/ui/components/SnackbarProvider.tsx` - global snackbar pattern

### Secondary (MEDIUM confidence)
- None.

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - derived directly from workspace `package.json` and active code usage.
- Architecture: HIGH - derived from existing routes, services, controllers, and feature implementations.
- Pitfalls: HIGH - tied to explicit phase constraints plus observed codebase coupling points.

**Research date:** 2026-03-05
**Valid until:** 2026-04-04
