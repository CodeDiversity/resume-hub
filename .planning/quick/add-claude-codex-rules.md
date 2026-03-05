# Add Claude and Codex AI Agent Rules

Extend AI agent validation rules to Claude and Codex (GitHub Copilot) agents.

## Problem
Mandates for testing and linting before completion are only currently defined in `GEMINI.md`. Other agents like Claude and Codex might not see these rules.

## Solution
- Create `CLAUDE.md` in the repository root with the same mandate as `GEMINI.md`.
- Update `.github/copilot-instructions.md` to include the mandate about tests and linting.
- Ensure the rules are clear and actionable for each specific platform.

## Tasks
- [ ] Create `CLAUDE.md` in the repository root.
- [ ] Update `.github/copilot-instructions.md` with the mandate: "All AI agents working on this project must ensure that all relevant tests pass and there are no linting errors before completing a task."
- [ ] Verify both files are correctly placed and formatted.
