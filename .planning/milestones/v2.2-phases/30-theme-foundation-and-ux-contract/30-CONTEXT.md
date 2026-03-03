# Phase 30: Theme Foundation and UX Contract - Context

**Gathered:** 2026-03-03
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish semantic theme tokens and accessible interaction-state rules across the authenticated app shell and Build Resume workflow so users experience consistent color semantics, readable contrast, and predictable hover/focus/selected/disabled behavior.

</domain>

<decisions>
## Implementation Decisions

### Semantic token architecture
- Define **foundation semantic tokens plus component mappings** in this phase (not raw values only).
- Include dedicated semantic families for:
  - Surface/background layers
  - Text emphasis levels
  - Action states
  - Status states (success, warning, error, info)
- Brand direction: **energetic high-contrast** (distinctive, assertive visual identity).
- Density target: **comfortable compact** aligned with current compact shell and dense Build Resume interactions.

### Accessibility and readability policy
- Accessibility baseline: **WCAG AA** for key workflows in app shell and Build Resume.
- Focus treatment: **high-visibility focus ring** for keyboard navigation consistency.
- Disabled treatment: **opacity + non-interactive cursor**, with concise explanatory hint where ambiguity is likely.
- Status messaging pattern: **inline + banner** (inline for local validation/action errors, banner for workflow-level outcomes).

### Interaction-state consistency
- Active nav state: **color + font-weight + subtle indicator** across desktop and mobile.
- Selected item treatment in dense selectors/lists: **tinted surface + border emphasis**.
- Hover treatment: **subtle layered hover** (discoverable, but lower priority than active/selected/focus).
- State precedence: **disabled wins** over selected/active when overlap occurs.

### Phase rollout scope
- Mandatory surfaces in Phase 30:
  - Authenticated app shell navigation (top bar + mobile drawer)
  - Build Resume workflow rail
  - Build Resume step actions and key controls
  - Work History selector and related selection controls
- Build Resume depth: apply consistency across **all 3 workflow steps**:
  - Select Content
  - Organize Sections
  - Review & Export
- Non-core pages (Jobs, Applications, Skills, etc.): adopt token infrastructure and apply light-touch consistency only where obvious conflicts exist.
- Definition of done evidence: include **visual regression + accessibility checks** on mandatory surfaces.

### Claude's Discretion
- Exact token naming conventions and scale granularity, as long as semantic intent and mappings are explicit.
- Exact color values and tonal ramps to satisfy energetic high-contrast direction and AA requirements.
- Exact visual form of nav indicator (underline/bar/marker) as long as it is subtle and consistent.
- Specific threshold for when disabled-state explanatory hints appear.

</decisions>

<specifics>
## Specific Ideas

- Preserve prior compact shell behavior (fixed 48px navbar) while improving semantic consistency.
- Keep theming and interaction-state changes inside current phase boundary; no new navigation IA capabilities and no inline bullet-creation capability in this phase.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/main.tsx`: existing MUI `createTheme` + `ThemeProvider` entrypoint where semantic token foundation can be centralized.
- `client/src/components/navigation/NavigationBar.tsx`: current shell nav and drawer using `action.hover`, `selected`, and active-state logic.
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: canonical 3-step workflow container for Phase 30 scope.
- `client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx`: current step-state presentation and interaction model.
- `client/src/features/resumes/components/WorkHistorySelector.tsx`: dense selection UI already using hover/selected/disabled-adjacent patterns.

### Established Patterns
- MUI v7 styling via `sx` across app surfaces (semantic token adoption should integrate with this pattern).
- Authenticated shell layout depends on fixed top navigation spacing in `client/src/App.tsx`.
- Build Resume currently uses a unified workflow architecture (not separate route-per-step).
- Existing status feedback system includes global snackbar provider and inline `Alert` usage.

### Integration Points
- Token and state semantics should flow from `main.tsx` theme config into nav and Build Resume components without route structure changes.
- Interaction-state consistency must align across:
  - Nav buttons + drawer items
  - Workflow step controls
  - Selection controls in Work History selector
- Phase 30 decisions should become the styling contract consumed by Phase 31 (navigation IA rework) and Phase 32 (inline bullet creation UX).

</code_context>

<deferred>
## Deferred Ideas

- Full app-wide visual harmonization beyond shell + Build Resume core surfaces (future phase if needed).
- Advanced accessibility automation beyond targeted contrast/focus checks on mandatory Phase 30 surfaces.

</deferred>

---

*Phase: 30-theme-foundation-and-ux-contract*
*Context gathered: 2026-03-03*
