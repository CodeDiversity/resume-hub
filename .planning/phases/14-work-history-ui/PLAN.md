---
wave: 1
depends_on: []
files_modified:
  - client/src/features/work-history/components/WorkHistoryCard.tsx
  - client/src/features/work-history/components/WorkHistoryForm.tsx
  - client/src/features/work-history/components/WorkHistoryList.tsx
  - client/src/features/work-history/WorkHistoryPage.tsx
autonomous: true
---

# Plan 14-01: Work History UI (Gap Closure)

**Phase:** 14 - Work History UI
**Created:** 2026-02-27
**Mode:** Gap Closure

## Overview

This plan fixes import path errors in the work history components that are blocking the build. The components are located in `client/src/features/work-history/components/` but incorrectly import from `../../services/workHistory` instead of `../../../services/workHistory` (components are one directory level deeper than the page).

## Gap Summary

The phase cannot achieve its goal because of import path errors in three component files:

| File | Line | Current | Should Be |
|------|------|---------|-----------|
| WorkHistoryCard.tsx | 15 | `../../services/workHistory` | `../../../services/workHistory` |
| WorkHistoryForm.tsx | 14 | `../../services/workHistory` | `../../../services/workHistory` |
| WorkHistoryList.tsx | 3 | `../../services/workHistory` | `../../../services/workHistory` |
| WorkHistoryPage.tsx | 8-9 | `WorkHistory, CreateWorkHistoryDto` | `type WorkHistory, type CreateWorkHistoryDto` |

## Tasks

### Task 1: Fix WorkHistoryCard.tsx Import Path

**File:** `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/components/WorkHistoryCard.tsx`

**Action:** Change line 15 from:
```typescript
import { WorkHistory } from '../../services/workHistory';
```
to:
```typescript
import type { WorkHistory } from '../../../services/workHistory';
```

<verify>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx tsc --noEmit 2>&1 | grep -E "WorkHistoryCard"</verify>

<done>
- Import path corrected from `../../services/workHistory` to `../../../services/workHistory`
- Added `type` keyword for type-only import
- No TypeScript errors in WorkHistoryCard.tsx
</done>

### Task 2: Fix WorkHistoryForm.tsx Import Path

**File:** `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/components/WorkHistoryForm.tsx`

**Action:** Change line 14 from:
```typescript
import { WorkHistory, CreateWorkHistoryDto } from '../../services/workHistory';
```
to:
```typescript
import type { WorkHistory, CreateWorkHistoryDto } from '../../../services/workHistory';
```

<verify>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx tsc --noEmit 2>&1 | grep -E "WorkHistoryForm"</verify>

<done>
- Import path corrected from `../../services/workHistory` to `../../../services/workHistory`
- Added `type` keyword for type-only imports
- No TypeScript errors in WorkHistoryForm.tsx
</done>

### Task 3: Fix WorkHistoryList.tsx Import Path

**File:** `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/components/WorkHistoryList.tsx`

**Action:** Change line 3 from:
```typescript
import { WorkHistory } from '../../services/workHistory';
```
to:
```typescript
import type { WorkHistory } from '../../../services/workHistory';
```

<verify>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx tsc --noEmit 2>&1 | grep -E "WorkHistoryList"</verify>

<done>
- Import path corrected from `../../services/workHistory` to `../../../services/workHistory`
- Added `type` keyword for type-only import
- No TypeScript errors in WorkHistoryList.tsx
</done>

### Task 4: Fix WorkHistoryPage.tsx Type Imports

**File:** `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/work-history/WorkHistoryPage.tsx`

**Action:** Change lines 8-9 from:
```typescript
  WorkHistory,
  CreateWorkHistoryDto,
```
to:
```typescript
  type WorkHistory,
  type CreateWorkHistoryDto,
```

<verify>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx tsc --noEmit 2>&1 | grep -E "WorkHistoryPage"</verify>

<done>
- Added `type` keyword for type-only imports (WorkHistory, CreateWorkHistoryDto)
- No TypeScript verbatimModuleSyntax errors
</done>

## Verification Criteria

Run the full TypeScript build to confirm all work-history related errors are fixed:

```bash
cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx tsc --noEmit 2>&1 | grep -E "work-history"
```

Expected result: No errors related to work-history components.

## Must-Haves (Goal-Backward Verification)

From phase goal: "Users can manage work history entries through the frontend interface"

| Must-Have | Gap Closure Verification |
|-----------|------------------------|
| Build passes | No TypeScript errors in work-history files |
| View all entries | Fixes enable page to render |
| Create new entry | Fixes enable form to submit |
| Edit entry | Fixes enable form to submit |
| Delete entry | Fixes enables card actions |
| Date overlap error | Fixes enables error display |

## Notes

- This is a gap closure plan - the main implementation was done in the original plan
- Only fixing the specific import path and type import issues that block the build
- The relative path fix is needed because components are in `components/` subdirectory (one level deeper than the page file which is at the root of work-history feature folder)
