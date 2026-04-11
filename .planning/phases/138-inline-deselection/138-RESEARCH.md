# Phase 138: Inline Deselection - Research

**Researched:** 2026-03-26
**Domain:** Interactive UI state management, MUI component patterns, Redux state synchronization
**Confidence:** HIGH

## Summary

Phase 138 extends the Phase 137 Quick Setup Shell with interactive toggle cards that allow users to deselect entire sections or individual items without navigating away. The key technical challenges are: (1) wiring section toggle state to Redux draft actions, (2) building inline item pickers using existing MUI patterns (Chip grids for Skills/Projects, Accordion lists for Work History), (3) handling empty section states with "Add" affordances per ORG-02, and (4) synchronizing cover letter mode (Auto-Pilot/Manual) with the coverLetter draft object. All patterns are already established in the codebase -- no new libraries are needed.

**Primary recommendation:** Build four interactive section card components (WorkHistoryCard, ProjectsCard, SkillsCard, CoverLetterCard) as child components of QuickSetupShell, each managing local expanded/toggle state and dispatching Redux actions via useResumeBuilderDraft.

---

## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Section cards have BOTH a toggle switch AND an expand arrow; toggle excludes entire section (empty array when OFF); expand reveals inline item picker; expand disabled when toggle is OFF
- **D-02:** Cover Letter card has on/off toggle revealing Auto-Pilot / Manual radio buttons inline; OFF sets coverLetter.enabled=false
- **D-03:** Empty sections show collapsed card with "Add [Item]" button and dashed border
- **D-04:** Skills deselection uses MUI Chip with onDelete prop in a wrap grid
- **D-05:** Work History deselection uses Accordion pattern per WorkHistorySelector.tsx
- **D-06:** Projects deselection uses Chip grid with X (mirrors skills pattern)
- **D-07:** Toggle OFF sets empty array; toggle ON populates with all items (or smart defaults after Phase 140); expand state does NOT affect draft
- **D-08 through D-10:** Scope boundaries - smart defaults highlighting (DEF-02/03) is Phase 140, drag-and-drop is Phase 139, review summary is Phase 141

### Claude's Discretion

- Component internal state management approach (local React state vs. derived from Redux)
- Exact styling of the "Add" affordance button and dashed border card
- How to handle work history data fetching within the WorkHistoryCard component

### Deferred Ideas (OUT OF SCOPE)

None -- discussion stayed within phase scope

---

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| QS-02 | Quick Setup shows toggles for Work History, Projects, Skills, Cover Letter | MUI Switch components already used in codebase; QuickSetupShell.tsx lines 135-154 shell ready for interactive cards |
| QS-03 | User can toggle off any section to deselect all items | Redux actions: setSelectedSkillIds([]), setSelectedProjectIds([]), setWorkHistoryBulletIds([]) via useResumeBuilderDraft |
| QS-04 | User can expand collapsed section to deselect specific items inline | Accordion pattern from WorkHistorySelector.tsx (lines 105-391); Chip onDelete from MUI; both patterns already in codebase |
| QS-05 | User can toggle Cover Letter on/off and select Auto-Pilot or Manual mode | updateCoverLetterDraft action in builderSlice.ts; createEmptyCoverLetterDraft() pattern |
| ORG-02 | Empty sections (no content) are collapsed but visible with "Add" affordance | Dashed-border Paper pattern described in D-03; "Add Skills" prompt described in D-04 |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| MUI v5 (Chip, Switch, Paper, Accordion, AccordionSummary, AccordionDetails) | existing | Interactive cards, toggles, removable chips | Already used extensively in codebase |
| Redux Toolkit (builderSlice) | existing | Draft state for selections | Already wired in Phase 137 |
| React state (useState) | existing | Local UI state (expanded, toggle) | Appropriate for component-local UI state |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/icons-material/ExpandMoreRounded | existing | Expand chevron icon | D-01 expand arrow pattern (per LegalPageLayout.tsx) |
| skillsApi.useGetSkillsQuery | existing | Fetch skills list for picker | Populate SkillsCard inline picker |
| services/projects.getProjects | existing | Fetch projects list | Populate ProjectsCard inline picker |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Local React state for expanded toggles | Redux slice for UI state | Redux would over-engineer transient UI state; local useState is appropriate |
| Modal for item selection | Inline expand (chosen) | D-01 specifically requires inline picker; modal would violate the UX contract |

**No new npm packages required.** Per STATE.md [v4.6]: "No new npm packages -- existing stack covers all requirements."

---

## Architecture Patterns

### Recommended Project Structure

```
client/src/features/resumes/components/build-resume/
├── QuickSetupShell.tsx              # Extended with interactive cards (existing, modified)
├── SectionCards/
│   ├── WorkHistoryCard.tsx          # NEW: toggle + expand + accordion picker
│   ├── ProjectsCard.tsx             # NEW: toggle + expand + chip grid picker
│   ├── SkillsCard.tsx               # NEW: toggle + expand + chip grid picker
│   └── CoverLetterCard.tsx          # NEW: toggle + radio sub-mode
├── __tests__/
│   ├── QuickSetupShell.test.tsx     # Extended with new interaction tests (existing)
│   └── SectionCards.test.tsx        # NEW: tests for each card component
```

### Pattern 1: Section Toggle Card

**What:** A card with a left-side Switch, center section name + item count, right-side expand chevron. Toggle controls section inclusion; expand reveals inline picker.

**When to use:** All four section cards (Work History, Projects, Skills, Cover Letter)

**Example structure:**
```tsx
// QuickSetupShell.tsx local state
const [skillsExpanded, setSkillsExpanded] = useState(false);
const [skillsToggleOn, setSkillsToggleOn] = useState(true);
const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);

// Card layout (mirrors existing shell, lines 135-154):
<Paper variant="outlined" sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
  <Switch checked={skillsToggleOn} onChange={(_, checked) => {
    setSkillsToggleOn(checked);
    if (!checked) {
      setSelectedSkillIds([]);  // D-07: empty array when OFF
      actions.setSelectedSkillIds([]);
    }
  }} />
  <Box sx={{ flex: 1, mx: 2 }}>
    <Typography>Skills</Typography>
    <Typography variant="caption" color="text.secondary">
      {selectedSkillIds.length} selected
    </Typography>
  </Box>
  <IconButton
    onClick={() => setSkillsExpanded(skillsToggleOn ? !skillsExpanded : false)}
    disabled={!skillsToggleOn}  // D-01: disabled when OFF
  >
    <ExpandMoreRoundedIcon sx={{ transform: skillsExpanded ? 'rotate(180deg)' : 'none' }} />
  </IconButton>
</Paper>

// Expanded picker below card when skillsExpanded=true
{skillsExpanded && skillsToggleOn && (
  <Card sx={{ mt: 1, p: 2 }}>
    {/* inline picker content */}
  </Card>
)}
```

### Pattern 2: Skills/Projects Chip Grid with X

**What:** MUI Stack of Chips with `onDelete` prop. Each chip removal updates selected IDs in local state and dispatches Redux action.

**When to use:** Skills deselection (D-04) and Projects deselection (D-06)

**Example:**
```tsx
// Source: existing MUI Chip onDelete pattern (D-04)
const handleSkillDelete = (skillId: string) => {
  const next = selectedSkillIds.filter(id => id !== skillId);
  setSelectedSkillIds(next);
  actions.setSelectedSkillIds(next);
};

<Stack direction="row" flexWrap="wrap" gap={1}>
  {allSkills
    .filter(skill => selectedSkillIds.includes(skill.id))
    .map(skill => (
      <Chip
        key={skill.id}
        label={skill.name}
        onDelete={() => handleSkillDelete(skill.id)}
        // color, variant per MUI conventions
      />
    ))}
</Stack>

// Empty state per D-04: "Add Skills" prompt when none selected
{selectedSkillIds.length === 0 && (
  <Button startIcon={<AddIcon />}>Add Skills</Button>
)}
```

### Pattern 3: Work History Accordion List

**What:** Uses SortableJobAccordion pattern from WorkHistorySelector.tsx (lines 105-391) -- MUI Accordion with AccordionSummary (job title, company, date range, checkbox) and AccordionDetails (bullet list with checkboxes).

**When to use:** Work History inline deselection (D-05)

**Key insight:** WorkHistorySelector.tsx already has the full accordion pattern with job toggles, bullet toggles, and visibility. The QuickSetupShell WorkHistoryCard should either:
1. Reuse WorkHistorySelector directly (if layout fits), or
2. Extract the accordion sub-pattern into a shared helper used by both

The SortableJobAccordion uses `useSortable` (from @dnd-kit) which requires DnD context -- this is for drag-and-drop ordering which is Phase 139. For Phase 138, the simpler non-sortable accordion pattern is sufficient.

**D-05 explicitly references:** "Already-excluded sections don't expand (expand is disabled when toggle is OFF)" -- this means the toggle state gates expansion.

### Pattern 4: Empty Section "Add" Card (ORG-02)

**What:** Dashed-outline Paper with "Add [Item]" button. Appears when section has zero items.

**When to use:** ORG-02 for empty Skills, Projects, Work History sections

**Example (D-03):**
```tsx
<Paper
  variant="outlined"
  sx={{
    p: 2,
    borderStyle: 'dashed',  // D-03 dashed border
    borderColor: (theme) => alpha(theme.palette.primary.main, 0.32),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }}
>
  <Button startIcon={<AddIcon />}>
    Add {sectionName}
  </Button>
</Paper>
```

### Pattern 5: Cover Letter Card with Sub-Mode Toggle

**What:** Cover Letter card with top-level Switch; when ON, reveals RadioGroup (Auto-Pilot / Manual) inline within the same card.

**When to use:** Cover Letter section (D-02)

**Example:**
```tsx
<Paper variant="outlined" sx={{ p: 2 }}>
  <Box sx={{ display: 'flex', alignItems: 'center' }}>
    <Switch
      checked={coverLetterOn}
      onChange={(_, checked) => {
        setCoverLetterOn(checked);
        actions.updateCoverLetterDraft({ enabled: checked });
      }}
    />
    <Typography sx={{ flex: 1 }}>Cover Letter</Typography>
  </Box>

  {coverLetterOn && (
    <RadioGroup
      row
      value={coverLetterMode}
      onChange={(_, value) => {
        setCoverLetterMode(value);
        // D-02: Auto-Pilot sets enabled=true and user triggers later;
        // Manual sets enabled=true and user edits blocks directly
        // Both require coverLetter.enabled=true in draft
        actions.updateCoverLetterDraft({ enabled: true });
      }}
    >
      <FormControlLabel value="autopilot" control={<Radio />} label="Auto-Pilot" />
      <FormControlLabel value="manual" control={<Radio />} label="Manual" />
    </RadioGroup>
  )}
</Paper>
```

### Pattern 6: Draft Initialization on Toggle (D-07)

**What:** When toggle switches OFF: set empty array for that section's IDs in draft. When toggle switches ON: populate with all items (or smart-default-selected items after Phase 140).

**When to use:** All section toggles

**Redux wiring:**
```tsx
// Toggle OFF
actions.setSelectedSkillIds([]);          // skills
actions.setSelectedProjectIds([]);        // projects
actions.setWorkHistoryBulletIds([]);      // work history

// Toggle ON (all items -- Phase 140 will wire smart defaults)
actions.setSelectedSkillIds(allSkillIds);
actions.setSelectedProjectIds(allProjectIds);
actions.setWorkHistoryBulletIds(allWorkHistoryBulletIds);
```

**Key note from D-07:** "Expand state does NOT affect draft -- only explicit item selection does." This means clicking expand/collapse does not dispatch Redux actions; only item selections (chip X, bullet checkbox) do.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Work history job + bullet list UI | Custom list with checkboxes | WorkHistorySelector.tsx Accordion pattern | Already handles job toggles, bullet toggles, edge cases (empty bullets, hidden jobs) |
| Removable skill/project tags | Custom X button | MUI Chip `onDelete` prop | Built-in accessibility, touch targets, visual states |
| Toggle expand/disable logic | Separate disabled state | Combine toggle + expand: `disabled={!toggleOn}` | Prevents invalid state (expanded but excluded) |
| Cover letter mode state | Separate local state | Wire directly to `updateCoverLetterDraft({ enabled, ... })` | Keeps draft in sync, no extra state to reconcile |

**Key insight:** The WorkHistorySelector.tsx SortableJobAccordion is the canonical implementation of a job+bullet accordion. Any reuse must preserve the checkbox semantics (indeterminate state for partial selection, disabled state for hidden jobs).

---

## Runtime State Inventory

> This is a greenfield phase -- no rename/refactor of existing strings. Runtime state is about how the component initializes and syncs with Redux draft.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Redux draft (selections) | `draft.selections.skillIds`, `draft.selections.projectIds`, `draft.selections.workHistoryBulletIds` | These are the source of truth; local state mirrors them for UI |
| Redux draft (coverLetter) | `draft.coverLetter.enabled`, `draft.coverLetter.dirty`, etc. | Sync on toggle and mode change |
| Local UI state | `expanded`, `toggleOn`, `selectedItemIds` for each card | Not persisted -- exists only in component lifetime |
| Profile data | Pre-fills header on Start Building (existing Phase 137) | No change needed |
| Job selection | Sets resumeName auto-fill and jobId in metadata (existing Phase 137) | No change needed |

**No runtime state migration needed.** Phase 138 only extends UI and wires to existing Redux state.

---

## Common Pitfalls

### Pitfall 1: Toggle ON without initializing selected IDs
**What goes wrong:** If user toggles section ON but no items are selected (empty array), then expands card, no items appear checked.
**Why it happens:** D-07 says "toggle ON populates with all items" but the initial Phase 138 implementation may not populate all items.
**How to avoid:** When toggling ON, dispatch action with all available item IDs (or defer to Phase 140 smart defaults).
**Warning signs:** Card shows "0 selected" after turning toggle on.

### Pitfall 2: Deselecting via chip X does not sync Redux
**What goes wrong:** Chip X removes from local state but Redux draft still has the ID, causing Start Building to include unselected items.
**Why it happens:** Forgetting to call `actions.setSelectedSkillIds(next)` after `setSelectedSkillIds(next)`.
**How to avoid:** Co-locate Redux dispatch with local state update in the same handler.
**Warning signs:** Selected chip count decreases visually but Redux state inspector shows stale IDs.

### Pitfall 3: Disabled expand chevron does not appear visually disabled
**What goes wrong:** The expand IconButton is disabled but still shows full opacity, giving user false confidence they can click it.
**Why it happens:** MUI IconButton disabled prop requires explicit styling for opacity.
**How to avoid:** Use `disabled` prop AND `sx={{ opacity: 0.38 }}` or rely on MUI default disabled styling (which is usually sufficient).
**Warning signs:** Cursor shows pointer on expand chevron when toggle is OFF.

### Pitfall 4: Cover letter mode radio buttons visible when OFF
**What goes wrong:** Radio buttons for Auto-Pilot/Manual remain visible even when cover letter toggle is OFF.
**Why it happens:** Conditional rendering check uses wrong state or no conditional at all.
**How to avoid:** Wrap RadioGroup in `{coverLetterOn && <RadioGroup ...>}`.
**Warning signs:** Radio buttons visible in collapsed/disabled card.

### Pitfall 5: Work History data not fetched in QuickSetupShell
**What goes wrong:** WorkHistoryCard renders but no jobs appear because data fetching is not wired.
**Why it happens:** WorkHistorySelector takes `workHistory` as prop (externalWorkHistory). QuickSetupShell needs to fetch and pass this.
**How to avoid:** Use `useGetWorkHistoryQuery` (or equivalent) to fetch work history before rendering WorkHistoryCard.
**Warning signs:** Empty accordion list despite user having work history entries.

---

## Code Examples

### Skills Card with Chip Grid (D-04)
```tsx
// Source: MUI Chip onDelete pattern (established in codebase)
// Data: useGetSkillsQuery from skillsApi.ts
const { data: allSkills = [] } = useGetSkillsQuery();
const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);

const handleDelete = (skillId: string) => {
  const next = selectedSkillIds.filter(id => id !== skillId);
  setSelectedSkillIds(next);
  actions.setSelectedSkillIds(next);
};

<Stack direction="row" flexWrap="wrap" gap={1}>
  {selectedSkillIds.length === 0 ? (
    <Button size="small" startIcon={<AddIcon />}>Add Skills</Button>
  ) : (
    allSkills
      .filter(s => selectedSkillIds.includes(s.id))
      .map(s => (
        <Chip
          key={s.id}
          label={s.name}
          onDelete={() => handleDelete(s.id)}
        />
      ))
  )}
</Stack>
```

### Work History Card Accordion (D-05)
```tsx
// Source: WorkHistorySelector.tsx lines 105-391
// Reuses SortableJobAccordion pattern but without DnD for Phase 138
// Key: job checkbox is tri-state (checked, partial, unchecked)
// Key: bullet checkbox list per job accordion details

// In QuickSetupShell, add workHistory prop:
const { data: workHistory = [] } = useGetWorkHistoryQuery?.() ?? { data: [] };

// Render inside WorkHistoryCard:
<Accordion
  expanded={expanded}
  onChange={(_, isExpanded) => setExpanded(isExpanded)}
  disableGutters
>
  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
    <Checkbox checked={isJobFullySelected} indeterminate={isJobPartiallySelected} />
    <Typography>{job.title} at {job.company}</Typography>
  </AccordionSummary>
  <AccordionDetails>
    {job.bullets?.map(bullet => (
      <ListItem key={bullet.id}>
        <Checkbox
          checked={selectedBulletIds.includes(bullet.id)}
          onChange={() => handleBulletToggle(bullet.id)}
        />
        <ListItemText primary={bullet.text} />
      </ListItem>
    ))}
  </AccordionDetails>
</Accordion>
```

### Cover Letter Toggle with Mode (D-02)
```tsx
// Source: builderSlice.ts updateCoverLetterDraft action
// Draft shape: ResumeBuilderCoverLetterDraft { enabled, templateId, content, dirty, ... }

const [coverLetterOn, setCoverLetterOn] = useState(false);
const [coverLetterMode, setCoverLetterMode] = useState<'autopilot' | 'manual'>('autopilot');

const handleToggle = (_, checked: boolean) => {
  setCoverLetterOn(checked);
  actions.updateCoverLetterDraft({ enabled: checked });
};

const handleModeChange = (_, value: string) => {
  setCoverLetterMode(value as 'autopilot' | 'manual');
  actions.updateCoverLetterDraft({ enabled: true });
};

<Paper variant="outlined">
  <Box sx={{ display: 'flex', alignItems: 'center' }}>
    <Switch checked={coverLetterOn} onChange={handleToggle} />
    <Typography sx={{ flex: 1 }}>Cover Letter</Typography>
  </Box>
  {coverLetterOn && (
    <RadioGroup row value={coverLetterMode} onChange={handleModeChange}>
      <FormControlLabel value="autopilot" control={<Radio />} label="Auto-Pilot" />
      <FormControlLabel value="manual" control={<Radio />} label="Manual" />
    </RadioGroup>
  )}
</Paper>
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Section cards were static UI (Phase 137) | Interactive toggle cards with inline pickers | Phase 138 | Users can now tailor content without navigating to separate steps |
| Skills/Projects selected via separate builder steps | Inline chip grids with X buttons | Phase 138 | Reduces builder steps from 8 to 3 |
| Work history selected via ExperienceStep | Inline accordion in Quick Setup | Phase 138 | Single-location configuration |
| Cover letter enabled/disabled via separate step | Inline toggle + mode radio in Quick Setup | Phase 138 | Faster cover letter configuration |

**No deprecated patterns being replaced in this phase.** Phase 138 adds interactive UI on top of the Phase 137 shell structure.

---

## Open Questions

1. **How does WorkHistorySelector get work history data in QuickSetupShell?**
   - What we know: WorkHistorySelector accepts `workHistory` as a prop (externalWorkHistory), not a hook call.
   - What's unclear: Is there a `useGetWorkHistoryQuery` hook available in jobsApi, or does QuickSetupShell need to import `getWorkHistory` directly?
   - Recommendation: Check jobsApi.ts for RTK query hook; if absent, use direct REST fetch like projects.

2. **How are "all items" determined when toggling a section ON?**
   - What we know: D-07 says toggle ON populates with all items (or smart defaults after Phase 140).
   - What's unclear: For Phase 138, should toggle ON use ALL items or defer to Phase 140 smart defaults?
   - Recommendation: For Phase 138, toggle ON should select ALL items (pre-Phase 140 behavior). Smart defaults wiring is Phase 140 scope.

3. **Should Cover Letter Auto-Pilot/Manual mode pre-populate the coverLetter draft templateId and content?**
   - What we know: D-02 says Auto-Pilot "sets coverLetter.enabled=true, user triggers generation later" and Manual "sets coverLetter.enabled=true, user edits blocks directly".
   - What's unclear: Does Manual mode need to pre-populate with a default template or leave content empty?
   - Recommendation: Leave content empty in both modes; defer template/content pre-population to Phase 140 or Phase 141 review flow.

---

## Environment Availability

> Step 2.6: SKIPPED (no external dependencies identified beyond project codebase).

The phase extends existing React/MUI/Redux components with no new:
- CLI tools
- Runtimes
- Package managers
- Databases
- External services

All dependencies (MUI, Redux Toolkit, React Query) are already part of the project's existing dependency graph.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 2.x + React Testing Library |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && npx vitest run src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx --reporter=verbose` |
| Full suite command | `cd client && npx vitest run src/features/resumes/components/build-resume/ --reporter=verbose` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| QS-02 | Section toggle cards render with Switch, section name, item count | unit | `vitest run SectionCards.test.tsx` | NO - needs Wave 0 |
| QS-03 | Toggle OFF sets empty array for section IDs in Redux | unit | `vitest run QuickSetupShell.test.tsx` | NO - needs Wave 0 |
| QS-04 | Expand reveals inline picker; disabled when toggle OFF | unit | `vitest run SectionCards.test.tsx` | NO - needs Wave 0 |
| QS-05 | Cover Letter toggle shows/hides Auto-Pilot/Manual radios | unit | `vitest run SectionCards.test.tsx` | NO - needs Wave 0 |
| ORG-02 | Empty sections show dashed "Add" card | unit | `vitest run SectionCards.test.tsx` | NO - needs Wave 0 |

### Sampling Rate
- **Per task commit:** Run affected test file only
- **Per wave merge:** Full suite in `src/features/resumes/components/build-resume/`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `SectionCards.test.tsx` -- covers QS-02, QS-03, QS-04, QS-05, ORG-02
- [ ] `QuickSetupShell.test.tsx` -- extend existing tests with Redux sync assertions
- [ ] `builderSlice.test.tsx` -- add tests for `updateCoverLetterDraft` if not already covered
- [ ] Framework install: none needed -- vitest already configured in `client/vitest.config.ts`

*(If no gaps: "None -- existing test infrastructure covers all phase requirements")*

---

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/components/build-resume/QuickSetupShell.tsx` -- Phase 137 shell to extend (lines 135-154 section card shell)
- `client/src/features/resumes/components/WorkHistorySelector.tsx` -- SortableJobAccordion pattern with expand/collapse job+bullet lists (lines 105-391)
- `client/src/features/resumes/components/build-resume/types.ts` -- ResumeBuilderDraft, ResumeBuilderSelections, ResumeBuilderCoverLetterDraft types
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts` -- `setSelectedSkillIds`, `setSelectedProjectIds`, `setWorkHistoryBulletIds`, `updateCoverLetterDraft` actions
- `client/src/features/resumes/redux/builderSlice.ts` -- Redux reducers for selection and cover letter actions
- `client/src/features/skills/skillsApi.ts` -- `useGetSkillsQuery` hook for skills data
- `client/src/services/projects.ts` -- `getProjects()` REST function for projects data

### Secondary (MEDIUM confidence)
- MUI v5 documentation -- Chip `onDelete` prop, Switch, Paper variant="outlined", Accordion patterns (confirmed via existing codebase usage)

### Tertiary (LOW confidence)
- None

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all libraries already in project; no new packages
- Architecture: HIGH -- existing MUI patterns reused; no novel patterns introduced
- Pitfalls: HIGH -- patterns well-established; common mistakes are predictable from existing code

**Research date:** 2026-03-26
**Valid until:** 2026-04-25 (30 days -- stable MUI/Redux stack, no fast-moving dependencies)
