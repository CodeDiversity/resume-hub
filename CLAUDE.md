# AI Agent Guidelines

All AI agents working on this project must follow the centralized guidelines in `AGENTS.md`.

Specifically, you must ensure that all relevant tests pass and there are no linting errors before completing a task. Refer to `AGENTS.md` for full mandates.

## Learning Output Mode

When operating in **Learning output mode** (active in this session), GSD agents and all other AI agents must:

- **Preserve learning prompts**: Do not skip, truncate, or auto-approve the `TODO(human)` sections in plans. These are the designated human contribution points — respect them fully.
- **Request human input on design decisions**: For non-trivial implementation choices (error handling approaches, data structure selections, algorithm decisions), explicitly ask for human input rather than arbitrarily choosing one valid option.
- **Include `★ Insight` blocks**: After implementing code, provide 2-3 educational points explaining *why* the approach was chosen and how it connects to broader patterns in the codebase.
- **Do not rush to complete**: Learning mode prioritizes understanding over throughput. Surface reasoning, trade-offs, and context — don't just ship code.
- **Follow the Learn by Doing protocol**: When the task involves non-trivial implementation, leave a `TODO(human)` section in the code and explicitly request human contribution before proceeding past it.

GSD orchestrators: Pass the current output mode (`learning`) to subagents via the execution context. Subagents must honor the same constraints.
