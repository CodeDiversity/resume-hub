# Add AI Agent Rules for Validation

AI agents working in this repository should be required to ensure that all tests pass and there are no linting errors before completing a task.

## Problem
Currently, there are no explicit repository-level rules (like `GEMINI.md`) that mandate agents to perform these checks. While the CLI's system prompt has some guidelines, making them explicit in the project's root ensures consistency and higher quality.

## Solution
- Create a `GEMINI.md` file in the root directory.
- Add a mandate to `GEMINI.md` that all agents MUST run tests and lint checks before finalizing changes.
- Ensure the mandate is clear and actionable.

## Tasks
- [ ] Create `GEMINI.md` in the repository root.
- [ ] Add the mandate: "All AI agents working on this project must ensure that all relevant tests pass and there are no linting errors before completing a task."
- [ ] Verify the file is correctly placed and formatted.
