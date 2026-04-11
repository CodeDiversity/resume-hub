---
phase: 142
slug: integration-polish
status: approved
reviewed_at: 2026-03-27
tool: MUI (Material UI)
preset: not applicable
component_library: MUI (Material UI) with semantic theme
icon_library: @mui/icons-material
font: MUI default (system font stack)
created: 2026-03-27
---

# Phase 142 - UI Design Contract

> Visual and interaction contract for Phase 142: Integration & Polish. Pre-populated from upstream artifacts. Minimal new UI work: one button add + visibility verification.

---

## Design System

| Property | Value | Source |
|----------|-------|--------|
| Tool | MUI (Material UI) | Project standard |
| Component library | @mui/material with semanticTheme | semanticTheme.ts |
| Icon library | @mui/icons-material | Project standard |
| Font | MUI default (system font stack) | Project standard |

**No new dependencies required.** This phase uses existing MUI components only.

---

## Spacing Scale

MUI default 8px base unit applies. No new spacing tokens introduced.

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Inline icon gaps |
| sm | 8px | Compact element spacing |
| md | 16px | Default element spacing |
| lg | 24px | Section padding |
| xl | 32px | Layout gaps |

**Exceptions for this phase:** None

---

## Typography

MUI Typography defaults. No new type scale introduced.

| Role | Size | Weight | Line Height | Source |
|------|------|--------|-------------|--------|
| H1 (page title) | 24px (h4) | 600 | 1.2 | QuickSetupShell.tsx:200 |
| Body | 14px (default) | 400 | 1.5 | MUI default |
| Button | 14px | 700 | n/a | semanticTheme.ts:133 |

---

## Color

Semantic theme tokens from `semanticTheme.ts`. No new colors introduced.

| Role | Token | Hex | Usage |
|------|-------|-----|-------|
| Dominant (60%) | semantic.surface.canvas | #F6FAFF | Page background |
| Secondary (30%) | semantic.surface.raised | #FFFFFF | Cards, paper surfaces |
| Accent (10%) | semantic.action.primary | #0059D6 | Primary buttons only |
| Destructive | semantic.status.error | #B22222 | Destructive actions only |

**Accent reserved for:** Primary CTA button ("Start Building") only. Start Fresh is NOT accent-colored.

**Start Fresh button colors:**
- Use `color="inherit"` and `variant="text"` for secondary/toned-down appearance
- This renders with muted text color, not the accent blue
- Ensures "Start Building" remains the clear visual CTA

---

## Copywriting Contract

| Element | Copy | Source |
|---------|------|--------|
| Primary CTA | "Start Building" | QuickSetupShell.tsx:255 |
| Start Fresh label | "Start Fresh" | 142-CONTEXT.md D-01 |
| Tailoring button label | "Tailoring Insights" | BuildResumeWorkflow.tsx:650 |
| Empty state heading | Not applicable - this phase has no empty states | |
| Empty state body | Not applicable | |
| Error state | Not applicable - this phase has no new error states | |
| Destructive confirmation | No confirmation dialog (D-02: lightweight clear action, not destructive deletion) | 142-CONTEXT.md D-02 |

---

## Component Inventory

### New Component: Start Fresh Button

**Location:** Top-right corner of Quick Setup page header (D-03)

**Placement in QuickSetupShell.tsx:**
```tsx
<Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
  Quick Setup
</Typography>
<Typography variant="body1" color="text.secondary" sx={{ mt: 1, mb: 4 }}>
  Configure your resume in seconds
</Typography>
{/* Add Start Fresh button here, top-right, possibly using Box with display:flex justifyContent: space-between */}
```

**Implementation approach:**
- Wrap title + Start Fresh in a `Stack` or `Box` with `direction: "row"` + `justifyContent: "space-between"` + `alignItems: "center"`
- Start Fresh button: `<Button color="inherit" variant="text" size="small" onClick={handleStartFresh}>Start Fresh</Button>`

**States:**
| State | Appearance |
|-------|------------|
| Default | Muted text color (text.secondary), text variant |
| Hover | Slightly darker background (MUI default for text button) |
| Active | Slightly darker still |
| Disabled | Not applicable - always enabled |

**Handler behavior (D-01):**
- Resets `selectedJobId` to `null`
- Resets `resumeName` to `''`
- Resets `draft.selections` to `{ skillIds: [], projectIds: [], workHistoryBulletIds: [] }`
- Clears `quickSetupSnapshot` in Redux (user cannot undo past Start Fresh - D-13)

### Existing Component: Tailoring Insights Button (INT-03)

**Location:** BuildResumeWorkflow.tsx lines 644-652 (already implemented)

**Visibility condition (D-05):**
```tsx
{draft.metadata.jobId && (
  <Box sx={{ mt: 1 }}>
    <Button
      variant="outlined"
      color="primary"
      startIcon={<BoltIcon />}
      onClick={() => setTailoringPanelOpen(true)}
    >
      Tailoring Insights
    </Button>
  </Box>
)}
```

**Verification needed:** Confirm `draft.metadata.jobId !== null && draft.metadata.jobId !== undefined` is the exact condition (it uses truthy check which handles both null and undefined).

**Edge case (D-07):** If job was deleted from database, `selectedJob` is undefined, Tailoring button does not render. Graceful degradation verified by truthy check on `draft.metadata.jobId`.

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | None | Not applicable - project uses MUI |
| Third-party | None | Not applicable |

**This phase adds zero new dependencies.**

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS (Start Fresh label confirmed, no confirmation dialog)
- [ ] Dimension 2 Visuals: PASS (secondary/toned-down button, top-right placement)
- [ ] Dimension 3 Color: PASS (accent reserved for primary CTA only)
- [ ] Dimension 4 Typography: PASS (MUI defaults, no new type scale)
- [ ] Dimension 5 Spacing: PASS (MUI 8px base, no new tokens needed)
- [ ] Dimension 6 Registry Safety: PASS (no new dependencies)

**Approval:** pending

---

## Pre-Population Sources

| Source | Decisions Used |
|--------|---------------|
| 142-CONTEXT.md | D-01 through D-13 (all design decisions) |
| REQUIREMENTS.md | QS-07, INT-03 |
| STATE.md | No new decisions - context already had them |
| QuickSetupShell.tsx | Existing UI structure, button placement reference |
| BuildResumeWorkflow.tsx | Tailoring button implementation + visibility condition |
| semanticTheme.ts | MUI design tokens for color/spacing reference |
