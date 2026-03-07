---
phase: quick
plan: 7
type: execute
wave: 1
depends_on: []
files_modified: [
  "/Users/michaelrobert/.gemini/get-shit-done/bin/lib/init.cjs",
  "/Users/michaelrobert/.gemini/get-shit-done/bin/gsd-tools.cjs",
  "/Users/michaelrobert/.gemini/get-shit-done/workflows/execute-plan.md"
]
autonomous: true
requirements: []
must_haves:
  truths:
    - "User can execute a specific plan using `/gsd:execute-plan {id}`"
    - "Individual plan execution correctly loads context for the specific plan"
    - "Individual plan execution updates STATE.md and ROADMAP.md correctly"
  artifacts:
    - path: "/Users/michaelrobert/.gemini/get-shit-done/bin/lib/init.cjs"
      provides: "New init execute-plan subcommand"
    - path: "/Users/michaelrobert/.gemini/get-shit-done/workflows/execute-plan.md"
      provides: "Updated workflow supporting targeted execution"
  key_links:
    - from: "/Users/michaelrobert/.gemini/get-shit-done/bin/gsd-tools.cjs"
      to: "/Users/michaelrobert/.gemini/get-shit-done/bin/lib/init.cjs"
      via: "init execute-plan call"
---

<objective>
Implement `/gsd:execute-plan {id}` to allow individual plan execution in the GSD toolset.

Purpose: Allow granular control over plan execution without having to run the entire phase or rely on the "next incomplete" logic.
Output: Updated CLI and workflow for targeted plan execution.
</objective>

<execution_context>
@/Users/michaelrobert/.gemini/get-shit-done/workflows/execute-plan.md
</execution_context>

<context>
@/Users/michaelrobert/.gemini/get-shit-done/bin/gsd-tools.cjs
@/Users/michaelrobert/.gemini/get-shit-done/bin/lib/init.cjs
@/Users/michaelrobert/.gemini/get-shit-done/workflows/execute-plan.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add execute-plan to init.cjs</name>
  <files>/Users/michaelrobert/.gemini/get-shit-done/bin/lib/init.cjs</files>
  <action>
    - Create `cmdInitExecutePlan(cwd, planId, raw)` in `lib/init.cjs`.
    - Implement plan ID parsing: split `{id}` at the last hyphen (e.g., `46-01` -> `phase="46"`, `plan="01"`).
    - Use `findPhaseInternal(cwd, phase)` to locate the phase directory.
    - Validate that the plan file exists (e.g., `46-01-PLAN.md`).
    - Return a JSON object identical to `cmdInitExecutePhase` but with additional fields:
      - `target_plan`: The parsed plan number (e.g., `01`).
      - `plan_id`: The full plan ID (e.g., `46-01`).
      - `plan_file`: The relative path to the plan file.
    - Export the new function.
  </action>
  <verify>
    <automated>node /Users/michaelrobert/.gemini/get-shit-done/bin/gsd-tools.cjs init execute-plan 46-01 --raw | grep -q "target_plan"</automated>
  </verify>
  <done>init execute-plan returns correct JSON for a valid plan ID</done>
</task>

<task type="auto">
  <name>Task 2: Register execute-plan in gsd-tools.cjs</name>
  <files>/Users/michaelrobert/.gemini/get-shit-done/bin/gsd-tools.cjs</files>
  <action>
    - Import `cmdInitExecutePlan` from `lib/init.cjs`.
    - Add a new case `execute-plan` to the `init` switch block in `main()`.
    - Ensure it passes `args[2]` (the plan ID) to the command.
  </action>
  <verify>
    <automated>node /Users/michaelrobert/.gemini/get-shit-done/bin/gsd-tools.cjs init execute-plan 46-01 --raw</automated>
  </verify>
  <done>gsd-tools CLI recognizes 'init execute-plan' command</done>
</task>

<task type="auto">
  <name>Task 3: Update execute-plan.md workflow</name>
  <files>/Users/michaelrobert/.gemini/get-shit-done/workflows/execute-plan.md</files>
  <action>
    - Update `init_context` step:
      - Check if a `$PLAN_ARG` is provided.
      - If provided, call `init execute-plan $PLAN_ARG`.
      - Otherwise, use the existing `init execute-phase` logic (falling back to discovery).
    - Update `identify_plan` step:
      - Use `INIT.target_plan` or `INIT.plan_file` if they exist to set the current plan.
      - Skip the automatic discovery of "first incomplete" if targeted.
    - Update the `Success Criteria` section to reflect that a specific plan can be targeted.
  </action>
  <verify>
    <automated>grep -q "execute-plan" /Users/michaelrobert/.gemini/get-shit-done/workflows/execute-plan.md</automated>
  </verify>
  <done>execute-plan.md workflow handles targeted execution correctly</done>
</task>

</tasks>

<success_criteria>
- `node gsd-tools.cjs init execute-plan 46-01` returns valid JSON with `target_plan: "01"`.
- `execute-plan.md` instructions correctly route to the targeted plan when invoked with a plan ID.
</success_criteria>

<output>
After completion, create .planning/phases/47-tooling/47-01-SUMMARY.md
</output>
