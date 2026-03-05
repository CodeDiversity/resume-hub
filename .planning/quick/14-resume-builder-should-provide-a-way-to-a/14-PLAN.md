# Quick Plan 14: Resume Builder should provide a way to add projects and skills from within the flow

## Goal
Allow users to add and edit `projects` and `skills` directly inside the resume builder flow so they do not need to leave the flow to populate these sections.

## Tasks

1. Add in-flow Projects and Skills entry points in Resume Builder
- Update the resume builder step UI to surface clear controls for adding `projects` and `skills` within the active flow.
- Reuse existing form patterns/components where possible so behavior matches other resume sections.
- Ensure users can create at least one project and one skill from the builder without navigating away.

2. Wire Projects and Skills form state into resume save/export payload
- Extend builder state mapping so newly added `projects` and `skills` are included in submit/update payloads.
- Align payload shape with existing server/shared contracts to avoid schema validation regressions.
- Confirm edit flows preserve and rehydrate projects/skills values correctly.

3. Add focused coverage and run full validation
- Add/update tests for the builder flow covering add/edit behavior and payload inclusion for `projects` and `skills`.
- Run `npm run lint:ci` and `npm run test:ci` from repo root.
- Fix any failing issues before marking task complete.

## Completion Criteria
- Users can add projects and skills from inside resume builder flow.
- Saved/exported resumes include those projects/skills correctly.
- CI lint and tests pass from root.
