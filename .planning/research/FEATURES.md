# Feature Landscape: Streamlined Builder Flow

**Domain:** Resume builder form consolidation - simplifying an existing 8-step wizard into a streamlined quick-setup experience
**Researched:** 2026-03-25
**Confidence:** MEDIUM (established UX patterns, limited web search availability)

## Overview

The "Streamlined Builder Flow" is a form consolidation effort targeting the existing 8-step resume builder wizard. The goal is a Quick Setup page that uses smart defaults to auto-populate selections, inline deselection to modify those defaults without navigation, and auto-organize to handle section ordering intelligently. This is UX simplification for returning users who find the current multi-step flow repetitive for subsequent resume builds.

**Current state (8 steps):**
1. personal-info
2. contact-header
3. experience
4. projects
5. skills
6. education (organize sections)
7. cover-letter
8. review-export

**Target state (Quick Setup + confirmation):**
- Quick Setup page with smart defaults
- Inline deselection to modify defaults
- Auto-organize sections
- Confirmation before applying

## Table Stakes

Features users expect based on established form UX patterns. Missing these makes the feature feel broken.

| Feature | Why Expected | Complexity | Dependencies |
|---------|--------------|------------|--------------|
| Quick Setup page with smart defaults | Returning users expect faster starts; progressive disclosure research shows experienced users prefer streamlined flows over repeated full wizards | Medium | Last-used selection persistence, existing selections state |
| Inline deselection | Once a default is shown, users expect to modify it in place rather than navigating to a separate step | Low | Toggle/chip UI components |
| Toggle-based section visibility | Users expect checkboxes and toggles for binary visibility decisions, not buttons labeled "Show/Hide" | Low | Existing OrganizeSectionsStep patterns |
| Auto-organize sections | Users don't want to manually order sections; smart defaults based on content type or industry norms reduce friction | Medium | Section ordering rules, empty section detection |

## Differentiators

Features that set this apart from basic form consolidation. Valued but not expected.

| Feature | Value Proposition | Complexity | Dependencies |
|---------|-------------------|------------|--------------|
| Job-tailored Quick Setup | When user has a job selected, Quick Setup auto-populates with job-relevant content (skills matching job keywords, bullets from relevant work history) | Medium-High | Job-keyword matching logic, existing TailoringPanel patterns |
| Smart bullet selection | Auto-select the most relevant bullets based on job keywords, not just most recent | High | LLM integration or keyword-matching, existing clientMatcher patterns |
| Visual change summary | Before confirming Quick Setup, show a summary of what was auto-selected vs. previously selected | Medium | Diff UI, comparison logic |
| One-click full reset | Single action to deselect all and start fresh without navigating through each section | Low | State reset logic |

## Anti-Features

Features to explicitly NOT build. These patterns create confusion or break established UX contracts.

| Anti-Feature | Why Avoid | What To Do Instead |
|--------------|-----------|-------------------|
| Auto-advance without confirmation | Silently accepting defaults and advancing breaks user consent | Show confirmation step, allow editing before proceeding |
| Hidden state behind multiple clicks | Burying critical selection state defeats the purpose of consolidation | Show selected state upfront, allow inline collapse for details |
| Irreversible bulk actions without undo | Users need an escape hatch if defaults don't suit them | 30-second undo window after Quick Setup confirmation |
| Inconsistent interaction patterns | If deselection works differently in different sections, users will be confused | Consistent inline deselection pattern across all section types |

## Feature Dependencies

```
Quick Setup Page
  ├── Smart Defaults Engine
  │   ├── Last-used selection persistence
  │   └── Job-tailored selection (optional, job-context)
  ├── Inline Deselection UI
  │   ├── Toggle-based visibility toggles
  │   └── Chip/item removal interface
  └── Auto-Organize Logic
      ├── Default section order rules
      └── Empty section auto-hide

Confirmation Step (depends on above)
  ├── Change summary display
  └── Undo/reset capability
```

## MVP Recommendation

**Launch with:**
1. Quick Setup page with last-used defaults (table stakes) - Core value is time savings for returning users
2. Inline deselection with toggle UI (table stakes) - Consistent with established checkbox/toggle patterns
3. Auto-organize with empty section handling (table stakes) - Reduces visual noise, focuses on content
4. Job-tailored Quick Setup (differentiator) - Only when job context is available

**Add after validation:**
- Visual change summary (differentiator) - Trust builder for smart defaults
- Smart bullet selection (differentiator) - High complexity, requires LLM integration

**Defer:**
- Full undo/redo system (30s window sufficient for MVP)

## Complexity Assessment

| Feature | Complexity | Risk | Notes |
|---------|------------|------|-------|
| Quick Setup page layout | Low | Low | Standard form consolidation |
| Smart defaults (last-used) | Low | Low | Straightforward state replay |
| Smart defaults (job-tailored) | Medium | Medium | Requires job-keyword matching, existing patterns in clientMatcher |
| Inline deselection | Low | Low | Toggle UI, established patterns |
| Toggle-based visibility | Low | Low | Checkbox/toggle standard patterns |
| Auto-organize | Medium | Medium | Rule-based section ordering |
| Change summary | Medium | Medium | Diff UI complexity |
| Smart bullet selection | High | High | LLM integration, relevance scoring |

## Key UX Patterns to Follow

### Progressive Disclosure
From NNGroup: "The very fact that something appears on the initial display tells users that it's important." Balance between showing frequently-used upfront and hiding advanced options.

### Default Effect
From Coglode research: "In situations where we're unsure, distracted or tired, we'll opt for the default choice presented to us, even if it might not be in our best interests." Pre-set options carry significant persuasive power because they reduce cognitive effort and feel like recommended choices.

### Form Design Principles
From NNGroup form design research: Single-column layouts, avoid placeholder text, preserve user input on errors. Forms following usability guidelines achieved 78% first-try submission rates vs 42% for non-compliant forms.

## Implementation Considerations

### Default Selection Count
Industry guidance suggests 5-7 maximum items before cognitive overload. Quick Setup should limit initial selections to most relevant items.

### Collapse vs. Hide Behavior
Should empty sections be collapsed (can expand) or hidden (can add)? This affects perceived complexity. Recommendation: Collapse with expand option for consistent UX.

### Job-Tailored Threshold
What match score constitutes "job-relevant"? Needs tuning during implementation. Existing `analyzeJobMatch` in `clientMatcher.ts` provides baseline matching.

### Change Summary Granularity
Show by section (3 items deselected from Experience) or per-item (3 bullets removed)? Per-section is simpler; per-item provides more detail.

## Integration with Existing Architecture

**Existing components to leverage:**
- `BuildResumeWorkflow.tsx` - Current 8-step wizard, add Quick Setup as alternative entry
- `OrganizeSectionsStep.tsx` - Existing toggle pattern for section visibility (lines 37-54 show handleToggleVisibility pattern)
- `workflowUtils.ts` - `toInitialDraft` for initial state, `mergeWorkHistoryBulletsIntoSections` for section assembly
- `clientMatcher.ts` - Job-keyword matching for job-tailored defaults
- `useResumeBuilderDraft` - Existing draft state management

**State additions needed:**
- `quickSetupEnabled: boolean` - Toggle between quick setup and full wizard
- `lastUsedSelections: ResumeBuilderSelections` - Persisted for returning users
- `quickSetupConfirmed: boolean` - Track if user has confirmed quick setup

## Research Gaps

The following areas need validation during implementation planning:

1. **Default selection count:** How many items should be pre-selected? Industry guidance suggests 5-7 maximum.
2. **Collapse vs. hide behavior:** Should empty sections be collapsed (can expand) or hidden (can add)?
3. **Job-tailored threshold:** What match score constitutes "job-relevant"? Needs tuning.
4. **Change summary granularity:** Show by section or per-item? Affects UI complexity.

## Sources

### Primary (MEDIUM-HIGH confidence)
- **NNGroup - Progressive Disclosure:** https://www.nngroup.com/articles/progressive-disclosure/
- **NNGroup - Form Design:** https://www.nngroup.com/articles/web-form-design/
- **Coglode - Default Effect:** https://coglode.com/

### Secondary (MEDIUM confidence)
- **BuildResumeWorkflow.tsx:** Current 8-step wizard architecture and state management patterns
- **OrganizeSectionsStep.tsx:** Existing inline toggle pattern for section visibility
- **clientMatcher.ts:** Job-keyword matching patterns for job-tailored selection
- **workflowUtils.ts:** Section assembly and draft initialization patterns

### Tertiary (LOW confidence, needs validation)
- Industry benchmarks for default selection counts in similar applications
- User research on tolerance for auto-selection vs. manual selection preference

---

*Feature research for: Streamlined Builder Flow*
*Researched: 2026-03-25*
*Ready for roadmap: yes (with gaps noted for validation during implementation planning)*
