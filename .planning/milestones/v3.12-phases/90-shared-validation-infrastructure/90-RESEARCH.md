# Phase 90: Shared Validation Infrastructure - Research

**Researched:** 2026-03-16
**Domain:** Zod schema-based validation, NestJS + React form validation
**Confidence:** HIGH

## Summary

Phase 90 establishes the shared Zod validation infrastructure for all forms in the application. The project already has foundational pieces in place: Zod is installed in both shared package and server, nestjs-zod is available for server-side validation, and there are existing Zod schemas for resumes and AI operations. This phase creates the remaining schemas for authentication, work history, projects, education, training, jobs, applications, interviews, bullets, and profiles. It also migrates the server from class-validator DTOs to shared Zod schemas and establishes client-side patterns using React Hook Form with zodResolver.

**Primary recommendation:** Create shared Zod schemas in @resume-hub/shared for all validated forms, migrate server to use ZodValidationPipe with shared schemas, and adopt React Hook Form with zodResolver on the client.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- Using Zod schemas in @resume-hub/shared as single source of truth for validation
- React Hook Form with zodResolver for client-side validation
- nestjs-zod for server-side validation using shared schemas
- MUI helperText for inline error display
- Form-level submit validation shows all errors (not first only)

### Claude's Discretion
- Schema organization structure within shared package
- Specific error message wording
- Server error response format details

### Deferred Ideas (OUT OF SCOPE)
- Real-time validation with debounce (FVAL-06, deferred to v2)
- Cross-field validation (FVAL-07, deferred to v2)
- Custom per-field error messages (FVAL-08, deferred to v2)

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| FVAL-01 | Zod validation schemas exist in @resume-hub/shared for all validated forms | Creating schemas in shared/src/forms/ directory |
| FVAL-02 | Server uses shared Zod schemas for API validation instead of class-validator DTOs | Migrate DTOs to use ZodValidationPipe with shared schemas |
| FVAL-03 | Form errors clear when user starts typing in the field | Existing pattern: onChange handler clears error state |
| FVAL-04 | Form shows all validation errors on submit (not just first error) | React Hook Form's mode: 'all' captures all errors |
| FVAL-05 | Server returns structured validation errors that map to form fields | nestjs-zod returns ZodError with field paths |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| zod | ^3.23.8 / ^4.3.6 | Schema validation | Single source of truth for both client and server |
| nestjs-zod | ^5.1.1 | NestJS pipe integration | Already installed, integrates Zod with NestJS |
| react-hook-form | (to install) | Form state management | Industry standard for React forms |
| @hookform/resolvers | (to install) | Zod integration for RHF | Connects Zod schemas to RHF |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| class-validator | ^0.14.3 | Legacy DTOs | Being phased out in favor of Zod |
| class-transformer | ^0.5.1 | Legacy DTOs | Being phased out in favor of Zod |

**Installation:**
```bash
# Client needs these packages
npm install react-hook-form @hookform/resolvers zod

# Server already has nestjs-zod and zod installed
```

## Architecture Patterns

### Recommended Project Structure
```
shared/src/
├── index.ts                      # Main exports
├── resumes.schema.ts             # Existing - Resume schemas
├── ai-resume-assistant.schema.ts # Existing - AI schemas
├── forms/                        # NEW - Form validation schemas
│   ├── index.ts                 # Barrel export
│   ├── auth.schema.ts           # Login, Register
│   ├── work-history.schema.ts   # WorkHistory forms
│   ├── project.schema.ts        # Project forms
│   ├── education.schema.ts      # Education forms
│   ├── training.schema.ts       # Training forms
│   ├── job.schema.ts            # Job forms
│   ├── application.schema.ts    # Application forms
│   ├── interview.schema.ts      # Interview forms
│   ├── bullet.schema.ts        # Bullet forms
│   └── profile.schema.ts        # Profile forms
└── utils/
    └── normalization.ts          # Existing utilities
```

### Pattern 1: Shared Zod Schema with Type Inference
**What:** Define Zod schema in shared package with type export
**When to use:** All validation schemas should follow this pattern
**Example:**
```typescript
// shared/src/forms/auth.schema.ts
import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
}).strict();

export type LoginDto = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
}).strict();

export type RegisterDto = z.infer<typeof RegisterSchema>;
```

### Pattern 2: Server-Side Validation with nestjs-zod
**What:** Use ZodValidationPipe with shared schemas
**When to use:** All API endpoints requiring validation
**Example:**
```typescript
// server/src/auth/auth.controller.ts
import { ZodValidationPipe } from 'nestjs-zod';
import { LoginSchema, RegisterSchema } from '@shared/forms/auth.schema';

@Controller('auth')
export class AuthController {
  @Post('login')
  @UsePipes(ZodValidationPipe)
  async login(@Body() data: LoginSchema) {
    // data is validated and typed
    return this.authService.login(data);
  }

  @Post('register')
  @UsePipes(ZodValidationPipe)
  async register(@Body() data: RegisterSchema) {
    return this.authService.register(data);
  }
}
```

### Pattern 3: Client-Side Form with React Hook Form + zodResolver
**What:** Use React Hook Form with zodResolver for client validation
**When to use:** All forms that need client-side validation
**Example:**
```typescript
// client/src/features/auth/components/LoginForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoginSchema, LoginDto } from '@shared/forms/auth.schema';
import { z } from 'zod';

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginDto>({
    resolver: zodResolver(LoginSchema),
    mode: 'onBlur', // Validate on blur for immediate feedback
  });

  const onSubmit = async (data: LoginDto) => {
    try {
      await login(data).unwrap();
    } catch (error) {
      // Handle server errors
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <TextField
        {...register('email')}
        label="Email"
        error={!!errors.email}
        helperText={errors.email?.message}
      />
      <TextField
        {...register('password')}
        label="Password"
        type="password"
        error={!!errors.password}
        helperText={errors.password?.message}
      />
    </form>
  );
}
```

### Pattern 4: Error Clearing on Input (FVAL-03)
**What:** Clear field error when user starts typing
**When to use:** All forms should clear individual field errors on change
**Example:**
```typescript
// With React Hook Form, errors clear automatically when field is modified
// If using manual validation:
<TextField
  value={email}
  onChange={(e) => {
    setEmail(e.target.value);
    if (emailError) setEmailError(''); // Clear error on change
  }}
  error={!!emailError}
  helperText={emailError}
/>
```

### Pattern 5: Show All Errors on Submit (FVAL-04)
**What:** Display all validation errors, not just the first one
**When to use:** All form submissions should show all errors
**Example:**
```typescript
// React Hook Form with mode: 'all' shows all errors
const { formState: { errors } } = useForm({
  resolver: zodResolver(schema),
  mode: 'all', // Validates all fields on submit
});

// All errors are available in errors object
{errors.email && <span>{errors.email.message}</span>}
{errors.password && <span>{errors.password.message}</span>}
```

### Anti-Patterns to Avoid
- **Duplicate validation logic:** Never replicate Zod schema rules in both client and server - use shared schemas
- **class-validator mixed with Zod:** Choose one approach; mixing causes confusion
- **Validation only on client:** Always validate on server - client validation is UX only
- **First-error-only validation:** Show all errors to help users fix multiple issues

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Email validation | Custom regex | Zod's `.email()` | Handles edge cases, internationalization |
| Date validation | Custom parsers | Zod's `.date()` or `.coerce.date()` | Proper date handling with timezone support |
| String length | Manual checks | Zod's `.min()`, `.max()` | Consistent, composable validation |
| Enum validation | Array includes check | Zod's `.enum()` or `.nativeEnum()` | Type-safe, IDE autocomplete |
| Optional fields | Manual undefined checks | Zod's `.optional()` | Proper optional handling with type inference |
| Error formatting | Custom error messages | Zod's built-in error system | Consistent error structure |

**Key insight:** Zod provides comprehensive validation primitives that handle edge cases better than custom solutions. The shared schema approach ensures consistency between client and server validation.

## Common Pitfalls

### Pitfall 1: Schema Version Mismatch
**What goes wrong:** Client and server use different versions of shared schemas, causing validation failures
**Why it happens:** Schema changes aren't synced, or package isn't properly rebuilt
**How to avoid:**
- Ensure shared package is rebuilt after schema changes
- Use consistent Zod versions across packages
- Add schema version checks if needed

### Pitfall 2: Partial Validation Issues
**What goes wrong:** Optional fields cause unexpected validation failures
**Why it happens:** Using `.partial()` incorrectly or not handling optional fields properly
**How to avoid:**
- Define separate schemas for create vs update operations
- Use `.optional()` for truly optional fields
- Be explicit about what can be null vs undefined

### Pitfall 3: Date Handling
**What goes wrong:** Dates from JSON don't validate as Date objects
**Why it happens:** JSON serialization converts dates to strings
**How to avoid:**
- Use `.string().datetime()` for ISO date strings
- Use `.coerce.date()` to automatically coerce strings to dates
- Be consistent about date format (ISO 8601 recommended)

### Pitfall 4: Server Error Response Format
**What goes wrong:** Client can't map server validation errors to form fields
**Why it happens:** Error format from nestjs-zod isn't mapped to client expectations
**How to avoid:**
- nestjs-zod returns ZodError with issues array containing path and message
- Map errors in RTK Query baseQuery or error transformer

## Code Examples

### Server Error Response (nestjs-zod default)
```typescript
// When validation fails, nestjs-zod returns:
{
  "message": "Validation failed",
  "errors": [
    {
      "path": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Client Error Handling
```typescript
// In RTK Query baseQuery or service
const mapServerErrors = (error: unknown) => {
  if (error && typeof error === 'object' && 'errors' in error) {
    const zodErrors = (error as { errors: Array<{ path: string; message: string }> }).errors;
    const fieldErrors: Record<string, string> = {};
    zodErrors.forEach(({ path, message }) => {
      fieldErrors[path] = message;
    });
    return fieldErrors;
  }
  return { _form: 'An error occurred' };
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| class-validator DTOs | Zod schemas | v3.12 (this phase) | Single source of truth, TypeScript inference |
| Manual React form state | React Hook Form | v3.12 (this phase) | Better performance, easier validation |
| Server-only validation | Shared schemas | v3.12 (this phase) | Consistent validation, DRY |
| First-error-only display | Show all errors | v3.12 (existing in some forms) | Better UX |

**Deprecated/outdated:**
- class-validator: Being replaced by Zod schemas
- Manual useState validation in React: Being replaced by React Hook Form

## Open Questions

1. **Schema organization granularity**
   - What we know: Schemas should be grouped by domain (auth, work-history, etc.)
   - What's unclear: Should each form have its own file or be combined?
   - Recommendation: Separate files per domain for clarity and tree-shaking

2. **Shared package build process**
   - What we know: shared package needs to be built before server/client
   - What's unclear: How to ensure smooth DX during development
   - Recommendation: Use workspace references or watch mode

3. **Error message customization**
   - What we know: Zod supports custom error messages
   - What's unclear: Should messages be in schemas or separate config?
   - Recommendation: Keep in schemas for simplicity initially

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (client), Jest (server) |
| Config file | client/vitest.config.ts, server/jest.config.js |
| Quick run command | `npm test` in respective packages |
| Full suite command | `npm run test:cov` (server) / `npm run test:run` (client) |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FVAL-01 | Schemas exist in @resume-hub/shared | Unit | `npm run test -- shared/src/forms/` | N/A - infrastructure |
| FVAL-02 | Server uses ZodValidationPipe | Integration | Server tests verify pipe usage | Part of existing test suite |
| FVAL-03 | Errors clear on input | Unit | `npm run test:run -- LoginForm` | N - new tests needed |
| FVAL-04 | All errors shown on submit | Unit | `npm run test:run -- LoginForm` | N - new tests needed |
| FVAL-05 | Server returns structured errors | Integration | Server API tests | N - new tests needed |

### Sampling Rate
- **Per task commit:** Schema unit tests in shared package
- **Per wave merge:** Full test suite in both client and server
- **Phase gate:** All existing tests pass + new schema tests

### Wave 0 Gaps
- [ ] `shared/src/forms/` - New directory for validation schemas
- [ ] `shared/src/forms/__tests__/` - Unit tests for schemas
- [ ] Test infrastructure already exists - no additional setup needed

## Sources

### Primary (HIGH confidence)
- Existing codebase: server/src/resumes/resume-ai.controller.ts - shows nestjs-zod usage
- Existing codebase: shared/src/resumes.schema.ts - existing Zod schema patterns
- Existing codebase: client/src/features/auth/components/LoginForm.tsx - current validation approach

### Secondary (MEDIUM confidence)
- nestjs-zod npm page - package documentation (accessed 2026-03-16)
- Zod documentation - schema patterns and type inference

### Tertiary (LOW confidence)
- General React Hook Form patterns - well-established in React ecosystem

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - all packages already in use or well-established
- Architecture: HIGH - existing patterns in codebase guide implementation
- Pitfalls: HIGH - based on existing codebase issues

**Research date:** 2026-03-16
**Valid until:** 2026-04-16 (30 days - stable technology)
