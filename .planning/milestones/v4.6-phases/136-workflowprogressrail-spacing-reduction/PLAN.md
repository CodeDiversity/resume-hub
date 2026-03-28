---
wave: 1
depends_on: []
requirements:
  - UI-01
  - UI-02
  - UI-03
  - UI-04
files_modified:
  - client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx
autonomous: false
---

# Phase 136 Plan: WorkflowProgressRail Spacing Reduction

## Wave 1

### Task 1: Apply WorkflowProgressRail spacing reductions

<read_first>
- `/Users/dev/Documents/resume-hub/client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx` (file being modified; confirm current state before change)
</read_first>

<action>
Apply three targeted spacing reductions to WorkflowProgressRail.tsx:

1. **Line 35 - Paper container padding**: Change `p: 2` to `p: 1.5`
2. **Line 42 - Stack spacing**: Change `spacing={1.25}` to `spacing={0.75}`
3. **Line 67 - Step item vertical padding**: Change `py: 1` to `py: 0.5`
</action>

<acceptance_criteria>
1. `client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx` contains `p: 1.5` at line 35
2. `client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx` contains `spacing={0.75}` at line 42
3. `client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx` contains `py: 0.5` at line 67
4. `cd client && npm run lint:ci` exits 0 with no errors
5. `cd client && npm run test:ci` exits 0 with no failures (if tests exist)
</acceptance_criteria>

<verification>
```bash
# Verify Paper padding
grep -n "p: 1.5" client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx

# Verify Stack spacing
grep -n "spacing={0.75}" client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx

# Verify Step item py
grep -n "py: 0.5" client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx

# Run linting
cd client && npm run lint:ci

# Run tests (if any exist)
cd client && npm run test:ci
```
</verification>

---

## Must-Haves (goal-backward verification)

| Requirement | Implementation | Verification |
|-------------|----------------|--------------|
| UI-01: Step items use tighter vertical padding (py: 0.5) | `py: 0.5` on step item Box at line 67 | `grep -n "py: 0.5" WorkflowProgressRail.tsx` |
| UI-02: Stack spacing reduced (spacing: 0.75) | `spacing={0.75}` on Stack at line 42 | `grep -n "spacing={0.75}" WorkflowProgressRail.tsx` |
| UI-03: Paper padding reduced (p: 1.5) | `p: 1.5` on Paper sx at line 35 | `grep -n "p: 1.5" WorkflowProgressRail.tsx` |
| UI-04: Fits on 768px screen without scrolling | All three spacing reductions combined reduce vertical footprint | Manual browser verification at 768px viewport |
