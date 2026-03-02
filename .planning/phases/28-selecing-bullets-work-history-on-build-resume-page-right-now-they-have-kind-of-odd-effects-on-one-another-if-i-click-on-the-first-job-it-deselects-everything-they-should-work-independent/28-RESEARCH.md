# Phase 28: Fix Bullet/Work History Selection Bug - Research

**Researched:** 2026-03-02
**Domain:** React State Management / Bug Fix
**Confidence:** HIGH

## Summary

This phase addresses a bug where selecting bullets or work history entries on the Build Resume page causes unexpected deselection behavior. Specifically, clicking on the first job deselects everything else. The root cause is identified in the ResumeBuilder component: a shared `handleBulletSelectionChange` function that handles selection changes from both WorkHistorySelector and BulletSelector, but incorrectly resets the sections array without preserving the Work History section.

**Primary recommendation:** Separate the selection handling for Work History bullets from regular bullets, and preserve the Work History section when updating section bullet distributions.

## User Constraints

No explicit user constraints found. This is a bug fix phase.

## Root Cause Analysis

### The Bug Location

File: `/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/ResumeBuilder.tsx`

Lines 267-282:

```typescript
const handleBulletSelectionChange = (ids: string[]) => {
  setSelectedBulletIds(ids);
  // Auto-distribute bullets to sections
  const len = ids.length;
  const experienceBullets = ids.slice(0, Math.ceil(len / 2));
  const projectBullets = ids.slice(Math.ceil(len / 2), Math.ceil(len * 0.75));
  const skillsBullets = ids.slice(Math.ceil(len * 0.75));

  setSections([
    { title: 'Experience', bulletIds: experienceBullets, visible: true },
    { title: 'Projects', bulletIds: projectBullets, visible: true },
    { title: 'Skills', bulletIds: skillsBullets, visible: true },
    { title: 'Education', bulletIds: [], visible: true },
    { title: 'Training', bulletIds: [], visible: true },
  ]);
};
```

### Why It Causes the Bug

1. **Shared Callback**: The same `handleBulletSelectionChange` function is passed to both `WorkHistorySelector` (line 351) and `BulletSelector` (line 370)

2. **Lost Work History Section**: When WorkHistorySelector toggles job bullets, this handler:
   - Receives the new bullet IDs from WorkHistorySelector
   - Re-divides ALL selected bullets into Experience/Projects/Skills
   - Sets a new sections array with only 5 sections (Experience, Projects, Skills, Education, Training)
   - **The Work History section is NOT included in the new array**
   - This causes the Work History section to effectively disappear/reset

3. **Interaction Between Selectors**: Since both selectors update the same `selectedBulletIds` state, toggling in one can trigger updates that appear to affect the other, especially when the sections get reset

### Code Context

**WorkHistorySelector** (`/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/WorkHistorySelector.tsx`):
- Manages selection via `selectedBulletIds` array (line 43)
- `handleJobToggle` (lines 304-325) correctly toggles all bullets for a job by merging/filtering from existing selection
- `handleBulletToggle` (lines 328-336) correctly toggles individual bullets
- Both call `onSelectionChange(newSelectedIds)` with the updated array

**BulletSelector** (`/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/resumes/components/BulletSelector.tsx`):
- Has its own local state `localSelected` (line 130)
- Properly syncs with parent via `useEffect` (lines 151-153)
- `handleToggle` (lines 162-168) toggles individual bullets correctly

## Standard Stack

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 18.x | UI Framework | Core framework |
| MUI (Material-UI) | 5.x | Component Library | Already in use |
| @dnd-kit | 6.x | Drag and Drop | Already in use |
| TypeScript | 5.x | Type Safety | Already in use |

## Architecture Patterns

### Recommended Fix Pattern: Separate Selection Handlers

Instead of a single shared `handleBulletSelectionChange`, create separate handlers:

```typescript
// Handler for Work History bullets only
const handleWorkHistorySelectionChange = (ids: string[]) => {
  setSelectedBulletIds((prev) => {
    // Keep non-work-history bullets, add/remove work history bullets
    const nonWHBullets = prev.filter(id => !workHistoryBulletIds.includes(id));
    return [...nonWHBullets, ...ids];
  });
  // Update Work History section specifically
  setSections(prev => prev.map(section =>
    section.title === 'Work History'
      ? { ...section, bulletIds: ids }
      : section
  ));
};

// Handler for regular bullets (BulletSelector)
const handleBulletSelectionChange = (ids: string[]) => {
  // Keep work history bullets, update regular bullets
  const whBulletIds = getWorkHistoryBulletIds();
  const whBullets = selectedBulletIds.filter(id => whBulletIds.includes(id));
  setSelectedBulletIds([...whBullets, ...ids]);

  // Auto-distribute regular bullets to sections
  const regularBullets = ids; // bullets from BulletSelector
  // ... existing section distribution logic
};
```

### Alternative: Preserve Sections When Updating

```typescript
const handleBulletSelectionChange = (ids: string[], source?: 'workHistory' | 'bullets') => {
  setSelectedBulletIds(ids);

  // Always preserve Work History section
  const workHistorySection = sections.find(s => s.title === 'Work History');

  if (source === 'workHistory') {
    // When Work History selector changes, update only Work History section
    setSections(prev => prev.map(section =>
      section.title === 'Work History'
        ? { ...section, bulletIds: ids }
        : section
    ));
  } else {
    // When BulletSelector changes, redistribute to other sections
    // but keep Work History section intact
    const len = ids.length;
    // ... distribution logic
    setSections(prev => prev.map(section => {
      if (section.title === 'Work History') {
        return workHistorySection; // Preserve
      }
      // ... update other sections
    }));
  }
};
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Selection state | Custom buggy state | React useState/useReducer with proper merge logic | Already using React state |
| Section distribution | Complex manual slicing | Simple preserve-when-updating pattern | Easier to maintain |

**Key insight:** The bug is not about complex state management - it's about not preserving existing state when updating. Simple fix: preserve Work History section when updating sections array.

## Common Pitfalls

### Pitfall 1: Shared Handler for Multiple Sources
**What goes wrong:** One handler tries to handle two different use cases, causing side effects
**Why it happens:** Both selectors need to update the same `selectedBulletIds`, so they were given the same handler
**How to avoid:** Pass source identifier or create separate handlers
**Warning signs:** Adding a feature breaks unrelated feature; state seems to reset unexpectedly

### Pitfall 2: Overwriting State Instead of Merging
**What goes wrong:** Calling `setSections([...])` replaces entire array instead of updating specific section
**Why it happens:** Simpler code - just set the whole array rather than finding and updating one section
**How to avoid:** Use immutable update patterns: `setSections(prev => prev.map(s => s.title === 'X' ? {...s, bulletIds: newIds} : s))`

### Pitfall 3: Not Distinguishing Bullet Sources
**What goes wrong:** Work History bullets and regular bullets are treated identically
**Why it happens:** Both are stored in the same `selectedBulletIds` array
**How to avoid:** Track which bullets came from which source, or update sections granularly

## Code Examples

### Example: Proper Section Update Preserving Others

```typescript
// Instead of:
setSections([
  { title: 'Experience', bulletIds: experienceBullets, visible: true },
  { title: 'Projects', bulletIds: projectBullets, visible: true },
  // ... Work History is LOST
]);

// Use:
setSections(prev => {
  // Find current Work History section to preserve
  const workHistorySection = prev.find(s => s.title === 'Work History');

  return prev.map(section => {
    if (section.title === 'Work History') {
      return workHistorySection || section; // Preserve or use existing
    }
    if (section.title === 'Experience') {
      return { ...section, bulletIds: experienceBullets };
    }
    // ... other sections
    return section;
  });
});
```

### Example: Separate Handlers Pattern

```typescript
// In ResumeBuilder
<WorkHistorySelector
  selectedBulletIds={selectedBulletIds}
  onSelectionChange={handleWorkHistorySelectionChange}  // Separate handler
  sectionVisible={sections.find(s => s.title === 'Work History')?.visible !== false}
/>

<BulletSelector
  bullets={bullets}
  selectedIds={selectedBulletIds}
  onSelectionChange={handleBulletSelectionChange}  // Different handler
  jobId={selectedJobId || undefined}
/>
```

## Open Questions

1. **Should Work History bullets be auto-distributed?**
   - Current behavior: Work History bullets go to Work History section only
   - The auto-distribution in `handleBulletSelectionChange` applies to all bullets, but Work History should stay separate
   - Recommendation: Keep Work History bullets separate from auto-distribution

2. **Should BulletSelector show Work History bullets?**
   - Currently BulletSelector shows all bullets from the bullets library
   - WorkHistorySelector shows bullets linked to jobs
   - These are potentially overlapping sets
   - Recommendation: Clarify the relationship - are these the same bullets or different?

3. **Persistence of Work History section bulletIds**
   - The Work History section's bulletIds in the sections array should mirror what's selected in WorkHistorySelector
   - Need to verify this is working correctly after fix

## Sources

### Primary (HIGH confidence)
- Code analysis of ResumeBuilder.tsx - lines 267-282 (the buggy handler)
- Code analysis of WorkHistorySelector.tsx - selection logic
- Code analysis of BulletSelector.tsx - selection logic

### Secondary (MEDIUM confidence)
- React documentation on state management best practices

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Using existing project stack
- Architecture: HIGH - Clear fix pattern identified
- Pitfalls: HIGH - Root cause clearly identified in code

**Research date:** 2026-03-02
**Valid until:** 90 days (bug fix, not feature development)
