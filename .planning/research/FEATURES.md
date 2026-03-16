# Feature Research

**Domain:** Form Validation with Zod
**Researched:** 2026-03-15
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Required field validation | Prevents empty submissions, basic data integrity | LOW | Zod: `.min(1)` or `.optional()` |
| Email format validation | Standard expectation, prevents invalid data | LOW | Zod: `.email()` already in use on backend |
| String length limits | Prevents oversized data, UI consistency | LOW | Zod: `.min()`, `.max()` |
| Date validation | Ensures valid date ranges, prevents errors | MEDIUM | Zod: `.date()` or custom parsing |
| Inline error display | Immediate feedback on invalid fields | LOW | MUI: `error` prop + `helperText` |
| Form-level submit validation | Blocks invalid submission, shows all errors | LOW | Validate on submit before API call |
| Error clearing on input | User feels progress when fixing errors | LOW | Clear error when user starts typing again |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Real-time validation (debounced) | Instant feedback feels modern and polished | MEDIUM | Debounce 300-500ms to avoid overwhelming |
| Field-specific validation messages | More helpful than generic "invalid input" | LOW | Zod: `.min(1, "Job title is required")` |
| Cross-field validation | End date must be after start date, etc. | MEDIUM | Zod: `.refine()` with custom validator |
| Visual validation indicators | Green checkmarks for valid fields | LOW | UX enhancement, not critical |
| Auto-save with validation | Preserve work while ensuring validity | HIGH | Requires careful UX to avoid frustration |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Aggressive real-time validation (no debounce) | "Validate immediately" | Annoying while typing, errors flash before user finishes | Debounced validation or validate-on-blur |
| Validating empty fields on every keystroke | "Catch errors early" | Creates false errors before user intends to fill field | Only validate touched fields or on blur |
| Blocking form submission for minor issues | "Data must be perfect" | Prevents saving work-in-progress | Allow optional fields, warn not block |
| Validating everything on every change | "Comprehensive" | Performance issues, poor UX | Lazy validation per field |

## Feature Dependencies

```
[Zod Schema Definition]
    └──requires──> [React Hook Form Integration]
                       └──requires──> [Field-level Error Display]

[Cross-field Validation]
    └──requires──> [Zod .refine() or .superRefine()]

[Real-time Validation]
    └──requires──> [Debounce utility] ──enhances──> [onChange validation]
```

### Dependency Notes

- **Zod Schema Definition requires React Hook Form Integration:** Zod schemas need to be integrated with form state management (likely React Hook Form based on existing code patterns)
- **Cross-field validation requires Zod .refine():** Complex validation logic like date ranges needs Zod's `.refine()` or `.superRefine()`
- **Real-time validation enhances onChange validation:** Adding debounce prevents excessive validation calls while typing

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [ ] Zod schemas for all frontend forms — Centralizes validation logic, matches backend
- [ ] Validate on blur for field-level feedback — Standard UX, not annoying while typing
- [ ] Validate on submit to prevent invalid API calls — Catch all errors before submission
- [ ] Inline error display using MUI error/helperText — Consistent with existing code patterns
- [ ] Required field enforcement — Basic data integrity
- [ ] Email/URL/date format validation — Standard format validation

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] Debounced real-time validation — Add after basic validation is stable
- [ ] Cross-field validation (date ranges) — Enhance as needed for complex forms
- [ ] Custom error messages per field — Improves UX, straightforward to add

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] Green checkmark indicators for valid fields — Visual polish
- [ ] Auto-save with validation — Complex, requires careful UX
- [ ] Complex cross-form validation — Rarely needed

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Zod schemas for forms | HIGH | MEDIUM | P1 |
| Validate on blur | HIGH | LOW | P1 |
| Validate on submit | HIGH | LOW | P1 |
| Inline error display | HIGH | LOW | P1 |
| Required field validation | HIGH | LOW | P1 |
| Format validation (email, URL, date) | HIGH | LOW | P1 |
| Cross-field validation | MEDIUM | MEDIUM | P2 |
| Debounced real-time validation | MEDIUM | MEDIUM | P2 |
| Custom error messages | LOW | LOW | P2 |
| Visual valid indicators | LOW | MEDIUM | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Forms to Validate

Based on codebase analysis, these forms need Zod validation:

| Form | Location | Current Validation | Priority |
|------|----------|---------------------|----------|
| LoginForm | auth | Manual (onBlur) | P1 |
| RegisterForm | auth | Manual (onBlur) | P1 |
| WorkHistoryForm | work-history | Manual (onSubmit) | P1 |
| ProjectForm | projects | Manual (onSubmit) | P1 |
| EducationForm | education | Manual (onSubmit) | P1 |
| TrainingForm | training | Manual (onSubmit) | P1 |
| InterviewForm | interviews | Manual (onSubmit) | P1 |
| ApplicationForm | applications | Manual (onSubmit) | P1 |
| JobForm | jobs | Manual (onSubmit) | P1 |
| BulletForm | bullets | Manual | P1 |
| BulletTemplateForm | bullets | Manual | P2 |
| ProfilePage | pages | Manual | P1 |
| SettingsPage | pages | Manual | P2 |
| EmailForm | components | Manual | P2 |
| QuestionsForm | components | Manual | P2 |

## Sources

- Zod official documentation (zod.dev) — Schema validation patterns
- Existing codebase: `/shared/src/resumes.schema.ts` — Zod patterns already in use
- Existing codebase: `/client/src/features/auth/components/LoginForm.tsx` — Current validation approach
- Existing codebase: `/client/src/features/work-history/components/WorkHistoryForm.tsx` — Form validation patterns
- MUI TextField component — Error display implementation

---

*Feature research for: Form Validation with Zod*
*Researched: 2026-03-15*
