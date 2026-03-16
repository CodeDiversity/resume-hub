# Stack Research

**Domain:** Form Validation (Zod + React Hook Form)
**Researched:** 2026-03-15
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Zod | 4.3.6 | Schema validation for forms | Already used in shared schemas for API validation; Zod 4 is now stable with improved inference and performance. Aligns with existing backend validation patterns. |
| React Hook Form | 7.71.2 | Form state management | Industry-standard form library for React; uncontrolled inputs provide better performance than controlled components; integrates with existing MUI components. |
| @hookform/resolvers | 5.2.2 | Zod integration for React Hook Form | Official resolver桥接Zod schemas to React Hook Form; enables type-safe form validation without duplicating validation logic. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| MUI Form components | Existing (7.3.8) | Form inputs (TextField, Select, etc.) | Already in use; works with React Hook Form via Controller |
| @hookform/devtools | 7.x | Debug form state | Only during development for debugging complex forms |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Existing shared Zod schemas | Form validation schemas | Reuse existing schemas from `shared/src/*.schema.ts` |
| Existing RTK Query mutations | Form submission | Pass `onSubmit` data to existing `useMutation` hooks |

## Installation

```bash
# Core - Form validation stack
npm install zod react-hook-form @hookform/resolvers

# MUI is already installed - no changes needed
# RTK Query is already in use - no changes needed
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| React Hook Form + Zod | Yup + React Hook Form | Only if team prefers Yup's API; Zod preferred here for type inference and server/client schema reuse |
| React Hook Form | Formik | React Hook Form has better performance (uncontrolled inputs) and lighter bundle; Formik considered legacy |
| New error components | react-hook-form's ErrorMessage component | Use built-in ErrorMessage for simple cases; custom MUI-styled components for consistent UX |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Controlled form inputs (useState per field) | Performance overhead; re-renders on every keystroke | React Hook Form's uncontrolled inputs with register/useController |
| Client-side only validation | Duplicates server validation logic; drift risk | Share Zod schemas between client forms and server API validation |
| Yup for new schemas | Would require maintaining two validation libraries | Zod already in use; unified schema approach |

## Stack Patterns by Variant

**If forms are simple (1-5 fields):**
- Use `useForm` with `zodResolver` directly in component
- Use `errors[field]?.message` for inline errors

**If forms are complex (modal-based, reusable):**
- Use `FormProvider` pattern to share form context
- Create reusable form wrapper component with submit handler

**If integrating with RTK Query:**
- Pass form `onSubmit` handler to RTK Query mutation's `onSubmit`
- Handle mutation errors by setting form errors programmatically via `setError`

## Integration with Existing Stack

### Existing Patterns to Reuse

| Existing | How to Integrate |
|----------|------------------|
| Zod schemas in `shared/src/*.schema.ts` | Import and use directly in form `zodResolver` |
| MUI TextField components | Wrap with `Controller` component from react-hook-form |
| RTK Query mutations | Call mutation.mutate() in form onSubmit handler |
| Feature flag system | Apply to conditionally enable/disable validation fields |

### Controller Pattern for MUI

```typescript
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextField } from '@mui/material';
import { z } from 'zod';
import { SomeExistingSchema } from '@/shared/src/some.schema';

const schema = SomeExistingSchema; // Reuse existing Zod schema

function MyForm() {
  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="email"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Email"
            error={!!errors.email}
            helperText={errors.email?.message}
          />
        )}
      />
    </form>
  );
}
```

### RTK Query Error Handling

```typescript
import { useUpdateResumeMutation } from '@/features/resumes/resumesApi';

function ResumeForm() {
  const [updateResume, { error: rtkError }] = useUpdateResumeMutation();
  const { setError, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(UpdateResumeSchema),
  });

  const onSubmit = async (data) => {
    try {
      await updateResume(data).unwrap();
    } catch (err) {
      // Map server errors to form fields
      if (err?.status === 400 && err?.data?.fieldErrors) {
        Object.entries(err.data.fieldErrors).forEach(([field, message]) => {
          setError(field, { message });
        });
      }
    }
  };

  return <form onSubmit={handleSubmit(onSubmit)}>{/* fields */}</form>;
}
```

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| Zod 4.3.6 | React Hook Form 7.x via @hookform/resolvers 5.x | Works out of the box |
| React Hook Form 7.71.2 | MUI 7.x via Controller | Verified pattern |
| @hookform/resolvers 5.2.2 | Zod 3.x and 4.x | Supports both Zod versions |
| React 19.x | React Hook Form 7.x | Compatible |

---

*Stack research for: Form Validation (Zod + React Hook Form)*
*Researched: 2026-03-15*
