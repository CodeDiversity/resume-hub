---
phase: quick
plan: 7
type: execute
files_modified: [
  "~/.gemini/get-shit-done/bin/gsd-tools.cjs",
  "~/.gemini/get-shit-done/workflows/execute-plan.md",
  "~/.gemini/get-shit-done/workflows/execute-phase.md"
]
autonomous: true
---

<objective>
Implement `/gsd:execute-plan {id}` to allow individual plan execution.

Purpose: Provide granular control over phase execution by allowing users to run plans one by one.
Output: Updated GSD toolset with `execute-plan` command support.
</objective>

<execution_context>
@/Users/michaelrobert/.gemini/get-shit-done/workflows/execute-plan.md
</execution_context>

<tasks>

<task type="auto">
  <name>Task 1: Add execute-plan command to GSD CLI</name>
  <files>~/.gemini/get-shit-done/bin/gsd-tools.cjs</files>
  <action>
    - Add a new command `execute-plan` to the CLI tool.
    - It should take a plan ID (e.g., "46-01") or a path to a PLAN.md file.
    - It should identify the phase from the ID and locate the corresponding plan file.
    - If successful, it should trigger the `execute-plan` workflow for that specific plan.
  </action>
</task>

<task type="auto">
  <name>Task 2: Update execute-phase to allow targeting</name>
  <files>~/.gemini/get-shit-done/workflows/execute-phase.md</files>
  <action>
    - Add documentation/instruction to `execute-phase.md` about the new `execute-plan` command as an alternative for granular control.
    - (Optional) Add a `--plan {id}` flag to `execute-phase` that delegates to the new logic.
  </action>
</task>

<task type="auto">
  <name>Task 3: Refine execute-plan workflow</name>
  <files>~/.gemini/get-shit-done/workflows/execute-plan.md</files>
  <action>
    - Ensure the `execute-plan` workflow can be invoked independently with a specific plan ID.
    - Update the `init_context` and `identify_plan` steps to handle a direct plan ID input.
  </action>
</task>

</tasks>

<success_criteria>
- `/gsd:execute-plan 46-01` correctly identifies and starts execution for the specific plan.
- The command works even if other plans in the same wave are not yet completed.
- State updates and commits are handled as they would be during a full phase execution.
</success_criteria>
