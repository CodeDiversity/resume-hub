# Phase 114: add-eslint-with-sensible-rules-less-strict - Context

**Gathered:** 2026-03-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Install and configure ESLint at root level for the client package. Configure sensible rules that catch real issues without excessive noise. ESLint should warn but not fail the build.

</domain>

<decisions>
## Implementation Decisions

### Scope
- Lint client/ directory only
- Do not lint server/ or shared/ in this phase

### Unused variables
- @typescript-eslint/no-unused-vars: warn level
- Allow unused variables prefixed with underscore
- Allow unused function arguments

### CI behavior
- ESLint errors produce warnings only
- Build does not fail on lint errors
- Exit code is always 0

### Rule strictness
- Sensible defaults, less strict than TypeScript-ESLint recommended
- Focus on catching real bugs, not style issues

### Claude's Discretion
- Exact rule configuration values
- Which specific rules to relax beyond unused-vars
- Whether to extend existing client eslint.config.js or create new root config

</decisions>

<code_context>
## Existing Code Insights

### Current State
- Root has eslint.config.mjs but eslint package NOT installed
- `npm run lint` fails because eslint binary missing at root
- Client has its own eslint.config.js with eslint installed in client/node_modules

### Integration Points
- Root package.json has "lint": "eslint ." script
- Client has its own lint script in client/package.json
- Need to determine: extend client config, or create standalone root config

</code_context>

<specifics>
## Specific Ideas

- User flagged that Phase 113 required workarounds due to strict unused-vars rule
- User wants ESLint to help catch issues, not block development with nitpicky rules
- "Less strict" means warnings over errors where reasonable

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 114-add-eslint-with-sensible-rules-less-strict*
*Context gathered: 2026-03-20*
