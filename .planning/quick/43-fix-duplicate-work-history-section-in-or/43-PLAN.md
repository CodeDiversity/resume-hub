---
phase: quick
plan: "43"
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/redux/builderSlice.ts
autonomous: true
requirements: []
must_haves:
  truths:
    - "Organize step shows only one work history section even if data has duplicates"
    - "Work history bullets persist correctly after deduplication"
  artifacts:
    - path: "client/src/features/resumes/redux/builderSlice.ts"
      provides: "Section deduplication when setSections is called"
---

<objective>
Fix duplicate work history section appearing in organize step by deduplicating sections when they are set in the builder slice.
</objective>

<context>
@client/src/features/resumes/redux/builderSlice.ts
@client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add deduplication logic to setSections in builderSlice</name>
  <files>client/src/features/resumes/redux/builderSlice.ts</files>
  <action>
    In builderSlice.ts, modify the setSections reducer to deduplicate work history sections before storing.

    The issue: If the sections array contains multiple entries matching isWorkHistorySection (type='work-history' OR title='Work History'), both get rendered in the organize step UI, creating duplicate work history sections.

    The fix: When setSections is called, filter to keep only the FIRST work history section and remove subsequent duplicates:

    ```typescript
    setSections: (state, action: PayloadAction<ResumeSectionNode[]>) => {
      const sections = action.payload;

      // Find all work history section indices (type='work-history' OR title='Work History')
      const workHistoryIndices: number[] = [];
      sections.forEach((section, index) => {
        if (section.type === 'work-history' || section.title === 'Work History') {
          workHistoryIndices.push(index);
        }
      });

      // If there are multiple work history sections, keep only the first and remove duplicates
      if (workHistoryIndices.length > 1) {
        const firstWorkHistoryIndex = workHistoryIndices[0];
        const sectionsWithoutDuplicates = sections.filter((_, index) => !workHistoryIndices.includes(index) || index === firstWorkHistoryIndex);
        state.sections = sectionsWithoutDuplicates;
      } else {
        state.sections = sections;
      }
    },
    ```

    This ensures that when sections are set (from any source - loading resume, merging, etc.), duplicate work history sections are removed before storage.
  </action>
  <verify>npm test -- --filter=builderSlice --run 2>&1 | head -30</verify>
  <done>sections with duplicate work history entries are deduplicated on setSections</done>
</task>

</tasks>

<verification>
- Run builderSlice tests to ensure no regression
- Verify that existing OrganizeSectionsStep tests still pass
</verification>

<success_criteria>
- Tests pass (builderSlice and OrganizeSectionsStep)
- Section deduplication prevents duplicate work history sections in organize step
</success_criteria>

<output>
After completion, create `.planning/quick/43-fix-duplicate-work-history-section-in-or/43-SUMMARY.md`
</output>
