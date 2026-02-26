---
phase: 08-form-validation
plan: 01
wave: 1
depends_on: []
type: implementation
autonomous: true
files_modified: 4
requirements:
  - VAL-01
  - VAL-02
  - VAL-03
  - VAL-04
  - VAL-05
must_haves:
  - Login form shows inline error for invalid email format and missing password using MUI helperText
  - Registration form shows inline error for invalid email format and password mismatch using MUI helperText
  - Bullet creation form shows inline error for empty content and max length exceeded using MUI helperText
  - Job creation form shows inline error for missing company and title using MUI helperText
  - All forms prevent submission until validation passes
---

## Phase 8: Form Validation

### Goals
Users receive immediate, clear validation feedback on all forms using MUI helperText.

---

## Tasks

### Auth Forms (Login & Register)

<task id="1.1" requirement="VAL-01">
<name>Add validation to LoginForm</name>
<files>
  - client/src/components/auth/LoginForm.tsx
</files>
<action>
## Add validation to LoginForm

Add inline validation to the login form:
1. Add error state variables: `emailError` (string), `passwordError` (string)
2. Add `validateEmail` function: checks for non-empty and valid email format using regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
3. Add `validatePassword` function: checks for non-empty
4. Add `onBlur` handlers to email and password fields to trigger validation
5. Update TextField props: add `error={!!emailError}` and `helperText={emailError}` to email field
6. Update TextField props: add `error={!!passwordError}` and `helperText={passwordError}` to password field
7. Modify `handleSubmit` to run full validation before submission
</action>
<verify>
- Email field shows "Email is required" when empty on blur
- Email field shows "Invalid email format" when format is invalid
- Password field shows "Password is required" when empty on blur
- Submit is blocked until both fields pass validation
</verify>
<done>
- Login form shows inline error for invalid email
- Login form shows inline error for missing password
</done>
</task>

<task id="1.2" requirement="VAL-02">
<name>Add validation to RegisterForm</name>
<files>
  - client/src/components/auth/RegisterForm.tsx
</files>
<action>
## Add validation to RegisterForm

Add inline validation to the registration form:
1. Add error state variables: `emailError` (string), `passwordError` (string), `confirmError` (string)
2. Add `validateEmail` function: checks for non-empty and valid email format
3. Add `validatePassword` function: checks for non-empty and minimum 6 characters
4. Add `onBlur` handlers to all three fields
5. Update TextField props: add `error` and `helperText` to email, password, and confirmPassword fields
6. Modify `handleSubmit` to validate all fields inline (replace Alert-based password mismatch with field-level error)
7. On password/confirm mismatch: set `confirmError` to "Passwords do not match"
</action>
<verify>
- Email field shows inline error for invalid format
- Password field shows "Password must be at least 6 characters" inline
- Confirm password field shows "Passwords do not match" inline when mismatched
- Submit is blocked until all validation passes
</verify>
<done>
- Registration form shows inline error for invalid email format
- Registration form shows inline error for password mismatch
</done>
</task>

### Content Forms (Job & Bullet)

<task id="2.1" requirement="VAL-04">
<name>Add validation to JobForm</name>
<files>
  - client/src/components/jobs/JobForm.tsx
</files>
<action>
## Add validation to JobForm

Add inline validation to the job creation form:
1. Add error state variables: `titleError` (string), `companyError` (string)
2. Add `validateTitle` function: checks for non-empty after trim
3. Add `validateCompany` function: checks for non-empty after trim
4. Add `onBlur` handlers to title and company fields
5. Update TextField props: add `error={!!titleError}` and `helperText={titleError}` to title field
6. Update TextField props: add `error={!!companyError}` and `helperText={companyError}` to company field
7. Modify `handleSubmit` to validate both fields before submission
8. Keep button disabled logic but also add visual validation feedback
</action>
<verify>
- Title field shows "Title is required" when empty on blur
- Company field shows "Company is required" when empty on blur
- Validation error appears below the respective field using helperText
</verify>
<done>
- Job creation form shows inline error for missing company
- Job creation form shows inline error for missing title
</done>
</task>

<task id="2.2" requirement="VAL-03">
<name>Add validation to BulletForm</name>
<files>
  - client/src/components/bullets/BulletForm.tsx
</files>
<action>
## Add validation to BulletForm

Add inline validation to the bullet creation form:
1. Add constant: `MAX_BULLET_LENGTH = 500`
2. Add error state variable: `textError` (string)
3. Add `validateText` function: checks for non-empty after trim AND checks max length
4. Add `onBlur` handler to text field
5. Update TextField props: add `error={!!textError}` and `helperText={textError || \`${text.length}/${MAX_BULLET_LENGTH}\`}` to text field
6. Modify `handleSubmit` to validate text before submission
</action>
<verify>
- Text field shows "Content is required" when empty on blur
- Text field shows "Max 500 characters exceeded" when limit exceeded
- Character count displays in helperText (e.g., "125/500")
</verify>
<done>
- Bullet creation form shows inline error for empty content
- Bullet creation form shows inline error for max length exceeded
</done>
</task>

---

## Verification Criteria

### Functional Tests
- [ ] Login with empty email shows "Email is required"
- [ ] Login with invalid email shows "Invalid email format"
- [ ] Login with empty password shows "Password is required"
- [ ] Register with invalid email shows inline error
- [ ] Register with password < 6 chars shows inline error
- [ ] Register with mismatched passwords shows inline error on confirm field
- [ ] Job form with empty title shows "Title is required"
- [ ] Job form with empty company shows "Company is required"
- [ ] Bullet form with empty text shows "Content is required"
- [ ] Bullet form with >500 chars shows "Max 500 characters exceeded"
- [ ] Character count displays in bullet form helperText
- [ ] All validation errors use MUI helperText (not Alert for field errors)

### Integration
- [ ] Forms prevent submission when validation fails
- [ ] Forms allow submission when validation passes
- [ ] Error state clears when user corrects input
