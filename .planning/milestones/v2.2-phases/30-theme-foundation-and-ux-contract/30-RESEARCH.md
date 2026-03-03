# Phase 30: Theme Foundation and UX Contract - Research

**Researched:** 2026-03-03  
**Domain:** React 19 + MUI v7 theming, interaction-state contract, WCAG AA UI accessibility  
**Confidence:** HIGH (implementation patterns), MEDIUM (automation coverage details)

## User Constraints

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

## Deferred Ideas

- Full app-wide visual harmonization beyond shell + Build Resume core surfaces (future phase if needed).
- Advanced accessibility automation beyond targeted contrast/focus checks on mandatory Phase 30 surfaces.

## Standard Stack

### Core
- Use existing `@mui/material@7.3.8` + `ThemeProvider` + `createTheme` as the single theme authority. (Confidence: HIGH)
- Enable `cssVariables: true` so semantic tokens are available as CSS vars and consistent across app shell + Build Resume. (Confidence: HIGH)
- Keep `CssBaseline` enabled; use `enableColorScheme` when introducing multi-scheme support. (Confidence: HIGH)

### Token & Theme Model
- Use semantic token layers in `createTheme`:
  - Foundation primitives (raw colors)
  - Semantic aliases (`surface`, `text`, `action`, `status`)
  - Component mappings via `theme.components` (`defaultProps`, `styleOverrides`, `variants`).
- Use TypeScript module augmentation for custom semantic token keys in `Theme` and `ThemeOptions`. (Confidence: HIGH)

### Interaction States
- Standardize state styling through component-level theme overrides (global, not ad-hoc per screen).
- Use MUI state classes (`.Mui-selected`, `.Mui-disabled`, `.Mui-focusVisible`) scoped to component roots for consistent behavior. (Confidence: HIGH)

### Accessibility Verification
- Keep WCAG AA checks as baseline:
  - Text contrast targets from WCAG 2.2 SC 1.4.3.
  - Non-text control/state contrast targets from SC 1.4.11.
  - Keyboard focus visible and not obscured from SC 2.4.7 and SC 2.4.11.
- Use `vitest` + Testing Library + `vitest-axe` (or `jest-axe`-compatible API) for rule-based checks, with explicit manual contrast validation for color contrast. (Confidence: HIGH)

### SOTA Notes (vs stale assumptions)
- Current MUI guidance is to use `ThemeProvider` with CSS variables; legacy `CssVarsProvider` guidance is obsolete for new work. (Confidence: HIGH)
- Current MUI guidance recommends `colorSchemes` over legacy `palette`-only mode switching for light/dark infrastructure. (Confidence: HIGH)
- Design Tokens now have a stable DTCG community spec (`2025.10`) for cross-tool interoperability; use this if token export/sync work is introduced later. (Confidence: MEDIUM for immediate phase impact, HIGH for ecosystem state)

## Architecture Patterns

1. Single Source Theme Contract
- Keep all semantic token definitions in `client/src/main.tsx` (or extracted `theme.ts`) as one contract.
- Disallow raw hex usage in scoped Phase 30 surfaces except inside token-definition files.

2. Semantic Families + Component Mappings
- Define semantic families first:
  - `surface`: app background, elevated panels, selected-tint surfaces
  - `text`: primary/secondary/muted/on-primary/on-status
  - `action`: hover/focus/selected/disabled
  - `status`: success/warning/error/info bg+fg pairs
- Then map these to component slots via `components.styleOverrides`.

3. State Precedence Contract
- Encode precedence in one place and apply consistently:
  - `disabled > selected/active > hover`
- Use explicit selectors in overrides so overlap is deterministic.

4. Mandatory Surface-First Rollout
- Apply full contract to required Phase 30 surfaces first (nav + drawer + Build Resume 3 steps + Work History selector).
- Apply only conflict fixes outside scope.

5. Verification Pattern
- For each mandatory surface, require:
  - visual snapshot baseline
  - keyboard tab pass (focus visible, not hidden)
  - automated a11y scan + manual contrast spot checks

## Don't Hand-Roll

- Do not build a custom theme context/state system; use MUI `ThemeProvider` and theme composition APIs.
- Do not hand-roll component-state selector conventions; use MUI documented state classes scoped to component roots.
- Do not hand-roll focus heuristics; use `:focus-visible` + MUI `.Mui-focusVisible` integration.
- Do not rely on custom contrast math only; use WCAG ratio checks plus APCA verification where tuning thresholds.
- Do not treat opacity-only disabled styling as behavior; use native `disabled` for native controls and `aria-disabled` semantics only when needed for non-native/custom controls.
- Do not assume JSDOM-based automated tooling catches color contrast issues; color contrast must be manually/visually validated in this phase.

## Common Pitfalls

- Pitfall: Raw color literals spread through `sx` in nav/workflow components.
  - Prevention: enforce semantic token references only in scoped Phase 30 surfaces.
  - Confidence: HIGH.

- Pitfall: `disableRipple` removing visible keyboard focus styling on button-like controls.
  - Prevention: add explicit `.Mui-focusVisible` styles in component overrides wherever ripple is disabled.
  - Confidence: HIGH.

- Pitfall: Styling state classes globally (for example `.Mui-error`) and causing cross-component regressions.
  - Prevention: always scope state classes to component root selectors (`.MuiOutlinedInput-root.Mui-error`, etc.).
  - Confidence: HIGH.

- Pitfall: False confidence from axe/jest-axe/vitest-axe on contrast.
  - Prevention: keep manual contrast checks for key text/surfaces/states in required workflows.
  - Confidence: HIGH.

- Pitfall: Disabled controls become unreadable because opacity lowers contrast too far.
  - Prevention: test disabled contrast in context and keep explanatory hint policy for ambiguous disabled actions.
  - Confidence: MEDIUM.

- Pitfall: Focus indicators obscured by sticky/fixed shell layers.
  - Prevention: keyboard navigation regression pass for top bar, drawer, workflow rail, and step controls.
  - Confidence: HIGH.

## Code Examples

### 1) Theme contract with semantic tokens, CSS variables, and component state mapping

```ts
// client/src/theme.ts
import { createTheme } from '@mui/material/styles'

declare module '@mui/material/styles' {
  interface Theme {
    semantic: {
      surface: {
        app: string
        panel: string
        selected: string
      }
      text: {
        primaryHigh: string
        secondary: string
        onStatus: string
      }
      status: {
        successBg: string
        warningBg: string
        errorBg: string
        infoBg: string
      }
    }
  }
  interface ThemeOptions {
    semantic?: Theme['semantic']
  }
}

export const theme = createTheme({
  cssVariables: true,
  palette: {
    contrastThreshold: 4.5,
    primary: { main: '#0057d9' },
  },
  semantic: {
    surface: {
      app: '#f4f7fb',
      panel: '#ffffff',
      selected: '#e8f0ff',
    },
    text: {
      primaryHigh: '#101828',
      secondary: '#475467',
      onStatus: '#ffffff',
    },
    status: {
      successBg: '#067647',
      warningBg: '#b54708',
      errorBg: '#b42318',
      infoBg: '#175cd3',
    },
  },
  components: {
    MuiListItemButton: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            backgroundColor: 'var(--mui-palette-primary-50)',
            borderLeft: '2px solid var(--mui-palette-primary-main)',
            fontWeight: 600,
          },
          '&.Mui-focusVisible': {
            outline: '2px solid var(--mui-palette-primary-main)',
            outlineOffset: 2,
          },
          '&.Mui-disabled': {
            opacity: 0.5,
            cursor: 'not-allowed',
          },
        },
      },
    },
  },
})
```

### 2) App root usage

```tsx
// client/src/main.tsx
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { theme } from './theme'

<ThemeProvider theme={theme}>
  <CssBaseline enableColorScheme />
  <App />
</ThemeProvider>
```

### 3) Contrast + focus verification test pattern

```ts
// client/src/features/resumes/components/__tests__/build-resume-a11y.test.tsx
import { render } from '@testing-library/react'
import { axe } from 'vitest-axe'

it('has no basic a11y violations for workflow shell', async () => {
  const { container } = render(<BuildResumeWorkflow />)
  expect(await axe(container)).toHaveNoViolations()
  // Note: color-contrast is not reliably covered in JSDOM; verify contrast in browser-based checks.
})
```

## Sources

- MUI Theming (v7.3.8): https://mui.com/material-ui/customization/theming/
- MUI CSS theme variables usage (`cssVariables: true`, `CssVarsProvider` replacement): https://mui.com/material-ui/customization/css-theme-variables/usage/
- MUI Dark mode (`colorSchemes` recommendation over `palette`): https://mui.com/material-ui/customization/dark-mode/
- MUI How to customize (state classes, specificity, do-not-style-state-class-globally): https://mui.com/material-ui/customization/how-to-customize/
- MUI Theme components (`components`, `styleOverrides`, `variants`): https://mui.com/material-ui/customization/theme-components/
- MUI Palette (`contrastThreshold`, APCA warning): https://mui.com/material-ui/customization/palette/
- MUI ButtonBase API (`disableRipple` and `:focus-visible` warning): https://mui.com/material-ui/api/button-base/
- WCAG 2.2 Recommendation (normative criteria text): https://www.w3.org/TR/WCAG22/
- WCAG 2.2 Understanding Non-text Contrast: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast
- MDN `:focus-visible`: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible
- MDN `disabled` attribute semantics: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/disabled
- axe-core (JSDOM color-contrast limitation): https://github.com/dequelabs/axe-core
- jest-axe (JSDOM contrast checks disabled): https://github.com/NickColley/jest-axe
- vitest-axe (fork/API compatibility with jest-axe): https://github.com/chaance/vitest-axe
- DTCG Design Tokens Format Module 2025.10: https://www.designtokens.org/TR/2025.10/format/
