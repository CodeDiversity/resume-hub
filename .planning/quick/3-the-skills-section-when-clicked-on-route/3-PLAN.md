---
phase: quick
plan: 3
type: execute
wave: 1
depends_on: []
files_modified:
  - /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/main.tsx
  - /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/skills/SkillsPage.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - "User can click Skills in navbar and stay on /skills route"
    - "Skills page loads and displays skills data from API"
    - "Skills can be added, edited, and deleted"
  artifacts:
    - path: "client/src/main.tsx"
      provides: "QueryClientProvider wrapper"
      contains: "QueryClientProvider"
  key_links:
    - from: "SkillsPage.tsx"
      to: "QueryClientProvider"
      via: "useQuery hook"
      pattern: "useQuery.*getSkills"
---

<objective>
Fix the Skills navigation issue where clicking Skills in the navbar briefly shows /skills in the URL but then redirects back to main route.

Purpose: The SkillsPage uses React Query's `useQuery` hook, but there is no QueryClientProvider in the app. This causes the query to fail, triggering a redirect. The fix is to either add QueryClientProvider or convert SkillsPage to use the same pattern as other pages (useEffect + direct service calls).
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
</execution_context>

<context>
# Issue Analysis

The NavigationBar correctly defines `/skills` route (line 29 of NavigationBar.tsx) and App.tsx has the route (line 167-176). The SkillsPage uses `useQuery` from '@tanstack/react-query' but there is no QueryClientProvider in the app (main.tsx only has Provider, ThemeProvider, BrowserRouter).

Other pages (ProjectsPage, WorkHistoryPage) use `useEffect` + direct service calls to fetch data - this pattern works without React Query.

The issue flow:
1. User clicks "Skills" in navbar
2. NavigationBar navigates to /skills
3. ProtectedRoute allows access (user is authenticated)
4. SkillsPage renders and calls useQuery
5. useQuery fails (no QueryClientProvider)
6. ErrorBoundary catches error and redirects to /
</context>

<tasks>

<task type="auto">
  <name>Add QueryClientProvider to main.tsx</name>
  <files>/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/main.tsx</files>
  <action>
Import QueryClient and QueryClientProvider from @tanstack/react-query. Create a QueryClient instance and wrap the app with QueryClientProvider. Place it inside Provider but outside BrowserRouter (order: Provider -> ThemeProvider -> QueryClientProvider -> BrowserRouter -> App).
  </action>
  <verify>
grep -n "QueryClientProvider" /Users/michaelrobert/Documents/GitHub/resume-hub/client/src/main.tsx</verify>
  <done>QueryClientProvider wraps the App component, React Query will work throughout the app</done>
</task>

</tasks>

<verification>
- Verify that clicking "Skills" in the navbar navigates to /skills and stays there
- Verify that the Skills page loads and displays correctly
- Verify that skills can be created, edited, and deleted
</verification>

<success_criteria>
- Clicking Skills in the navbar navigates to /skills and stays there (no redirect)
- Skills page loads and displays skills data
- Skills can be added, edited, and deleted
</success_criteria>

<output>
After completion, create `.planning/quick/3-the-skills-section-when-clicked-on-route/3-SUMMARY.md`
</output>
