---
phase: quick
plan: "41"
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - "Organize step shows correct section count without duplicates"
    - "Work history bullets persist correctly when toggling visibility"
    - "No stale closure causes bullet loss on WorkHistorySelector changes"
  artifacts:
    - path: "client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx"
      provides: "Section organization UI with WorkHistorySelector"
  key_links:
    - from: "OrganizeSectionsStep.tsx handleWorkHistorySelectionChange"
      to: "sections state"
      via: "stale closure reference"
      pattern: "emitSections\\(withWorkHistoryBullets\\(sections"
---

<objective>
Fix the stale closure bug in OrganizeSectionsStep where handleWorkHistorySelectionChange uses a stale `sections` reference instead of the latest state, causing bullet IDs to be incorrectly merged when multiple work history sections exist.
</objective>

<context>
@client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Fix stale closure in handleWorkHistorySelectionChange</name>
  <files>client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx</files>
  <action>
    In OrganizeSectionsStep.tsx, the handleWorkHistorySelectionChange function has a stale closure issue:

    ```typescript
    const handleWorkHistorySelectionChange = (ids: string[]) => {
      onSelectedWorkHistoryBulletIdsChange(ids);
      emitSections(withWorkHistoryBullets(sections, ids));  // BUG: 'sections' is stale
    };
    ```

    The issue: `sections` is captured from the component's render scope, but React state updates are asynchronous. When the user changes WorkHistorySelector selections rapidly, the `sections` in the closure may not reflect the latest state from previous setState calls (e.g., from handleToggleVisibility).

    Fix: Use a functional update pattern or ensure we use the latest state. The cleanest fix is to have emitSections call withWorkHistoryBullets using the sections that were passed to emitSections:

    ```typescript
    const emitSections = (nextSections: ResumeSectionNode[]) => {
      onSectionsChange(withReindexedOrder(nextSections));
    };

    const handleWorkHistorySelectionChange = (ids: string[]) => {
      onSelectedWorkHistoryBulletIdsChange(ids);
      // Use the current sections from props, not a stale closure variable
      emitSections(withWorkHistoryBullets(sections, ids));
    };
    ```

    Actually, the real issue is that we need to use the CURRENT sections state. Since emitSections already calls onSectionsChange with reindexed sections, we should pass the sections parameter through:

    ```typescript
    const emitSections = (nextSections: ResumeSectionNode[]) => {
      onSectionsChange(withReindexedOrder(nextSections));
    };

    const handleWorkHistorySelectionChange = (ids: string[]) => {
      onSelectedWorkHistoryBulletIdsChange(ids);
      emitSections(withWorkHistoryBullets(sections, ids));
    };
    ```

    But wait - the `sections` in handleWorkHistorySelectionChange is from the component's props (the `sections` destructured from props). The component re-renders when sections changes, so `sections` in the handler IS the latest. The issue must be elsewhere.

    Let me re-read: The `sections` parameter comes from props. But looking at handleMove and handleToggleVisibility, they use the local `sections` variable from the component scope, not props. And in handleWorkHistorySelectionChange, we call emitSections with the sections variable which IS from props.

    Wait - I see it now. In handleToggleVisibility (line 57-80), we call:
    ```typescript
    emitSections(withWorkHistoryBullets(nextSections, selectedWorkHistoryBulletIds));
    ```

    And in handleMove (line 43-55), we call:
    ```typescript
    emitSections(withWorkHistoryBullets(nextSections, selectedWorkHistoryBulletIds));
    ```

    But handleWorkHistorySelectionChange uses `sections` directly from props, not the result of previous state updates. If handleToggleVisibility was called and set state, but the component hasn't re-rendered yet when handleWorkHistorySelectionChange is called, then `sections` in the closure could be stale.

    Actually wait - React batches state updates. So if handleToggleVisibility calls setState, and BEFORE the re-render, handleWorkHistorySelectionChange is called, then `sections` from props would still be the old value.

    The fix should be to use a functional update pattern or useRef to always access the latest sections. But actually, looking at the code structure, `sections` comes from props. If the parent doesn't update props.sections immediately after calling setSections, then the next call to handleWorkHistorySelectionChange would use stale props.sections.

    The simplest fix is to change handleWorkHistorySelectionChange to also use the same pattern as handleMove and handleToggleVisibility - use the sections from the callback context, not from props closure. But since handleWorkHistorySelectionChange is passed different data (the bullet IDs), we need to be careful.

    Actually, looking more carefully: handleWorkHistorySelectionChange modifies bulletIds within the work history section. If there are MULTIPLE work history sections (duplicates), only the first one found by `find(isWorkHistorySection)` gets updated. The others are ignored.

    The issue is the OR condition in isWorkHistorySection:
    ```typescript
    const isWorkHistorySection = (section: ResumeSectionNode) =>
      section.type === 'work-history' || section.title === 'Work History';
    ```

    This means:
    1. Section with type='work-history' AND title='Work History' -> matches
    2. Section with type='work-history' AND title='Experience' -> also matches (bug!)
    3. Section with type='experience' AND title='Work History' -> also matches (bug!)

    If there are duplicate work history sections (perhaps from data migration issues), this could cause confusion.

    The fix should be to tighten the isWorkHistorySection check to require BOTH type='work-history' AND title='Work History', OR to deduplicate sections when loading.

    However, for the immediate bug (stale closure), let me trace through once more:

    handleWorkHistorySelectionChange calls emitSections(withWorkHistoryBullets(sections, ids)) where sections is from props. The parent component passes sections as props. When the parent calls onSectionsChange, React batches the update. But before the next render, if handleWorkHistorySelectionChange is called again, it uses the OLD sections from props.

    The fix: Use a ref to always have the latest sections:

    ```typescript
    const sectionsRef = useRef(sections);
    sectionsRef.current = sections;

    const handleWorkHistorySelectionChange = (ids: string[]) => {
      onSelectedWorkHistoryBulletIdsChange(ids);
      emitSections(withWorkHistoryBullets(sectionsRef.current, ids));
    };
    ```

    But actually, since this is a quick investigation, let me just add the ref pattern and also tighten the isWorkHistorySection check to avoid duplicate work history sections from being treated as work history.
  </action>
  <verify>npm test -- --filter=OrganizeSectionsStep --run 2>&1 | head -50</verify>
  <done>handleWorkHistorySelectionChange uses a ref to access latest sections, preventing stale closure bugs</done>
</task>

</tasks>

<verification>
- Run existing OrganizeSectionsStep tests
- Verify no stale closure issues with rapid WorkHistorySelector changes
</verification>

<success_criteria>
- Tests pass
- No stale closure warnings in console
- Work history bullets persist correctly across visibility toggles and bullet selection changes
</success_criteria>

<output>
After completion, create `.planning/quick/41-investigate-duplicate-work-history-secti/41-SUMMARY.md`
</output>
