# Technology Stack: v3.7 Profile UX Refresh

## Recommended Stack / Primitives

### Keep the existing app stack
| Technology | Version / Source | Use in v3.7 | Why |
|------------|------------------|-------------|-----|
| React | `^19.2.0` | Keep `ProfilePage` as a client-rendered page with local UI state | The current page already owns edit mode, dirty detection, save flow, and navigation guards locally. This milestone is presentation-first, not a state-management rewrite. |
| MUI | `^7.3.8` | Use layout and feedback primitives already in the app: `Box`, `Stack`, `Card`, `CardContent`, `Typography`, `Button`, `Alert`, `TextField`, `Divider`, `Chip` only where it improves affordance | The app already uses MUI broadly, and the profile page is already implemented with it. A refresh should deepen MUI usage rather than introduce a parallel component system. |
| Existing semantic theme | `client/src/theme/semanticTheme.ts` | Use palette tokens from `theme.palette.semantic` plus MUI spacing/breakpoints | The app already defines semantic surface, text, and action colors. Profile polish should come from those tokens so the page matches the rest of the product. |
| Existing profile services | `getProfile`, `updateProfile` in `@/services/profile` | Keep the current fetch/update contract untouched | Milestone scope explicitly excludes backend/schema work, and the page already has working fetch/update flows. |
| Existing Redux snackbar pattern | `showSnackbar` in `@/features/ui/uiSlice` | Continue using global snackbar for save/error feedback | This is already wired into the current page and matches app-wide feedback behavior. |
| Vitest + Testing Library | current client test stack | Extend page tests around refreshed structure, actions, and responsive layout behavior | Existing tests already exercise read-only/edit/save/discard behavior. v3.7 should preserve those flows while adding coverage for the new hierarchy and affordances. |

### Recommended MUI building blocks for the refresh
- Use a two-layer page shell: outer `Box` for page spacing/background treatment, inner `Card` or section cards for grouped content.
- Use `Stack` for vertical rhythm and `Grid` or responsive flex rows for contact/detail groupings. The current fixed row for city/state should become breakpoint-aware.
- Use `Divider` and small section headers (`Typography` + optional caption text) to create clearer information chunks instead of a single uninterrupted list/form.
- Use `Button` variants deliberately: one dominant primary save action, one secondary edit/cancel action, and optional subtle inline actions for specific affordances.
- Use MUI link-capable text presentation for URLs so read-only mode feels intentional rather than like raw strings.
- Use `Alert` for save success/error states that need persistence within the page, and keep the snackbar for transient global confirmation.
- Use `useMediaQuery` only if the refreshed layout truly needs logic-level breakpoint changes; otherwise prefer responsive `sx` and grid props first.

## What Not To Add

- Do not add a new form library such as React Hook Form or Formik. The page already has a small controlled form, custom URL normalization, and dirty-state behavior; replacing that would add risk with little payoff for this milestone.
- Do not add a new design system or utility CSS layer such as Tailwind, Chakra, or styled-component-only page patterns. The app is already standardized on MUI + `sx`.
- Do not add backend/API/schema changes. No new profile fields, no DTO expansion, no server validation rewrite.
- Do not add page-local async state libraries. React Query is installed, but this page already uses direct service calls successfully and the milestone does not require cache invalidation complexity.
- Do not split this into many tiny premature abstractions. A small extraction into presentational subcomponents is reasonable; a full feature module rewrite is not.
- Do not introduce animation libraries for polish. If motion is used at all, keep it to lightweight MUI-supported transitions already available in the stack.

## Integration Implications

### Current code constraints
- [`client/src/pages/ProfilePage.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/ProfilePage.tsx) currently combines loading, error, read-only view, edit form, URL normalization, save handling, and unsaved-navigation interception in one file.
- [`client/src/pages/__tests__/ProfilePage.test.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/__tests__/ProfilePage.test.tsx) already locks in critical behavior: loading state, retry behavior, read-only defaults, URL validation, save success, and discard-confirmation flows.

### Safe integration path
- Keep `getProfile()` and `updateProfile()` call sites in the page layer unless a small extraction clearly improves readability without changing behavior.
- Preserve `ProfileFormState`, `buildUpdatePayload()`, and the existing URL blur/save normalization path. The refresh should not alter profile data semantics.
- Preserve the current unsaved-change protections (`beforeunload` plus intercepted in-app anchor navigation) unless the page is deliberately migrated to a more app-wide navigation blocking primitive later.
- If the page is split, prefer a small set of focused UI components such as `ProfileHeader`, `ProfileSummarySection`, `ProfileContactSection`, and `ProfileActions`, while leaving service calls and save/discard orchestration in `ProfilePage`.
- Any structural change must keep accessible labels and button names stable unless tests are updated intentionally. Existing tests rely on labels like `Full Name`, `LinkedIn URL`, `Portfolio URL`, `Edit`, `Save`, `Cancel`, `Discard`, and `Keep editing`.

## Concrete Implementation Guidance

### Layout
- Move from one generic content stack to a page shell with a clearer top section:
  - Title plus short supporting copy.
  - Primary page action aligned with the header.
  - Optional saved/incomplete status treatment near the top, not buried in the form body.
- Group profile data into explicit sections:
  - Identity: full name, email.
  - Contact: phone, city/state.
  - Links: LinkedIn, portfolio.
- In read-only mode, render grouped values with stronger label/value contrast and graceful empty states. Avoid a flat list of six `Typography` rows.
- In edit mode, keep the same grouping so the page does not visually reflow into a different mental model.

### Responsive behavior
- Use responsive `sx` and grid sizing so city/state and action rows stack cleanly on small screens.
- Keep action buttons full-width or evenly distributed on mobile if the current right-aligned desktop footer becomes cramped.
- Maintain a single-column reading flow on narrow viewports; do not force side-by-side fields below the small breakpoint.

### Action affordances and feedback
- Make `Save` the single visual primary action while editing.
- Keep `Cancel` secondary and visually separated enough to reduce accidental taps.
- Surface incomplete profile content with lightweight inline cues using existing MUI primitives. Prefer text, helper copy, or subtle chips over new validation systems.
- Keep inline URL validation exactly where it already exists: blur/save for `LinkedIn URL` and `Portfolio URL`.

### Code organization
- Extract only along presentation boundaries if the file becomes hard to maintain after the refresh.
- Keep shared helpers in the same page file unless they are reused elsewhere; this milestone does not justify a new feature package.
- Prefer theme-aware `sx` objects over hard-coded one-off colors so the refreshed design uses the existing semantic palette.

### Testing expectations
- Update or add tests for:
  - Refreshed section headings / grouped presentation.
  - Responsive action layout if breakpoint-driven rendering changes.
  - Link rendering in read-only mode if raw URL text becomes clickable anchors.
  - Any new incomplete-profile cue that should appear when optional data is missing.
- Preserve all existing behavioral tests for save, validation, retry, and discard flows.
