# Features: v3.7 Profile UX Refresh

## Scope Guardrails
- This milestone improves presentation, grouping, responsiveness, and editing clarity on the existing profile page.
- Existing fetch/update behavior, current profile schema, and current validation rules should be preserved unless a UX improvement requires a light-touch refinement.
- Success means the page feels intentionally designed and easier to use on desktop and mobile without expanding product surface area.

## Category 1: Read-Only Presentation

### Table Stakes
- Replace the current plain stacked text block with clearer visual hierarchy for name, primary identity details, and supporting contact links.
- Group related information into obvious sections such as personal details, contact details, and professional links.
- Improve empty-state copy so missing values read as intentional profile completeness cues instead of raw absences.
- Keep the page easy to scan at a glance, with better spacing, section labels, and alignment than the current single-column text list.

### Differentiators
- Add a lightweight profile summary or header treatment that makes the page feel more premium without introducing new data requirements.
- Surface incomplete profile signals in a subtle, helpful way, such as section-level cues or a lightweight completion treatment.
- Turn link-based fields into more polished display affordances, such as recognizable external link presentation rather than plain text dumps.

### Anti-Features
- Do not add avatars, cover photos, or image upload workflows.
- Do not add analytics, scoring, or AI-driven recommendations about profile quality.
- Do not redesign the entire account/settings area beyond the profile page itself.

### Complexity Notes
- Low to medium complexity. Most work is presentational within [`client/src/pages/ProfilePage.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/ProfilePage.tsx).
- Main risk is over-designing the page and creating more visual noise than clarity.

## Category 2: Editing Experience

### Table Stakes
- Preserve the existing edit mode but restructure the form into clearer sections with stronger labels and more deliberate spacing.
- Fix small-screen layout issues, especially the current `City` and `State` row, so editing remains comfortable on mobile.
- Make primary and secondary actions more obvious, including edit, save, cancel, and dirty-state handling.
- Keep inline validation and save feedback clear and visually consistent with the refreshed layout.

### Differentiators
- Add section-level edit affordances or anchor points that reduce the feeling of editing one long generic form.
- Improve perceived quality during save flows with tighter button states, inline status treatment, or better placement of success messaging.
- Use read-only-to-edit transitions that feel polished without adding interaction complexity.

### Anti-Features
- Do not introduce autosave for this milestone.
- Do not split the page into a multi-step wizard.
- Do not add new editable profile fields or account preferences.

### Complexity Notes
- Medium complexity because layout changes must preserve existing edit, discard, validation, and save behavior already covered by tests in [`client/src/pages/__tests__/ProfilePage.test.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/__tests__/ProfilePage.test.tsx).
- Highest implementation risk is UI refactoring that accidentally regresses dirty-state prompts or inline URL validation.

## Category 3: Feedback, Status, and Completeness Cues

### Table Stakes
- Provide clearer visual cues for the current mode: viewing, editing, saving, and saved.
- Make incomplete profile content easier to notice in both read-only and edit states.
- Keep success and error feedback obvious without forcing users to hunt between inline alerts and global snackbars.

### Differentiators
- Add a lightweight completion framing that encourages profile polish without becoming a new product system.
- Use contextual helper text to explain why certain fields matter, especially when blank.
- Tighten the relationship between inline field validation and page-level save feedback so the page feels more coherent.

### Anti-Features
- Do not add notification centers, progress gamification, badges, or reminder systems.
- Do not add backend-driven completeness scoring or persistence for draft status.

### Complexity Notes
- Low to medium complexity if implemented with existing client state only.
- Risk increases if the milestone tries to invent new status models rather than styling current states more clearly.

## Category 4: Responsive and Visual Polish

### Table Stakes
- Ensure the refreshed layout works cleanly on both desktop and mobile widths.
- Improve section spacing, card rhythm, and typography hierarchy so the page feels less like a default MUI scaffold.
- Maintain accessible contrast, readable field labels, and predictable tab/focus behavior.

### Differentiators
- Introduce a stronger visual shell, such as section cards, dividers, or header treatments, that makes the page feel materially more polished than v3.6.
- Use restrained visual accents to guide attention to primary information and actions without overwhelming the form.

### Anti-Features
- Do not introduce heavy animation, parallax, or decorative motion that slows down editing.
- Do not add a complex component system overhaul just for this page.

### Complexity Notes
- Low to medium complexity if changes stay localized to the profile page and existing shared MUI primitives.
- The key tradeoff is polish versus maintainability; bespoke styling should stay easy to reason about.

## Recommended Milestone Shape
- **Must ship:** clearer sectioned layout, mobile-safe form grouping, better action hierarchy, and stronger saved/incomplete cues.
- **Nice differentiators:** lightweight completion treatment, premium header presentation, and more polished display of professional links.
- **Avoid for v3.7:** new schema fields, avatars/media, autosave, wizard flows, or any backend work not directly required for UX polish.
