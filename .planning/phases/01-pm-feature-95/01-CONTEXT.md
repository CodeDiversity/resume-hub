# Phase 1: Password Reset Flow - Context

**Gathered:** 2026-03-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Add forgot password and reset password functionality allowing users to recover their accounts via email-based token. Users request a reset link, receive a time-limited token, and can set a new password.

**Scope:**
- Forgot Password page at /forgot-password route
- Reset Password page at /reset-password route (with token)
- Email token generation and validation
- Password reset email delivery (or console log for dev)
- Token expiry after 1 hour

</domain>

<decisions>
## Implementation Decisions

### Data Model
- Add `PasswordResetToken` model to Prisma schema with fields: `id`, `token` (hashed), `userId`, `expiresAt`, `usedAt` (nullable)
- Token uses crypto.randomBytes(32).toString('hex'), stored as hash using bcrypt
- Add `passwordChangedAt` to User model for JWT invalidation

### User Flow
- POST /auth/forgot-password: Accepts {email}, generates token, logs reset link to console (dev mode) or sends email (prod)
- POST /auth/reset-password: Accepts {token, newPassword}, validates token, hashes new password, marks token as used
- Tokens expire after 1 hour (configurable via env RESET_TOKEN_EXPIRY_MS)

### API Structure
- Use Zod schemas for validation: ForgotPasswordDto, ResetPasswordDto
- Return generic "If account exists, email sent" to prevent email enumeration

### Frontend Pages
- ForgotPasswordPage at /forgot-password (public route - no auth guard)
- ResetPasswordPage at /reset-password/:token (public route)
- Both pages use MUI components consistent with login/register pages

### Security
- Rate limit forgot-password endpoint (max 3 requests per hour per IP)
- Invalidate existing JWTs on password reset (via passwordChangedAt)
- Token can only be used once

### Claude's Discretion
- Email sending implementation - use Brevo (formerly Sendinblue) for both dev and prod
- Exact UI styling - match existing login/register page patterns
- Token delivery method - can be extended later

</decisions>

<specifics>
## Specific Ideas

- Use Brevo for email delivery in both dev and prod
- Generic error messages to prevent email enumeration attacks
- Match existing LoginForm/RegisterForm component patterns

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `server/src/auth/auth.controller.ts` - Controller patterns to follow (NestJS with ZodValidationPipe)
- `server/src/auth/auth.service.ts` - Auth service logic patterns
- `shared/src/forms/auth.schema.ts` - Existing Zod schemas for LoginDto, RegisterDto
- `client/src/features/auth/components/LoginForm.tsx` - MUI form patterns
- `client/src/features/auth/components/RegisterForm.tsx` - MUI form patterns
- `client/src/layouts/PublicLayout.tsx` - Public route wrapper for unauthenticated pages

### Established Patterns
- NestJS controller with ZodValidationPipe for request validation
- DTO pattern with Zod schemas (LoginDto, RegisterDto)
- JWT-based auth with Express
- MUI components for forms
- Public routes under PublicLayout

### Integration Points
- New endpoints: POST /auth/forgot-password, POST /auth/reset-password
- New routes: /forgot-password, /reset-password/:token in client/routes.tsx
- Prisma schema: User model extension, new PasswordResetToken model

</code_context>

<deferred>
## Deferred Ideas

- Password strength indicator UI
- Multiple token support per user (currently one active token at a time)
- Account lockout after multiple failed reset attempts
- Password history (prevent reuse of last N passwords)

</deferred>

---

*Phase: 01-pm-feature-95*
*Context gathered: 2026-03-18*
