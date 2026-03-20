# Phase 97: Phone Format Validation - Research

**Researched:** 2026-03-16
**Domain:** Phone number validation with Zod
**Confidence:** HIGH

## Summary

Phase 97 adds phone number format validation to forms. The only phone number field in the application is in the ProfilePage (user profile). Currently, the phone field uses `z.string().optional()` with no format validation. The app already uses `libphonenumber-js` for phone normalization, which is also available in the shared package for validation. This phase will add proper phone format validation using the existing libphonenumber-js library.

**Primary recommendation:** Add phone validation using `libphonenumber-js` isValidPhoneNumber() within a Zod refine validator, following the existing pattern for URL validation in profile.schema.ts.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PROFV-05 | ProfilePage validates phone number format | Adding phone validation to ProfileSchema |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| zod | ^3.23.8 | Schema validation | Already used throughout app |
| libphonenumber-js | ^1.12.40 | Phone validation | Already installed in shared package |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| react-hook-form | (existing) | Form state management | Existing in client |
| @hookform/resolvers | (existing) | Zod integration for RHF | Existing in client |

**Note:** No new packages needed - libphonenumber-js already installed.

## Architecture Patterns

### Recommended Project Structure
```
shared/src/forms/
├── profile.schema.ts  (MODIFY - add phone validation)
```

### Pattern 1: Phone Validation with Zod + libphonenumber-js
**What:** Add phone format validation using libphonenumber-js
**When to use:** Phone field needs format validation
**Example:**
```typescript
// shared/src/forms/profile.schema.ts
import { z } from 'zod';
import { isValidPhoneNumber, parsePhoneNumberFromString } from 'libphonenumber-js';

const urlSchema = z.string()
  .refine((val) => {
    if (!val) return true; // optional
    try {
      new URL(val.startsWith('http') ? val : `https://${val}`);
      return true;
    } catch {
      return false;
    }
  }, 'Invalid URL format');

// Phone validation - allows empty or valid phone format
const phoneSchema = z.string().refine((val) => {
  if (!val || val.trim() === '') return true; // optional
  // Try parsing with default US country code
  const phoneNumber = parsePhoneNumberFromString(val, 'US');
  return phoneNumber ? isValidPhoneNumber(val, 'US') : false;
}, 'Invalid phone number format');

export const ProfileSchema = z.object({
  fullName: z.string().min(1, 'Display name is required'),
  email: z.string().email('Invalid email format'),
  phone: phoneSchema,
  city: z.string().optional(),
  state: z.string().optional(),
  linkedInUrl: urlSchema,
  portfolioUrl: urlSchema,
});

export type ProfileDto = z.infer<typeof ProfileSchema>;
```

### Pattern 2: Client-Side Form Integration
**What:** Phone validation already works via zodResolver
**When to use:** ProfilePage already uses zodResolver
**Note:** No changes needed to ProfilePage.tsx - validation happens automatically through existing resolver

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Phone validation | Custom regex | libphonenumber-js isValidPhoneNumber() | Handles international formats, edge cases |
| Phone normalization | Custom logic | normalizePhone() already exists in utils | Already implemented |

**Key insight:** libphonenumber-js is already a dependency in the shared package. Using it for validation is the consistent choice and avoids adding regex that doesn't handle all phone formats.

## Common Pitfalls

### Pitfall 1: Overly Strict Validation
**What goes wrong:** Users can't enter phone numbers in various formats
**Why it happens:** Requiring specific format (e.g., always with country code)
**How to avoid:**
- Allow empty (phone is optional)
- Accept multiple formats (with/without country code, with/without dashes)
- Use libphonenumber-js which handles most formats

### Pitfall 2: Country Code Assumptions
**What goes wrong:** Validation fails for international numbers
**Why it happens:** Defaulting to US without allowing other countries
**How to avoid:**
- Try US first, fall back to no country code
- Accept E.164 format (+1 555-123-4567)
- Keep phone optional to avoid blocking users

## Code Examples

### Current (No Validation)
```typescript
// shared/src/forms/profile.schema.ts (current)
phone: z.string().optional(),
```

### Proposed (With Validation)
```typescript
// shared/src/forms/profile.schema.ts (proposed)
const phoneSchema = z.string().refine((val) => {
  if (!val || val.trim() === '') return true;
  const phoneNumber = parsePhoneNumberFromString(val, 'US');
  return phoneNumber ? isValidPhoneNumber(val, 'US') : false;
}, 'Invalid phone number format');

phone: phoneSchema,
```

### ProfilePage Display
```typescript
// ProfilePage.tsx - already configured for validation display
<Controller
  name="phone"
  control={control}
  render={({ field }) => (
    <TextField
      {...field}
      label="Phone Number"
      placeholder="e.g. +1 555-0123"
      error={!!errors.phone}
      helperText={errors.phone?.message}
      fullWidth
    />
  )}
/>
```

Note: No changes needed to ProfilePage.tsx - it already uses zodResolver and displays helperText for errors.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No phone validation | libphonenumber-js validation | Phase 97 | Validates phone format |
| Phone as plain string | Zod schema with refinement | Phase 97 | Consistent with other fields |

## Open Questions

1. **Should we validate for specific country?**
   - What we know: Default is US, normalization uses US
   - What's unclear: Should we support other countries?
   - Recommendation: Keep US default for now, libphonenumber-js is flexible

2. **Should phone be required?**
   - What we know: Currently optional, matches profile use case
   - What's unclear: Any business requirement for required phone?
   - Recommendation: Keep optional for profile

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (client), Jest (server/shared) |
| Config file | client/vitest.config.ts, shared/jest.config.js |
| Quick run command | `npm test` in respective packages |
| Full suite command | `npm run test:cov` (server) / `npm run test:run` (client) |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PROFV-05 | ProfilePage validates phone format | Unit | `npm test -- shared/src/forms/profile.schema.ts` | N - add to existing test |

### Sampling Rate
- **Per task commit:** Schema unit tests
- **Per wave merge:** Full test suite in both client and server
- **Phase gate:** All existing tests pass + new schema tests

### Wave 0 Gaps
- None - shared package test infrastructure already exists

## Sources

### Primary (HIGH confidence)
- Existing codebase: shared/src/forms/profile.schema.ts - current schema
- Existing codebase: shared/src/utils/normalization.ts - existing libphonenumber-js usage
- Existing codebase: client/src/pages/ProfilePage.tsx - form implementation
- Existing codebase: shared/package.json - libphonenumber-js dependency

### Secondary (MEDIUM confidence)
- libphonenumber-js documentation - isValidPhoneNumber API

### Tertiary (LOW confidence)
- General phone validation patterns - well-established

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - all packages already installed
- Architecture: HIGH - follows existing patterns in codebase
- Pitfalls: HIGH - based on existing phone handling

**Research date:** 2026-03-16
**Valid until:** 2026-04-16 (30 days - stable technology)
