# Phase 77 Research: Responsive and Accessibility Hardening

## Objective
Harden the refreshed profile page for smaller screens and accessible interaction without changing the underlying profile schema or server contracts.

## Current State Analysis
- `client/src/pages/ProfilePage.tsx` already uses MUI primitives (`Card`, `Grid`, `Stack`, `TextField`, `Alert`, `Dialog`, `Button`) and keeps the edit flow in a single page component.
- `client/src/pages/ProfileReadOnlyView.tsx` already separates read-only presentation from edit mode, which is the right boundary to preserve.
- The current profile layout uses a `7/5` desktop split and grouped sections (`Identity`, `Location`, `Professional Links`), but edit-mode hardening has not yet been verified against narrow viewports or assistive-tech-sensitive semantics.
- The client already has the right regression tools installed for this phase:
  - Vitest + Testing Library for interaction and keyboard assertions
  - `vitest-axe` for automated a11y checks
  - Playwright for mobile viewport visual/regression coverage

## Standard Stack
- Use existing MUI layout primitives only: `Grid`, `Stack`, `Box`, `CardContent`, and `TextField`.
  Confidence: High.
  Rationale: The current page already uses these components, and MUI's responsive grid and breakpoint system is the established path for single-column mobile collapse rather than custom media-query infrastructure.
- Keep responsive behavior in `sx` breakpoint objects first, and use `useMediaQuery` only when behavior must change, not just spacing/layout.
  Confidence: High.
  Rationale: MUI documents both breakpoint-based styling and `useMediaQuery`; for this phase, layout changes are mostly presentational, so declarative breakpoint props are lower-risk than branching render trees.
- Keep form controls as MUI `TextField` with explicit `label` props and error/helper text wiring.
  Confidence: High.
  Rationale: MUI's accessibility guidance expects controls to be associated with labels and helper/error text through the generated form control structure.
- Use semantic MUI typography intentionally:
  - Page title remains `component="h1"`
  - Section titles in edit mode and read-only mode should render as real headings (`component="h2"`), not only styled text
  Confidence: High.
  Rationale: WAI guidance for page structure favors a real heading hierarchy so assistive technology can navigate sections reliably.
- Use existing test stack for verification:
  - RTL/Vitest for interaction and focus assertions
  - `vitest-axe` for no-obvious-violations checks
  - Playwright mobile specs for viewport-specific regressions
  Confidence: High.

## Architecture Patterns
- Preserve the current split between orchestration and presentation:
  - `ProfilePage.tsx` owns data loading, edit state, save/discard flow, and validation.
  - `ProfileReadOnlyView.tsx` stays presentation-only.
  - Extract edit-only layout helpers if the JSX becomes harder to reason about.
  Confidence: High.
- Convert edit mode to a mobile-first section layout:
  - `xs`: every field spans full width
  - `sm` and up: only pair short related fields such as `city` + `state`
  - Keep action buttons in a dedicated action region that stacks vertically on `xs` and aligns horizontally from `sm` upward
  Confidence: High.
  Rationale: WCAG reflow guidance targets usability at 320 CSS px wide without two-dimensional scrolling. The safest implementation is a single-column baseline.
- Treat action stability as a layout requirement:
  - Keep save/cancel controls in one predictable container
  - Avoid controls shifting between top and bottom positions across states
  - On mobile, prefer full-width buttons or a vertical stack with the primary action first
  Confidence: Medium-High.
- Promote section semantics in both modes:
  - Wrap grouped content in semantic `section` containers where practical
  - Attach each section to a visible heading using `aria-labelledby` when the container itself needs a landmark-like label
  Confidence: Medium.
- Keep inline status messaging near the title area, but ensure it remains readable and non-overlapping on `xs` widths.
  Confidence: High.
  Rationale: Save state is already exposed in-page; Phase 77 should harden spacing and announcement behavior, not move feedback to a new pattern.
- Validate URLs on blur and save as currently implemented, but do not add custom keyboard or focus management unless a concrete defect requires it.
  Confidence: High.

## Don't Hand-Roll
- Do not build custom breakpoint listeners for layout collapse.
  Use MUI breakpoint props and `useMediaQuery` instead.
- Do not replace native form labeling with placeholder-only inputs or icon-only affordances.
  Use visible labels and helper/error text.
- Do not create a bespoke accessibility audit harness.
  Use `vitest-axe`, Testing Library role/name queries, and Playwright mobile coverage already present in the repo.
- Do not invent a custom focus-ring system that suppresses browser/MUI defaults globally.
  Adjust focus styles only where contrast or visibility is insufficient.
- Do not hand-roll dialog semantics for discard confirmation.
  Keep MUI `Dialog`, which already supplies the correct modal structure.
- Do not create a separate mobile-only profile page.
  Harden the existing component tree through responsive layout adjustments.

## Common Pitfalls
- Leaving `Grid` items side-by-side at `xs` widths.
  This is the most likely cause of cramped editing and horizontal pressure on small screens.
- Styling section titles as text only.
  Screen readers do not get heading navigation benefits unless the rendered element is an actual heading.
- Letting helper text or success/error feedback collapse layout unpredictably.
  Reserve enough vertical rhythm so status text does not cause button jumps when it appears.
- Making icon-only or color-only state indicators.
  Unsaved/saved/saving states should retain readable text, not rely on icon color alone.
- Over-constraining card width or padding on mobile.
  Large fixed padding plus nested cards is a common cause of effective content shrinkage even without explicit overflow.
- Forgetting keyboard-visible focus during custom `sx` polish.
  WCAG focus guidance requires a persistent visible indicator; avoid removing outlines or lowering contrast.
- Testing only desktop-width JSDOM interactions.
  This phase needs at least one real browser mobile viewport check because spacing, wrapping, and touch-target behavior are viewport-sensitive.

## Code Examples
```tsx
// Mobile-first edit section: single column on xs, selective pairing on sm+
<Grid container spacing={{ xs: 2, sm: 3 }}>
  <Grid size={{ xs: 12 }}>
    <TextField fullWidth label="Full Name" value={formState.fullName} />
  </Grid>
  <Grid size={{ xs: 12 }}>
    <TextField fullWidth label="Email Address" value={formState.email} disabled />
  </Grid>
  <Grid size={{ xs: 12 }}>
    <TextField fullWidth label="Phone Number" value={formState.phone} />
  </Grid>
  <Grid size={{ xs: 12, sm: 8 }}>
    <TextField fullWidth label="City" value={formState.city} />
  </Grid>
  <Grid size={{ xs: 12, sm: 4 }}>
    <TextField fullWidth label="State" value={formState.state} />
  </Grid>
</Grid>
```

```tsx
// Section headings should be real headings, not only visual labels
<Box component="section" aria-labelledby="profile-links-heading">
  <Typography
    id="profile-links-heading"
    variant="subtitle2"
    component="h2"
    sx={{ fontWeight: 700, mb: 2 }}
  >
    Professional Links
  </Typography>
  <Stack spacing={2}>
    {/* fields */}
  </Stack>
</Box>
```

```tsx
// Stable mobile action area: vertical stack on xs, row on sm+
<Stack
  direction={{ xs: 'column-reverse', sm: 'row' }}
  spacing={1.5}
  justifyContent="flex-end"
>
  <Button variant="outlined" size="large" fullWidth={false}>
    Cancel
  </Button>
  <Button variant="contained" size="large" fullWidth={false}>
    Save Changes
  </Button>
</Stack>
```

```tsx
// Accessibility regression test with existing tooling
import { axe, toHaveNoViolations } from 'vitest-axe';

expect.extend(toHaveNoViolations);

it('has no obvious accessibility violations in edit mode', async () => {
  const user = userEvent.setup();
  const { container } = renderProfilePage();

  await screen.findByText('Taylor Person');
  await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

  expect(await axe(container)).toHaveNoViolations();
});
```

```ts
// Mobile viewport regression with Playwright
import { test, expect, devices } from '@playwright/test';

test.use({ ...devices['iPhone 13'] });

test('profile edit layout stays single-column on mobile', async ({ page }) => {
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Edit Profile' }).click();

  await expect(page.getByLabel('Full Name')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save Changes' })).toBeVisible();
});
```

## Sources Consulted
- MUI Grid: https://mui.com/material-ui/react-grid/
- MUI Text Field: https://mui.com/material-ui/react-text-field/
- MUI useMediaQuery: https://mui.com/material-ui/react-use-media-query/
- W3C WCAG 2.2 Understanding Reflow (SC 1.4.10): https://www.w3.org/WAI/WCAG22/Understanding/reflow
- W3C Technique C38 (labels and inputs reflow with flexbox): https://www.w3.org/WAI/WCAG21/Techniques/css/C38
- W3C WCAG 2.2 Understanding Focus Visible (SC 2.4.7): https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
- W3C WCAG 2.2 Understanding Label in Name (SC 2.5.3): https://www.w3.org/WAI/WCAG22/Understanding/label-in-name
- W3C WAI Page Structure Tutorial, Headings: https://www.w3.org/WAI/tutorials/page-structure/headings/
- Playwright Emulation: https://playwright.dev/docs/emulation

## Recommended Planning Direction
1. Refactor edit-mode layout to a strict mobile-first single-column baseline, keeping only `city/state` paired above `sm`.
2. Upgrade section labels to semantic headings and confirm discard/save feedback remains readable and keyboard-visible.
3. Add regression coverage in three layers: RTL interaction assertions, `vitest-axe` accessibility checks, and one Playwright mobile viewport test for edit mode.
