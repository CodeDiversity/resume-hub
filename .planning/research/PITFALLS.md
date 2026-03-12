# Milestone v3.7 Pitfalls: Profile UX Refresh

## Scope Reality

This milestone is a refresh of an existing profile page, not a new profile feature. The current page already supports:

- loading, error, and not-found states
- read-only and edit modes
- inline URL validation and normalization
- save success and error feedback
- unsaved-changes protection for cancel, in-app navigation, and browser unload
- automated tests covering the current interaction contract

That changes the risk profile. The biggest failure mode is not "missing functionality"; it is accidentally breaking behavior that already works while making the page look more polished.

## Suggested Phase Ownership

Because no formal v3.7 phase breakdown was present in planning files, use these suggested phases when planning execution:

- **Phase 1: Layout and hierarchy refresh**  
  Owns read-only presentation, section grouping, visual hierarchy, empty-state presentation, and desktop polish.
- **Phase 2: Edit affordances and interaction safety**  
  Owns edit mode UI, button hierarchy, validation visibility, save/cancel/discard flows, and feedback clarity.
- **Phase 3: Responsive and accessibility hardening**  
  Owns mobile layout behavior, keyboard/screen-reader support, focus management, semantic structure, and regression coverage for responsive states.

## Pitfalls

### 1. Visual polish accidentally hides or weakens the primary action

**What goes wrong:** A cleaner header or more minimal card layout makes `Edit`, `Save`, and `Cancel` less obvious than they are now. Users can still technically complete tasks, but the page feels less usable because the actions are harder to find or interpret.

**Why this is a real risk here:** The current page is plain, but the action model is obvious. A refresh often introduces secondary icon buttons, floating affordances, subtle text links, or action placement changes that look refined on desktop mocks but reduce clarity in the real product.

**Prevention:**

- Keep one unmistakable primary action per mode.
- Preserve stable action placement between states where possible.
- Do not replace text actions with icon-only controls for core editing behavior.
- Validate the refreshed layout against the milestone requirement for clearer action cues, not just visual taste.

**Phase owner:** Phase 1 for placement and hierarchy, Phase 2 for final interaction wording and emphasis.

### 2. Section grouping improves aesthetics but makes the page harder to scan

**What goes wrong:** Contact, identity, location, and link fields get redistributed into more cards or decorative groupings that look organized in a static mock but increase eye travel and fragment related information.

**Why this is a real risk here:** The current implementation is linear and simple. The milestone explicitly wants stronger hierarchy and grouping, which creates a temptation to over-segment a small amount of content.

**Prevention:**

- Group fields by user task, not by visual symmetry.
- Keep read-only and edit grouping aligned so users do not have to remap the page mentally.
- Use headings and spacing to create hierarchy before adding extra containers.
- Treat "easier to scan" as a measurable outcome: fewer disconnected islands, clearer labels, and predictable order.

**Phase owner:** Phase 1.

### 3. Responsive regressions from desktop-first grouping

**What goes wrong:** The refreshed desktop layout looks polished, but mobile ends up with cramped two-column rows, uneven card spacing, clipped actions, or awkward stacking around the `City` and `State` fields.

**Why this is a real risk here:** The current edit form already has a horizontal `City` + `State` row. A visual refresh usually adds more layout structure, which increases the chance of breakage at narrow widths.

**Prevention:**

- Design mobile layout first for every grouped section.
- Collapse multi-column rows intentionally at small breakpoints instead of trusting default wrapping.
- Test the full edit flow at narrow widths, including dirty state, validation, dialog open, and saving.
- Avoid fixed widths that assume desktop space, especially for state/action areas.

**Phase owner:** Phase 1 for responsive layout decisions, Phase 3 for verification and hardening.

### 4. Accessibility loss during styling refresh

**What goes wrong:** Typography, muted colors, denser cards, or custom affordances reduce contrast, heading clarity, focus visibility, or screen-reader comprehension even though the page looks "more polished."

**Why this is a real risk here:** UI refreshes often trade obvious native semantics for visual control. The current implementation relies heavily on MUI defaults, which provide a safer baseline than custom-styled replacements.

**Prevention:**

- Preserve semantic heading structure and form labeling.
- Do not suppress focus rings without a stronger replacement.
- Validate color contrast for secondary text, placeholders, helper text, and disabled states.
- Ensure success, error, and discard-warning states remain perceivable without color alone.
- Prefer enhancing existing MUI semantics over replacing them with custom clickable containers.

**Phase owner:** Phase 3.

### 5. Read-only refresh breaks edit-mode parity

**What goes wrong:** The refreshed read-only view shows more polished field treatment, empty-state copy, or section labels, but edit mode still uses an unstructured flat form. The result feels inconsistent and makes switching modes cognitively expensive.

**Why this is a real risk here:** The milestone is about the profile page experience, not just the read-only snapshot. Refresh work often lands on the non-edit view first because it is easier to style.

**Prevention:**

- Treat read-only and edit mode as one system with the same grouping and information architecture.
- Decide section structure once, then implement it in both modes.
- Review mode transitions directly, not as separate screenshots.

**Phase owner:** Phase 1 establishes shared structure; Phase 2 ensures interaction parity.

### 6. Existing safety behavior gets dropped during component restructuring

**What goes wrong:** Unsaved-change protection for cancel, route changes, hash behavior, or browser unload regresses because the component is split up or action handlers are rewritten around the new layout.

**Why this is a real risk here:** The current page contains meaningful interaction logic beyond visual rendering. A refresh that extracts sections, swaps containers, or introduces new buttons can easily bypass the existing dirty-state safeguards.

**Prevention:**

- Treat unsaved-change protection as a non-negotiable contract of the page.
- Refactor presentation separately from navigation/discard logic where possible.
- Preserve current route-blocking behavior before introducing new action components.
- Expand tests if action placement or component boundaries change.

**Phase owner:** Phase 2, with verification in Phase 3.

### 7. Validation and helper feedback become less visible

**What goes wrong:** Inline URL validation, save success confirmation, or retry/error messaging becomes visually deemphasized, relocated, or hidden behind subtle styling that users can miss.

**Why this is a real risk here:** The current page already handles validation and status, but a refresh can unintentionally treat this feedback as visual clutter and reduce its prominence.

**Prevention:**

- Keep validation adjacent to the affected field.
- Ensure save success is visible in-page even if a snackbar also fires.
- Preserve clear retry actions for load and error states.
- Review the hierarchy of informational, success, and error messaging in both light and dense layouts.

**Phase owner:** Phase 2.

### 8. Empty and incomplete profile states get polished away instead of clarified

**What goes wrong:** Placeholder values such as `No name set`, `No phone set`, and `No location set` are replaced with visually minimal blanks or low-contrast placeholders, making incompleteness harder to notice and reducing motivation to finish the profile.

**Why this is a real risk here:** One of the milestone requirements is clearer cues around incomplete profile content. Refresh work often favors cleaner empty layouts that actually weaken these cues.

**Prevention:**

- Treat incomplete content as product communication, not filler text.
- Make missing information visually distinct from populated information.
- Pair missing-value presentation with clear edit affordances.
- Avoid silent blanks for absent fields.

**Phase owner:** Phase 1 for read-only presentation, Phase 2 for edit prompts and action cues.

### 9. New decorative elements create test brittleness or untested behavior gaps

**What goes wrong:** The refresh introduces structural wrappers, icon buttons, conditional sections, or responsive variants that change the rendered output enough to invalidate existing tests while still leaving important new behavior untested.

**Why this is a real risk here:** The current test file covers the important flows. A UI refresh can cause maintainers to "fix tests until green" without checking whether the core contract is still covered.

**Prevention:**

- Preserve role-based and label-based querying where possible.
- Update tests to reflect intended behavior changes, not incidental DOM shape.
- Add targeted tests for any new section headings, responsive action behavior, or accessibility-critical changes.
- Do not delete route-guard, discard, validation, or retry assertions just because the markup moved.

**Phase owner:** Phase 3.

### 10. Refresh scope creeps into schema or feature expansion

**What goes wrong:** The team starts adding new profile fields, profile completion scoring, avatar upload, or settings-level account changes because the page is already being redesigned.

**Why this is a real risk here:** Profile pages invite expansion, and a redesign can make adjacent product gaps feel more noticeable. But the milestone explicitly says the work is polish, not schema growth.

**Prevention:**

- Hold the current data model constant for v3.7.
- Use visual cues and grouping to improve clarity before proposing new fields.
- Reject changes that require backend, auth payload, or database contract changes unless they are essential to preserving existing behavior.

**Phase owner:** Phase 1 during scope definition and Phase 2 during implementation review.

## Non-Negotiable Regression Checklist

These should survive the refresh unchanged unless planning explicitly decides otherwise:

- User can view profile info without entering edit mode.
- User can enter edit mode from a clearly labeled action.
- User can save valid changes and sees both inline and global success feedback.
- Invalid LinkedIn and portfolio URLs remain blocked with field-level feedback.
- Canceling dirty edits still prompts for discard confirmation.
- In-app navigation with unsaved edits still prompts before leaving.
- Same-path hash navigation is not blocked incorrectly.
- Browser unload warning still appears when edits are dirty.
- Loading, error, and not-found states remain recoverable and readable.

## Most Likely Failure Pattern

The most likely v3.7 mistake is a desktop-polished read-only redesign that looks better in screenshots but regresses one of three things in the real product:

- action clarity
- mobile behavior
- existing safety/accessibility guarantees

Plan and review the milestone against those three axes first. The page already works; the refresh only succeeds if it still works after it looks better.
