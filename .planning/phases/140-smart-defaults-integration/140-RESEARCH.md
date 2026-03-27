# Phase 140: Smart Defaults Integration - Research

**Researched:** 2026-03-26
**Domain:** Integration of SmartDefaultsService with QuickSetupShell UI
**Confidence:** HIGH

## Summary

Phase 140 wires the Phase 136 SmartDefaultsService to the Phase 138 Quick Setup section cards. When a user selects a job, the system debounces (300ms), computes keyword-matched skills and bullets, merges with last-used selections (union, deduped), auto-populates section cards with highlighted chips, and saves on "Start Building". When no job is selected, all items are included by default per DEF-04/DEF-05.

**Primary recommendation:** Create a smart-defaults API controller (GET + POST /smart-defaults/selections), extend QuickSetupShell with a useSmartDefaults hook that wires job selection to matching + merge logic, and update SectionCard components to display highlighted/auto-selected state with lighter background chips and summary text.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** On job selection change, smart defaults recompute with a 300ms debounce
- **D-02:** Section header shows summary text (e.g., "4 of 8 skills match Python backend")
- **D-03:** Auto-selected chips use a lighter background color to indicate "suggested" vs user-confirmed
- **D-04:** Tooltip on hover explains: "Auto-selected based on job keywords — click X to remove"
- **D-05:** Merge strategy: start with last-used selections, add keyword-matched items, deduplicate
- **D-06:** Priority order: last-used (DEF-01) then keyword-matched (DEF-02/DEF-03)
- **D-07:** Items that are both last-used AND keyword-matched appear once (no duplication)
- **D-08:** When no job is selected, all work history bullets are included by default (DEF-04)
- **D-09:** When no job selected, all projects are included by default (DEF-05)
- **D-10:** Section cards remain toggleable — user can still toggle a whole section off
- **D-11:** `saveLastUsedSelections()` called on "Start Building" confirmation
- **D-12:** `getLastUsedSelections()` called on Quick Setup mount
- **D-13:** Keyword extraction already implemented in SmartDefaultsService (min 2-char, tokenized substring)
- **D-14:** Section toggle cards (SkillsCard, ProjectsCard, WorkHistoryCard) already exist from Phase 138
- **D-15:** Inline deselection UI already exists from Phase 138

### Deferred Ideas
None — discussion stayed within phase scope

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| QS-06 | Job selection triggers smart defaults re-computation and auto-populates Quick Setup selections | QuickSetupShell.handleJobChange is the natural hook; SmartDefaultsService.matchSkillsByKeywords/matchBulletsByKeywords already exist |
| DEF-01 | Last-used selections pre-populate Quick Setup on mount | getLastUsedSelections() needs HTTP endpoint; SmartDefaultsModule only has service (no controller) |
| DEF-02 | Skills matching job keywords visually highlighted | SmartDefaultsService.matchSkillsByKeywords returns highlighted IDs; needs lighter Chip background + tooltip |
| DEF-03 | Bullets matching job keywords visually highlighted | SmartDefaultsService.matchBulletsByKeywords returns highlighted IDs; needs lighter Chip background + tooltip |
| DEF-04 | All bullets included by default when no job selected | SmartDefaultsService.getDefaultBulletIds() returns all bullets |
| DEF-05 | All projects included by default when no job selected | SmartDefaultsService.getDefaultProjectIds() returns all projects |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| SmartDefaultsService | existing | Keyword matching, last-used storage | Phase 136 foundation |
| useResumeBuilderDraft | existing | Redux state for selected IDs | Phase 137/138 hook |
| SectionCard components | existing | Toggle/expand UI for Skills/Projects/WorkHistory | Phase 138 components |
| QuickSetupShell | existing | Job selector + Start Building button | Phase 137 shell |

### New Components Needed
| Component | Purpose | Implementation |
|-----------|---------|----------------|
| smart-defaults.controller.ts | GET/POST /smart-defaults/selections | NestJS controller pattern |
| useSmartDefaults hook | Debounce + merge + API calls | Custom React hook in client |

### No New npm Packages
Per STATE.md v4.6 decision: "No new npm packages — existing stack covers all requirements"

### API Endpoints to Create
| Method | Path | Handler |
|--------|------|---------|
| GET | /smart-defaults/selections | getLastUsedSelections (SmartDefaultsService) |
| POST | /smart-defaults/selections | saveLastUsedSelections (SmartDefaultsService) |

## Architecture Patterns

### Recommended Project Structure
```
server/src/smart-defaults/
├── smart-defaults.controller.ts   (NEW — HTTP endpoints)
├── smart-defaults.module.ts        (extend — add controller)
└── smart-defaults.service.ts      (existing)

client/src/features/resumes/hooks/
└── useSmartDefaults.ts            (NEW — debounce + merge logic)
```

### Pattern 1: Smart Defaults Merge (D-05/D-06/D-07)
**What:** Union of last-used + keyword-matched, deduped
**When to use:** On job selection change and on Quick Setup mount
**Example:**
```typescript
// Merge: last-used UNION keyword-matched, deduplicated
const merged = [...lastUsedIds];
for (const id of keywordMatchedIds) {
  if (!merged.includes(id)) merged.push(id);
}
return merged; // D-07: no duplication
```

### Pattern 2: Debounced Job Change Handler (D-01)
**What:** 300ms debounce that cancels previous pending call
**When to use:** Wrapping handleJobChange recompute logic
**Example:**
```typescript
// Using lodash debounce or custom implementation
// Cancel previous pending async call via useRef
const debounceRef = useRef<ReturnType<typeof setTimeout>>();
const handleJobChange = (jobId: string) => {
  if (debounceRef.current) clearTimeout(debounceRef.current);
  debounceRef.current = setTimeout(async () => {
    await recomputeSmartDefaults(jobId);
  }, 300);
};
```

### Pattern 3: No-Job Default Behavior (D-08/D-09)
**What:** When selectedJobId is null, call getDefaultBulletIds/getDefaultProjectIds
**When to use:** On mount when no job selected, on job cleared
**Example:**
```typescript
// QuickSetupShell.tsx handleJobChange
if (!resolvedJobId) {
  // DEF-04/DEF-05: all items by default
  actions.setWorkHistoryBulletIds(await getDefaultBulletIds(userId));
  actions.setSelectedProjectIds(await getDefaultProjectIds(userId));
  actions.setSelectedSkillIds(allSkillIds); // all skills when no job
}
```

### Anti-Patterns to Avoid
- **Don't skip debounce:** Rapid job switching without debounce causes flicker (D-01 rationale)
- **Don't overwrite last-used with keyword-matched:** Merge strategy respects returning user preferences (D-05/D-06)
- **Don't call saveLastUsedSelections on every change:** Only on "Start Building" confirmation (D-11)

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Debounce | Custom timeout tracking | React useRef + clearTimeout pattern | Simple, tested, no library needed |
| Keyword matching | Reimplement substring match | SmartDefaultsService.matchSkillsByKeywords/matchBulletsByKeywords | Phase 136 already implemented with min 2-char tokenization |
| HTTP endpoints | ad-hoc fetch | NestJS controller pattern | Consistent with all other server endpoints |
| Last-used persistence | localStorage | UserResumeDefaults Prisma model | Phase 136 schema already exists |

## Common Pitfalls

### Pitfall 1: Missing HTTP Controller
**What goes wrong:** SmartDefaultsService has no HTTP endpoints — client cannot load/save last-used selections
**Why it happens:** Phase 136 created the service but not the controller (module only exports service)
**How to avoid:** Create smart-defaults.controller.ts with GET + POST endpoints
**Warning signs:** 404 on /smart-defaults/selections, "SmartDefaultsService is not defined" errors

### Pitfall 2: Missing Module Import
**What goes wrong:** Controller created but not imported in SmartDefaultsModule or app.module
**Why it happens:** SmartDefaultsModule currently only has service + PrismaModule import
**How to avoid:** Add controller to SmartDefaultsModule providers AND ensure module is imported in app.module

### Pitfall 3: Race Condition on Rapid Job Switching
**What goes wrong:** If job A triggers async call, then job B triggers another before A completes, final state could be wrong
**Why it happens:** No cancellation of previous pending recompute
**How to avoid:** Use a ref to track pending operation and cancel on new job selection

### Pitfall 4: Job Keywords Schema Mismatch
**What goes wrong:** SmartDefaultsService.normalizeJobKeywords expects KeywordMatch[] but Job.keywords in client is KeywordMatch[] (different field name: `text` vs `keyword`)
**Why it happens:** Phase 136 service expects `{ keyword: string }` but client Job type uses `{ text: string }`
**How to avoid:** Check smart-defaults.service.ts normalizeJobKeywords — it expects `keyword` field; confirm Job.keywords uses same shape or adapt
**Warning signs:** No skills/bullets highlighted despite having keywords

### Pitfall 5: Chip Highlighting Not Persisting Deselection
**What goes wrong:** Auto-selected chips with lighter background, user clicks X to remove, but state update may be overwritten on next recompute
**Why it happens:** Merge strategy adds keyword-matched to last-used — removing a chip from last-used on a subsequent recompute could re-add it
**How to avoid:** After user manually deselects an auto-suggested chip, track as "user-deselected" and exclude from future merges until job changes

## Code Examples

### SmartDefaultsService Keyword Match (EXISTING — DO NOT MODIFY)
```typescript
// server/src/smart-defaults/smart-defaults.service.ts
matchSkillsByKeywords(
  skills: Array<{ id: string; name: string }>,
  jobKeywords: KeywordMatch[] | unknown,
): { highlighted: string[] } {
  const keywordStrings = this.normalizeJobKeywords(jobKeywords);
  if (keywordStrings.length === 0) return { highlighted: [] };
  const keywordTokens = keywordStrings.flatMap(k => this.tokenize(k));
  const highlighted = skills
    .filter(skill =>
      this.tokenize(skill.name).some(contentToken =>
        keywordTokens.some(keywordToken => contentToken.includes(keywordToken)),
      ),
    )
    .map(skill => skill.id);
  return { highlighted };
}
```

### QuickSetupShell Mount Effect (existing structure to extend)
```typescript
// QuickSetupShell.tsx — add on mount
useEffect(() => {
  // D-12: Load last-used selections
  const lastUsed = await getLastUsedSelections();
  if (lastUsed) {
    actions.setSelectedSkillIds(lastUsed.skillIds);
    actions.setSelectedProjectIds(lastUsed.projectIds);
    actions.setWorkHistoryBulletIds(lastUsed.bulletIds);
  }
}, []);
```

### Auto-Selected Chip with Lighter Background (D-03)
```typescript
// In SkillsCard.tsx expanded section
<Chip
  key={skill.id}
  label={skill.name}
  onDelete={() => handleDelete(skill.id)}
  sx={{
    bgcolor: isAutoSelected(skill.id)
      ? (theme) => alpha(theme.palette.primary.main, 0.12)  // D-03: lighter bg
      : undefined,
  }}
  title={isAutoSelected(skill.id) ? 'Auto-selected based on job keywords — click X to remove' : undefined}  // D-04
/>
```

### Section Summary Text (D-02)
```typescript
// In SkillsCard header
<Typography variant="caption" color="text.secondary">
  {selectedSkillIds.length} of {allSkills.length} match {jobTitle}
</Typography>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Empty selections on Quick Setup mount | Load last-used + apply keyword matching | Phase 140 | DEF-01, DEF-02, DEF-03 satisfied |
| Toggle ON populates ALL items | Toggle ON populates with smart defaults (last-used + keyword-matched) | Phase 140 | DEF-01, DEF-02, DEF-03 satisfied |
| No job = empty sections | No job = all items included (DEF-04/DEF-05) | Phase 140 | "No specific job" UX improved |

**Deprecated/outdated:**
- None in this phase

## Open Questions

1. **Job Keywords Schema Alignment**
   - What we know: SmartDefaultsService expects `{ keyword: string }` objects; client Job type has `keywords?: KeywordMatch[]` with `{ text: string, category: string, ... }`
   - What's unclear: Whether the `keyword` field name in normalizeJobKeywords matches what's actually stored in the database
   - Recommendation: Verify by checking a sample Job record in the database or checking parser output

2. **Merge Strategy Timing**
   - What we know: Merge happens on job change (D-05/D-06)
   - What's unclear: Should merge happen on mount when job is pre-selected? Only on explicit job selection?
   - Recommendation: If a job is pre-selected on mount (e.g., from URL param), trigger recompute

3. **Auto-Selected Chip Tracking**
   - What we know: D-03/D-04 require lighter background + tooltip for auto-selected chips
   - What's unclear: How to track which chips were auto-selected vs user-confirmed after toggles
   - Recommendation: Store `autoSelectedIds` in local component state separate from `selectedIds`

## Environment Availability

> Step 2.6: SKIPPED (no external dependencies identified beyond existing codebase)

This phase is pure TypeScript/React integration — no external tools, services, or CLIs beyond the existing development environment.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (detected in project) |
| Config file | `client/vitest.config.ts` or `vite.config.ts` |
| Quick run command | `npm run test -- --run` |
| Full suite command | `npm run test -- --run --coverage` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| QS-06 | Job selection triggers recompute | unit | `vitest run src/features/resumes/hooks/useSmartDefaults.test.ts` | NEW — Wave 0 |
| DEF-01 | Last-used pre-populated on mount | unit | `vitest run src/features/resumes/hooks/useSmartDefaults.test.ts` | NEW — Wave 0 |
| DEF-02 | Skills highlighted when job selected | unit | `vitest run src/features/resumes/components/build-resume/SectionCards/SkillsCard.test.tsx` | NEW — Wave 0 |
| DEF-03 | Bullets highlighted when job selected | unit | `vitest run src/features/resumes/components/build-resume/SectionCards/WorkHistoryCard.test.tsx` | NEW — Wave 0 |
| DEF-04 | All bullets when no job selected | unit | `vitest run src/features/resumes/hooks/useSmartDefaults.test.ts` | NEW — Wave 0 |
| DEF-05 | All projects when no job selected | unit | `vitest run src/features/resumes/hooks/useSmartDefaults.test.ts` | NEW — Wave 0 |

### Sampling Rate
- **Per task commit:** `npm run test -- --run` (quick run)
- **Per wave merge:** `npm run test -- --run --coverage` (full suite)
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/resumes/hooks/useSmartDefaults.ts` — debounce + merge + API wiring hook
- [ ] `client/src/features/resumes/hooks/useSmartDefaults.test.ts` — tests for hook
- [ ] `server/src/smart-defaults/smart-defaults.controller.ts` — HTTP endpoints for last-used
- [ ] `server/src/smart-defaults/smart-defaults.controller.spec.ts` — controller tests
- [ ] `client/src/features/resumes/components/build-resume/SectionCards/SkillsCard.test.tsx` — chip highlighting tests
- [ ] `client/src/features/resumes/components/build-resume/SectionCards/WorkHistoryCard.test.tsx` — bullet highlighting tests
- Framework install: Already present via `npm run test`

*(If no gaps: "None — existing test infrastructure covers all phase requirements")*

## Sources

### Primary (HIGH confidence)
- `server/src/smart-defaults/smart-defaults.service.ts` — existing service implementation, all matching functions
- `client/src/features/resumes/components/build-resume/QuickSetupShell.tsx` — existing shell with handleJobChange hook point
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts` — existing Redux actions for selected IDs
- `server/prisma/schema.prisma` — UserResumeDefaults model exists (lines 67-76)

### Secondary (MEDIUM confidence)
- `client/src/services/jobs.ts` — Job interface with keywords field (lines 22)
- Phase 136/138/137 context files — locked decisions for D-01 through D-15

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — existing Phase 136/137/138 code bases all findings
- Architecture: HIGH — clear integration points identified
- Pitfalls: MEDIUM — schema alignment between service (expects `keyword`) and client (uses `text`) needs verification

**Research date:** 2026-03-26
**Valid until:** 2026-04-25 (30 days — stable integration phase)
