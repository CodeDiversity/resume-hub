---
phase: quick
plan: 33
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/pages/ProfilePage.tsx
  - client/src/pages/__tests__/ProfilePage.test.tsx
autonomous: true
requirements: []
---

<objective>
Stop the profile page from spamming `GET /users/me`, which is triggering Nest throttling and surfacing `ThrottlerException: Too Many Requests`.

Purpose: Stabilize the initial profile load path so the page fetches once per intended load and add a regression test to catch repeated requests.
Output: Profile page loads without request loops or 429 spam.
</objective>

<context>
@/Users/michaelrobert/Documents/GitHub/resume-hub/AGENTS.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Stabilize profile loader</name>
  <files>client/src/pages/ProfilePage.tsx</files>
  <action>
    Convert the inline `loadProfile` function into a stable callback so the mount effect does not re-run after every render. Keep retry buttons using the same callback.
  </action>
  <verify>
    <automated>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx vitest --run src/pages/__tests__/ProfilePage.test.tsx</automated>
  </verify>
  <done>Profile page does not repeatedly fetch `/users/me` on idle re-renders</done>
</task>

<task type="auto">
  <name>Task 2: Add regression coverage</name>
  <files>client/src/pages/__tests__/ProfilePage.test.tsx</files>
  <action>
    Assert the default profile page render issues exactly one profile fetch after the page settles.
  </action>
  <verify>
    <automated>cd /Users/michaelrobert/Documents/GitHub/resume-hub/client && npx vitest --run src/pages/__tests__/ProfilePage.test.tsx</automated>
  </verify>
  <done>Test fails if `getProfile` is called more than once during the initial render flow</done>
</task>

</tasks>

<verification>
Run `npm run lint:ci` and `npm run test:ci` from the repo root.
</verification>

<success_criteria>
- Profile page issues one `/users/me` request per intended load instead of looping
- Profile page tests pass with the new regression assertion
- `npm run lint:ci` exits with code 0
- `npm run test:ci` exits with code 0
</success_criteria>

<output>
After completion, create `.planning/quick/33-throttlerexception-too-many-requests-hap/33-SUMMARY.md`
</output>
