---
phase: 92-resume-builder-forms-validation
plan: 01
type: plan
wave: 1
depends_on: []
autonomous: true
requirements:
  - RESMV-01
  - RESMV-02
  - RESMV-03
  - RESMV-04
  - RESMV-05
  - RESMV-06
  - RESMV-07
  - RESMV-08
  - RESMV-09
  - RESMV-10
  - RESMV-11
  - RESMV-12
must_haves:
  truths:
    - "WorkHistoryForm validates company, title, startDate, date range (end >= start)"
    - "ProjectForm validates name, description, date format and range"
    - "EducationForm validates institution, degree, fieldOfStudy, date range"
    - "TrainingForm validates name, provider, date format"
    - "All forms display errors via MUI helperText"
    - "All forms use React Hook Form with zodResolver"
    - "All forms use validation mode 'all' for real-time feedback"
  artifacts: []
---

<objective>
Add inline validation to all resume builder forms (WorkHistoryForm, ProjectForm, EducationForm, TrainingForm) using React Hook Form + zod + MUI helperText.

Current state: Forms use controlled components with manual validate() function
Target state: Forms use React Hook Form with zodResolver and MUI helperText
</objective>

<context>
Phase 90 established the validation pattern using React Hook Form + zod + MUI helperText. Auth forms (LoginForm, RegisterForm) demonstrate the pattern:
- useForm with zodResolver from @hookform/resolvers/zod
- mode: 'all' for validation on change AND submit
- Errors displayed via MUI TextField helperText prop
- Schemas stored in @shared/forms/ directory

This phase applies the same pattern to resume builder forms.
</context>

<gap_analysis>
Current resume builder forms (WorkHistoryForm, ProjectForm, EducationForm, TrainingForm):
- Use controlled state (useState) for form fields
- Have manual validate() function called on submit
- Display errors via MUI helperText but errors only show on submit
- No real-time validation as user types
- No date range validation (end >= start)

Required changes:
- Migrate from controlled useState to React Hook Form
- Create shared Zod schemas in @shared/forms/
- Add date range validation (end date >= start date)
- Change validation mode to 'all' for real-time feedback
</gap_analysis>

<requirements_detail>
RESMV-01 through RESMV-12 validation requirements:

WorkHistoryForm:
- RESMV-01: company - required, non-empty string
- RESMV-02: title - required, non-empty string
- RESMV-03: startDate - required, valid date
- RESMV-04: endDate - required if not isCurrent, valid date, >= startDate

ProjectForm:
- RESMV-05: name - required, non-empty string
- RESMV-06: description - required, non-empty string
- RESMV-07: startDate - required, valid date
- RESMV-08: endDate - valid date if provided, >= startDate

EducationForm:
- RESMV-09: institution - required, non-empty string
- RESMV-10: degree - required, non-empty string
- RESMV-11: fieldOfStudy - required, non-empty string
- RESMV-12: startDate/endDate - valid date range

TrainingForm:
- RESMV-13: name - required (courseName)
- RESMV-14: provider - required
- RESMV-15: startDate - required
</requirements_detail>

<tasks>

<task type="create">
  <name>Task 1: Create shared Zod schemas for resume builder forms</name>
  <files>shared/src/forms/resume.schema.ts</files>
  <action>
    Create @shared/forms/resume.schema.ts with Zod schemas:
    - WorkHistorySchema: company, title, startDate, endDate (optional), isCurrent
    - ProjectSchema: name, description, startDate, endDate (optional), isCurrent
    - EducationSchema: institution, degree, fieldOfStudy, startDate, endDate (optional), isCurrent
    - TrainingSchema: courseName, provider, startDate, endDate (optional), isCurrent
    - Include date range validation (end >= start) using .refine()
    - Export DTO types via z.infer
  </action>
  <verify>
    <manual>Check file exists at shared/src/forms/resume.schema.ts with all 4 schemas</manual>
  </verify>
  <done>Shared schemas created with date range validation</done>
</task>

<task type="auto">
  <name>Task 2: Migrate WorkHistoryForm to React Hook Form</name>
  <files>client/src/features/work-history/components/WorkHistoryForm.tsx</files>
  <action>
    1. Replace useState imports with useForm from react-hook-form
    2. Add zodResolver import from @hookform/resolvers/zod
    3. Import WorkHistorySchema and WorkHistoryDto from @shared/forms/resume.schema
    4. Replace individual state variables with useForm<WorkHistoryDto>({ resolver: zodResolver(WorkHistorySchema), mode: 'all' })
    5. Replace setXxx with register('field') and setValue for controlled fields
    6. Replace errors state with formState: { errors }
    7. Update TextField props: {...register('field')} error={!!errors.field} helperText={errors.field?.message}
    8. Handle isCurrent checkbox with setValue('isCurrent', checked)
    9. Remove manual validate() function
    10. Update isValid calculation to use formState.isValid
  </action>
  <verify>
  <manual>
    - Uses useForm with zodResolver
    - Uses mode: 'all'
    - Shows errors via helperText
    - Validates date range (end >= start)
  </verify>
  <done>WorkHistoryForm uses React Hook Form with zod validation</done>
</task>

<task type="auto">
  <name>Task 3: Migrate ProjectForm to React Hook Form</name>
  <files>client/src/features/projects/ProjectForm.tsx</files>
  <action>
    1. Replace useState imports with useForm from react-hook-form
    2. Add zodResolver import from @hookform/resolvers/zod
    3. Import ProjectSchema and ProjectDto from @shared/forms/resume.schema
    4. Replace individual state variables with useForm<ProjectDto>({ resolver: zodResolver(ProjectSchema), mode: 'all' })
    5. Replace setXxx with register('field') and setValue for controlled fields
    6. Replace errors state with formState: { errors }
    7. Update TextField props: {...register('field')} error={!!errors.field} helperText={errors.field?.message}
    8. Handle isCurrent checkbox with setValue('isCurrent', checked)
    9. Remove manual validate() function and isValidUrl helper
    10. Update isValid calculation to use formState.isValid
  </action>
  <verify>
  <manual>
    - Uses useForm with zodResolver
    - Uses mode: 'all'
    - Shows errors via helperText
    - Validates date range (end >= start)
    - URL validation via Zod schema
  </verify>
  <done>ProjectForm uses React Hook Form with zod validation</done>
</task>

<task type="auto">
  <name>Task 4: Migrate EducationForm to React Hook Form</name>
  <files>client/src/features/education/EducationForm.tsx</files>
  <action>
    1. Replace useState imports with useForm from react-hook-form
    2. Add zodResolver import from @hookform/resolvers/zod
    3. Import EducationSchema and EducationDto from @shared/forms/resume.schema
    4. Replace individual state variables with useForm<EducationDto>({ resolver: zodResolver(EducationSchema), mode: 'all' })
    5. Replace setXxx with register('field') and setValue for controlled fields
    6. Replace errors state with formState: { errors }
    7. Update TextField props: {...register('field')} error={!!errors.field} helperText={errors.field?.message}
    8. Handle isCurrent checkbox with setValue('isCurrent', checked)
    9. Handle Autocomplete for degree - use Controller or setValue
    10. Remove manual validate() function
    11. Update isValid calculation to use formState.isValid
  </action>
  <verify>
  <manual>
    - Uses useForm with zodResolver
    - Uses mode: 'all'
    - Shows errors via helperText
    - Validates date range (end >= start)
    - Degree Autocomplete works with form
  </verify>
  <done>EducationForm uses React Hook Form with zod validation</done>
</task>

<task type="auto">
  <name>Task 5: Migrate TrainingForm to React Hook Form</name>
  <files>client/src/features/training/TrainingForm.tsx</files>
  <action>
    1. Replace useState imports with useForm from react-hook-form
    2. Add zodResolver import from @hookform/resolvers/zod
    3. Import TrainingSchema and TrainingDto from @shared/forms/resume.schema
    4. Replace individual state variables with useForm<TrainingDto>({ resolver: zodResolver(TrainingSchema), mode: 'all' })
    5. Replace setXxx with register('field') and setValue for controlled fields
    6. Replace errors state with formState: { errors }
    7. Update TextField props: {...register('field')} error={!!errors.field} helperText={errors.field?.message}
    8. Handle isCurrent checkbox with setValue('isCurrent', checked)
    9. Remove manual validate() function
    10. Update isValid calculation to use formState.isValid
  </action>
  <verify>
  <manual>
    - Uses useForm with zodResolver
    - Uses mode: 'all'
    - Shows errors via helperText
    - Validates date range (end >= start)
  </verify>
  <done>TrainingForm uses React Hook Form with zod validation</done>
</task>

<task type="verify">
  <name>Task 6: Verify TypeScript compilation</name>
  <action>
    Run TypeScript compiler to verify no type errors:
    cd client && npx tsc --noEmit
  </action>
  <verify>
    <manual>TypeScript compiles without errors</manual>
  </verify>
  <done>All forms compile without TypeScript errors</done>
</task>

</tasks>

<verification>
After all tasks complete:
1. Verify each form uses React Hook Form (useForm hook)
2. Verify each form uses zodResolver with schema from @shared/forms/resume.schema
3. Verify validation mode is 'all' for real-time feedback
4. Verify all required fields show errors via MUI helperText
5. Verify date range validation works (end >= start)
6. Verify TypeScript compiles without errors
</verification>

<success_criteria>
All resume builder forms have inline validation:
- WorkHistoryForm: RESMV-01 through RESMV-04
- ProjectForm: RESMV-05 through RESMV-08
- EducationForm: RESMV-09 through RESMV-12
- TrainingForm: RESMV-13 through RESMV-15

All forms display errors via MUI helperText.
All forms use React Hook Form with mode: 'all'.
</success_criteria>

<output>
After completion, create `.planning/phases/92-resume-builder-forms-validation/92-SUMMARY.md`
</output>
