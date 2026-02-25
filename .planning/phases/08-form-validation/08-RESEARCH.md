# Phase 8: Form Validation - Research

**Researched:** 2026-02-25
**Domain:** React form validation with MUI v7
**Confidence:** HIGH

## Summary

Phase 8 implements inline form validation across all user forms in the Resume Hub application. The project already uses MUI v7 (v7.3.8) with React 19, which provides built-in TextField validation props (error, helperText). No additional validation libraries are strictly required - MUI's native validation pattern is sufficient for the success criteria.

**Primary recommendation:** Implement inline validation using MUI's native `error` and `helperText` props on TextField components, with controlled state for real-time feedback. This aligns with MUI v7 best practices and requires no additional dependencies.

## User Constraints

No CONTEXT.md exists for this phase. All decisions are open for research.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| VAL-01 | Inline validation on login form (email format, password required) | MUI TextField with `error` + `helperText` pattern |
| VAL-02 | Inline validation on registration form (email format, password mismatch) | MUI TextField validation + custom validation logic |
| VAL-03 | Inline validation on bullet creation form (content required, max length) | MUI TextField with `required` + character count validation |
| VAL-04 | Inline validation on job creation form (company required, title required) | MUI TextField with `required` + controlled state validation |
| VAL-05 | All validation errors display using MUI helperText | MUI native `helperText` prop on TextField |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material | 7.3.8 | UI components including TextField | Already installed - provides error/helperText |
| React 19 | 19.2.0 | Form state management | Already in use |

### Supporting
No additional libraries required. MUI's native validation is sufficient.

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| MUI native | react-hook-form + yup/zod | Overkill for current requirements; adds dependency overhead |
| MUI native | formik | Heavy; not needed for simple inline validation |
| Custom validation | Email regex | MUI's type="email" handles basic validation |

**Installation:**
No new packages needed - validation uses existing MUI components.

## Architecture Patterns

### Recommended Project Structure
```
client/src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx      # Add inline validation
│   │   └── RegisterForm.tsx  # Add inline validation
│   ├── bullets/
│   │   └── BulletForm.tsx    # Add inline validation
│   └── jobs/
│       └── JobForm.tsx       # Add inline validation
```

### Pattern 1: MUI Inline Validation
**What:** Use MUI TextField's built-in `error` and `helperText` props for validation display
**When to use:** All form fields requiring validation
**Example:**
```tsx
// Source: MUI v7 documentation pattern
const [emailError, setEmailError] = useState('');
const [email, setEmail] = useState('');

const validateEmail = (value: string) => {
  if (!value) {
    return 'Email is required';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Invalid email format';
  }
  return '';
};

<TextField
  label="Email"
  type="email"
  value={email}
  onChange={(e) => {
    setEmail(e.target.value);
    setEmailError(validateEmail(e.target.value));
  }}
  error={!!emailError}
  helperText={emailError}
  required
/>
```

### Pattern 2: Form-Level Validation
**What:** Validate entire form before submission, prevent submit until valid
**When to use:** Forms with multiple interdependent fields (e.g., password confirmation)
**Example:**
```tsx
// Source: Common React pattern
const [errors, setErrors] = useState<Record<string, string>>({});

const validateForm = () => {
  const newErrors: Record<string, string> = {};
  if (!email) newErrors.email = 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Invalid email';
  if (!password) newErrors.password = 'Password is required';
  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (!validateForm()) return;
  // Proceed with submission
};
```

### Pattern 3: Real-Time Validation
**What:** Validate on blur (field loses focus) for better UX
**When to use:** When you want immediate feedback without premature errors
**Example:**
```tsx
<TextField
  label="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  onBlur={() => setEmailError(validateEmail(email))}
  error={!!emailError}
  helperText={emailError}
/>
```

### Anti-Patterns to Avoid
- **Don't validate on every keystroke:** Shows errors before user finishes typing; use onBlur instead
- **Don't skip client-side validation:** Rely solely on server validation; causes poor UX
- **Don't use Alert for field errors:** Use helperText as specified in VAL-05
- **Don't allow submission with errors:** Disable submit button until validation passes

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Email format validation | Custom regex from scratch | MUI type="email" + simple regex | Browser handles basic validation; simple regex catches edge cases |
| Form state management | Custom useState for each field | React useState (current pattern) | Simple enough for this use case |
| Required field indicators | Custom asterisk logic | MUI `required` prop | Already built into MUI |

**Key insight:** For simple inline validation with MUI, no external libraries are needed. The existing forms already have the structure - just need to add error state and helperText.

## Common Pitfalls

### Pitfall 1: Showing Errors Prematurely
**What goes wrong:** Error messages appear while user is still typing
**Why it happens:** Validating on every onChange event
**How to avoid:** Use onBlur or form-level validation on submit
**Warning signs:** User complains about "annoying" validation

### Pitfall 2: Not Disabling Submit Button
**What goes wrong:** User can submit invalid form despite seeing errors
**Why it happens:** Only showing errors without preventing submission
**How to avoid:** Add disabled prop to submit button based on validation state
**Warning signs:** Error messages show but form submits anyway

### Pitfall 3: Inconsistent Error Display
**What goes wrong:** Some fields use Alert, others use helperText
**Why it happens:** No consistent validation pattern across forms
**How to avoid:** Use helperText for all field-level errors (VAL-05 requirement)

### Pitfall 4: Missing Error State Reset
**What goes wrong:** Errors persist after successful correction
**Why it happens:** Not clearing error state when user corrects input
**How to avoid:** Clear error state onChange or onBlur when validation passes

## Code Examples

### LoginForm Validation
```tsx
// Source: Based on existing LoginForm.tsx
const [emailError, setEmailError] = useState('');
const [passwordError, setPasswordError] = useState('');

const validateEmail = (value: string) => {
  if (!value) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Invalid email format';
  return '';
};

const validatePassword = (value: string) => {
  if (!value) return 'Password is required';
  return '';
};

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const emailErr = validateEmail(email);
  const passwordErr = validatePassword(password);
  setEmailError(emailErr);
  setPasswordError(passwordErr);

  if (emailErr || passwordErr) return;
  // ... submit logic
};

<TextField
  label="Email"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  onBlur={() => setEmailError(validateEmail(email))}
  error={!!emailError}
  helperText={emailError}
  required
/>
// ... similar for password
```

### RegisterForm Validation (with password match)
```tsx
// Source: Based on existing RegisterForm.tsx
const [emailError, setEmailError] = useState('');
const [passwordError, setPasswordError] = useState('');
const [confirmError, setConfirmError] = useState('');

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  // Validate all fields
  const emailErr = validateEmail(email);
  const passwordErr = validatePassword(password);
  const confirmErr = password !== confirmPassword ? 'Passwords do not match' : '';
  // ... set errors and submit if valid
};
```

### BulletForm Validation (with max length)
```tsx
// Source: Based on existing BulletForm.tsx
const MAX_BULLET_LENGTH = 500;
const [textError, setTextError] = useState('');

const validateText = (value: string) => {
  if (!value.trim()) return 'Content is required';
  if (value.length > MAX_BULLET_LENGTH) return `Max ${MAX_BULLET_LENGTH} characters exceeded`;
  return '';
};

<TextField
  label="Bullet Text"
  multiline
  rows={3}
  value={text}
  onChange={(e) => setText(e.target.value)}
  onBlur={() => setTextError(validateText(text))}
  error={!!textError}
  helperText={textError || `${text.length}/${MAX_BULLET_LENGTH}`}
  required
/>
```

### JobForm Validation
```tsx
// Source: Based on existing JobForm.tsx
const [companyError, setCompanyError] = useState('');
const [titleError, setTitleError] = useState('');

const handleSubmit = async () => {
  const companyErr = !company.trim() ? 'Company is required' : '';
  const titleErr = !title.trim() ? 'Title is required' : '';
  setCompanyError(companyErr);
  setTitleError(titleErr);

  if (companyErr || titleErr) return;
  // ... submit logic
};

// Disable button when required fields are empty
<Button
  onClick={handleSubmit}
  disabled={!company.trim() || !title.trim() || submitting}
/>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Browser default validation | MUI custom validation | N/A | More control, consistent UX |
| Alert-based errors | helperText errors | VAL-05 requirement | Consistent with Material Design |
| Submit-first validation | Real-time onBlur | Modern UX | Better user feedback |

**Deprecated/outdated:**
- `error` prop without `helperText`: Incomplete validation pattern
- Validation only on submit: Users prefer immediate feedback

## Open Questions

1. **Character limit for bullet text**
   - What we know: Success criteria mentions "max length exceeded" but doesn't specify limit
   - What's unclear: What is the max length? 280? 500? 1000?
   - Recommendation: Use 500 characters as reasonable limit for bullet points

2. **Email validation strictness**
   - What we know: Standard email regex works for most cases
   - What's unclear: Should we allow all valid RFC 5322 emails or just common patterns?
   - Recommendation: Use simple pattern `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` - catches typos without being overly strict

3. **Password requirements**
   - What we know: RegisterForm currently checks for 6+ characters
   - What's unclear: Should we add uppercase, number, symbol requirements?
   - Recommendation: Keep current 6-character minimum - sufficient for MVP

## Sources

### Primary (HIGH confidence)
- MUI v7 TextField component API - built-in error and helperText props
- React 19 useState hook patterns - existing in codebase
- Material Design form validation guidelines

### Secondary (MEDIUM confidence)
- Common React form validation patterns - industry standard approaches

### Tertiary (LOW confidence)
- N/A - sufficient primary sources available

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - MUI v7 already installed with required validation props
- Architecture: HIGH - Clear patterns from existing forms
- Pitfalls: HIGH - Well-documented validation pitfalls

**Research date:** 2026-02-25
**Valid until:** 2026-03-25 (30 days for stable MUI API)
