# Centralize AI Agent Rules in AGENTS.md

Create a central `AGENTS.md` file as the source of truth for all AI agent mandates and update platform-specific files to reference it.

## Problem
Currently, mandates are duplicated across `GEMINI.md`, `CLAUDE.md`, and `.github/copilot-instructions.md`. This makes it harder to update and maintain the rules.

## Solution
- Create `AGENTS.md` in the repository root with the full testing and linting mandate.
- Update `GEMINI.md` and `CLAUDE.md` to reference `AGENTS.md`.
- Update `.github/copilot-instructions.md` to reference `AGENTS.md`.
- Ensure all files are consistent and clear.

## Tasks
- [ ] Create `AGENTS.md` in the repository root.
- [ ] Update `GEMINI.md` to reference `AGENTS.md`.
- [ ] Update `CLAUDE.md` to reference `AGENTS.md`.
- [ ] Update `.github/copilot-instructions.md` to reference `AGENTS.md`.
- [ ] Verify all files are correctly placed and formatted.
