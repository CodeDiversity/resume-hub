# Quick Task 35: Investigate Experience Reference in Organize Section

## Question
On the organize section, it appears that experience may point to nothing? Does it actually not point to anything?

## Investigation

### Findings

**Yes, the "Experience" section's `bulletIds` is always empty.** This is a bug.

Here's what happens:

1. **DEFAULT_SECTIONS** in `BuildResumeWorkflow.tsx` (lines 117-154) defines an "Experience" section:
   ```typescript
   {
     title: "Experience",
     bulletIds: [],  // Always starts empty
     visible: true,
     order: 0,
     type: "experience",
   }
   ```

2. **The ExperienceStep** (stage "experience") lets users select bullets from their work history. These are stored in `draft.selections.workHistoryBulletIds`.

3. **The merge function** `mergeWorkHistoryBulletsIntoSections` (lines 203-225) only updates sections where:
   ```typescript
   const isWorkHistorySection = (section: ResumeSectionNode) =>
     section.type === "work-history" || section.title === "Work History";
   ```
   It explicitly skips sections with type "experience"!

4. **No merge function exists** for the "experience" section type. There are merge functions for:
   - `mergeWorkHistoryBulletsIntoSections` → type "work-history"
   - `mergeSkillsIntoSections` → type "skills"
   - `mergeProjectsIntoSections` → type "projects"

   But nothing for type "experience".

5. **Result**: The Experience section's `bulletIds` stays empty (`[]`) throughout the entire workflow, even after the user selects bullets in the ExperienceStep.

### Evidence

Looking at line 106 in TailoringPanel.tsx:
```typescript
const expIdx = draft.sections.findIndex(s => s.type === 'experience');
if (expIdx !== -1 && !draft.sections[expIdx].visible) {
  actions.setSectionVisibility(expIdx, true);
}
```

This code expects the Experience section to have bullets (it auto-shows the section when bullets are added), but there's no merge function to actually populate it.

## Conclusion

**Bug confirmed**: The "Experience" section (type: "experience") in the Organize step never gets populated with bullets. Users select bullets in the "Experience" step, but those bullets only go to the "Work History" section, not the "Experience" section.

To fix this, a `mergeExperienceIntoSections` function would need to be added that populates sections with `type: "experience"` from `draft.selections.workHistoryBulletIds`.
