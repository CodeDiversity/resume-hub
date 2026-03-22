---
quick_id: 260322-pwl
type: quick
files_modified:
  - client/src/features/applications/components/ApplicationForm.tsx
must_haves:
  truths:
    - "When editing an application from kanban, the job dropdown shows the correct selected job"
  artifacts:
    - path: "client/src/features/applications/components/ApplicationForm.tsx"
      provides: "Controlled Select components that properly display selected values after reset()"
---

<objective>
Fix ApplicationForm so that editing an application (from kanban click) properly pre-fills the job dropdown. The bug is that Select uses defaultValue which only applies at mount — reset() updates form state but MUI Select doesn't re-render.
</objective>

<tasks>

<task type="auto">
  <name>Fix job dropdown prefilling in ApplicationForm</name>
  <files>
    client/src/features/applications/components/ApplicationForm.tsx
  </files>
  <read_first>
    client/src/features/applications/components/ApplicationForm.tsx
  </read_first>
  <action>
    The bug: `reset()` inside `useEffect` updates form state, but the MUI `Select` uses `defaultValue` which only applies at mount. The dropdown never re-renders with the selected value.

    Fix: Add a `useEffect` that forces the Select to update when `application` changes. The cleanest approach is to add a `watch` call and ensure the Select renders after reset.

    Actually, the simplest reliable fix is to add a `key` prop to the `Select` components based on `application?.id`. When the key changes (switching from new to editing), the Select remounts with the correct `defaultValue`.

    However, the cleanest fix that doesn't require much code change is to make the Selects controlled by adding a `value` prop tied to `watch()`:

    1. Add `const jobValue = watch('jobId');` alongside other watched values
    2. Add `const resumeValue = watch('resumeId');`
    3. Add `const coverLetterValue = watch('coverLetterId');`
    4. Add `const stageValue = watch('stage');`

    5. Change the job Select to use controlled value:
    ```tsx
    <Select
      {...register('jobId')}
      value={jobValue}
      label="Job"
      defaultValue=""
    >
    ```

    But since we're using `register`, we should use `watch` directly. Let me check - `register` returns `ref`, `onChange`, `onBlur`, `name` - not `value`. So we need `watch` for the value.

    Actually, the simplest minimal fix that works: add a `key` to the Select based on `application?.id`:
    ```tsx
    <Select
      {...register('jobId')}
      key={application?.jobId}
      label="Job"
      defaultValue={application?.jobId || ''}
    >
    ```

    Wait, `defaultValue` still won't update. The real fix is to make the Select controlled.

    Full correct fix:
    1. Import `useWatch` from 'react-hook-form' (or use `watch`)
    2. Change each Select to be controlled:
       - Job Select: `value={watch('jobId')}` and remove `defaultValue`
       - Resume Select: `value={watch('resumeId')}` and remove `defaultValue`
       - Cover letter Select: `value={watch('coverLetterId')}` and remove `defaultValue`
       - Stage Select: `value={watch('stage')}` and remove `defaultValue`

    MUI Select with `value={}` prop becomes controlled. The `register` handles `onChange` and `onBlur` still.

    Actually wait - when you use both `value` from `watch` AND `register`, there can be conflicts because `register` doesn't set `value`, it sets up event handlers. But `value` from `watch` sets the value attribute directly. This SHOULD work because:
    - `register('jobId')` returns `{ name: 'jobId', onChange: ..., onBlur: ..., ref: ... }` - no value prop from register
    - `value={watch('jobId')}` sets the value prop directly
    - These don't conflict

    So the fix is to add `watch` and use `value` on each Select to make them controlled.
  </action>
  <verify>
    <automated>grep -n "value={watch" client/src/features/applications/components/ApplicationForm.tsx | head -5</automated>
  </verify>
  <done>
    Select components are now controlled, showing the correct selected value when editing an application.
  </done>
  <acceptance_criteria>
    - ApplicationForm uses watch() to make Selects controlled
    - Job Select shows selected job when editing
    - Resume Select shows selected resume when editing
    - Cover letter Select shows selected template when editing
    - Stage Select shows selected stage when editing
  </acceptance_criteria>
</task>

</tasks>

<success_criteria>
- Editing an application from kanban shows the correct job in the dropdown
- All dropdown fields (job, resume, cover letter, stage) properly pre-fill from the application object
</success_criteria>

<output>
After completion, create `.planning/quick/260322-pwl-fix-kanban-application-click-not-prefill/260322-pwl-SUMMARY.md`
</output>
