---
phase: quick
plan: 6
type: execute
wave: 1
depends_on: []
files_modified:
  - .github/workflows/pr-pipeline.yml
  - package.json
autonomous: true
requirements: []
user_setup: []
must_haves:
  truths:
    - "GitHub Actions runs on pull requests as a CI pipeline"
    - "Pipeline executes lint and tests before PR merge"
    - "Pipeline covers both client and server test commands"
  artifacts:
    - path: ".github/workflows/pr-pipeline.yml"
      contains: "pull_request"
    - path: ".github/workflows/pr-pipeline.yml"
      contains: "lint"
    - path: ".github/workflows/pr-pipeline.yml"
      contains: "test"
    - path: "package.json"
      contains: "lint:ci"
    - path: "package.json"
      contains: "test:ci"
  key_links:
    - from: ".github/workflows/pr-pipeline.yml"
      to: "package.json scripts"
      via: "npm run lint:ci and npm run test:ci"
---

<objective>
Add a GitHub Pull Request pipeline that automatically runs lint and tests, so every PR is validated before merge.

Purpose: Enforce code quality and catch regressions early
Output: A PR-triggered GitHub Actions workflow that runs lint + test checks
</objective>

<context>
@/Users/michaelrobert/Documents/GitHub/resume-hub/package.json
@/Users/michaelrobert/Documents/GitHub/resume-hub/client/package.json
@/Users/michaelrobert/Documents/GitHub/resume-hub/server/package.json
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add CI scripts for lint and test at repo root</name>
  <files>package.json</files>
  <action>
Add two root-level scripts that CI can call consistently:
1. `lint:ci` to run client lint checks.
2. `test:ci` to run client tests in run mode and server tests in CI-safe mode.

Keep existing scripts unchanged and only add CI-focused aliases.
  </action>
  <verify>
<automated>node -e "const s=require('./package.json').scripts; console.log(Boolean(s['lint:ci']), Boolean(s['test:ci']))"</automated>
  </verify>
  <done>Root package.json contains working `lint:ci` and `test:ci` scripts.</done>
</task>

<task type="auto">
  <name>Task 2: Create PR GitHub Actions pipeline for lint and tests</name>
  <files>.github/workflows/pr-pipeline.yml</files>
  <action>
Create a GitHub Actions workflow that:
1. Triggers on `pull_request`.
2. Checks out code and sets up Node.js.
3. Installs dependencies with npm in root, client, and server.
4. Runs `npm run lint:ci`.
5. Runs `npm run test:ci`.

Keep the workflow self-contained and deterministic for PR validation.
  </action>
  <verify>
<automated>grep -n "pull_request\\|lint:ci\\|test:ci" .github/workflows/pr-pipeline.yml</automated>
  </verify>
  <done>PR workflow exists and runs both lint and test stages through CI scripts.</done>
</task>

</tasks>

<verification>
After both tasks:
- `npm run lint:ci` succeeds locally
- `npm run test:ci` succeeds locally
- Opening a PR triggers the GitHub Actions workflow and starts lint + test checks
</verification>

<success_criteria>
Every pull request automatically runs a pipeline that executes lint and tests, and the checks must pass before merge.
</success_criteria>

<output>
After completion, create `.planning/quick/6-add-a-pr-action-with-github-that-runs-te/6-SUMMARY.md`
</output>
