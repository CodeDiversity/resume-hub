# Phase 94 Plan: Bullet & Profile Forms Validation

## Goal
Add inline validation to BulletForm and ProfilePage using React Hook Form + zod + MUI helperText.

## Requirements
- **BLTV-01 through BLTV-03**: Bullet validation
- **PROFV-01 through PROFV-04**: Profile validation

## Current State Analysis

### BulletForm (`client/src/features/bullets/components/BulletForm.tsx`)
- Already has manual validation via `validateText()` function
- Uses `useState` for `textError` with onBlur validation
- MAX_BULLET_LENGTH = 500 characters
- Fields: text (required), strength (1-5), tags, workHistories

### ProfilePage (`client/src/pages/ProfilePage.tsx`)
- Already has manual validation via `normalizeUrlValue()` function
- Uses `useState` for `formErrors` and `touched`
- Fields: fullName, email (disabled), phone, city, state, linkedInUrl, portfolioUrl
- URL validation for linkedInUrl and portfolioUrl (normalizes to https://)

## Implementation Steps

### Step 1: Create Bullet Validation Schema
**File**: `shared/src/forms/bullet.schema.ts`

```typescript
import { z } from 'zod';

export const BulletSchema = z.object({
  text: z.string()
    .min(1, 'Content is required')
    .max(500, 'Max 500 characters exceeded'),
  strength: z.number().min(1).max(5),
  tags: z.array(z.string()).default([]),
});

export type BulletDto = z.infer<typeof BulletSchema>;
```

### Step 2: Create Profile Validation Schema
**File**: `shared/src/forms/profile.schema.ts`

```typescript
import { z } from 'zod';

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

export const ProfileSchema = z.object({
  fullName: z.string().min(1, 'Display name is required'),
  email: z.string().email('Invalid email format'),
  phone: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  linkedInUrl: urlSchema,
  portfolioUrl: urlSchema,
});

export type ProfileDto = z.infer<typeof ProfileSchema>;
```

### Step 3: Update BulletForm
**File**: `client/src/features/bullets/components/BulletForm.tsx`

Changes:
1. Import `useForm` from react-hook-form, `zodResolver` from @hookform/resolvers/zod
2. Import `BulletSchema` from shared
3. Replace `useState` for text/strength/tags with `useForm` hook
4. Replace manual `validateText()` with zod validation
5. Update TextField to use `{...register('text')}` with `error={!!errors.text}` and `helperText={errors.text?.message}`
6. Remove manual `textError` state and `handleTextBlur` function

### Step 4: Update ProfilePage
**File**: `client/src/pages/ProfilePage.tsx`

Changes:
1. Import `useForm` from react-hook-form, `zodResolver` from @hookform/resolvers/zod
2. Import `ProfileSchema` from shared
3. Replace manual form state and validation with `useForm` hook
4. Update TextField components to use `{...register('fieldName')}` with `error={!!errors.fieldName}` and `helperText={errors.fieldName?.message}`
5. Remove manual `formErrors`, `touched` state and `normalizeUrlValue`, `buildUpdatePayload` functions

### Step 5: Update Exports
**File**: `shared/src/forms/index.ts`

Add exports for new schemas:
```typescript
export * from './bullet.schema';
export * from './profile.schema';
```

## Files to Modify
1. `shared/src/forms/bullet.schema.ts` (new)
2. `shared/src/forms/profile.schema.ts` (new)
3. `shared/src/forms/index.ts` (update)
4. `client/src/features/bullets/components/BulletForm.tsx` (update)
5. `client/src/pages/ProfilePage.tsx` (update)

## Dependencies
- react-hook-form (already installed)
- @hookform/resolvers (already installed)
- zod (already installed)
