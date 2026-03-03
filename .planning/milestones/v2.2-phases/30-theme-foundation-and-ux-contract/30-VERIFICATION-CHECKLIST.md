# Phase 30 Verification Checklist

## Purpose
Manual sign-off checklist for contrast and keyboard focus behavior that cannot be fully guaranteed by JSDOM-only automation.

## Scope
- Navigation shell (desktop top navigation + mobile drawer)
- Build Resume workflow shell
- Work History selector states within Build Resume
- Footer action controls in Build Resume workflow

## Contrast Checks

1. Navigation: Verify text/background contrast for active and inactive nav controls in desktop layout.
2. Navigation: Verify mobile drawer selected state contrast and indicator visibility.
3. Build Resume: Verify heading/body contrast in workflow shell and stage cards.
4. Build Resume: Verify disabled Back/Next and upcoming-step controls preserve non-text control contrast.
5. Work History selector: Verify checkbox and visibility-toggle affordances remain perceivable in default and hidden states.

## Focus-Visible Checks

1. Navigation: Keyboard Tab to top nav links and Logout; confirm focus-visible ring is clear at 100% and 200% zoom.
2. Navigation: In mobile drawer, keyboard through items and confirm focus-visible ring remains visible over selected backgrounds.
3. Build Resume workflow rail: Tab through step controls and confirm focus-visible ring appears on current and disabled-adjacent controls.
4. Build Resume footer: Tab to Back and Next and confirm focus-visible styles remain visible for enabled and disabled states.
5. Work History selector: Tab through row toggle controls and checkboxes; confirm focus-visible treatment remains visible with hidden/disabled states.

## Sign-Off

- [x] Navigation contrast checks complete
- [x] Build Resume contrast checks complete
- [x] Work History selector contrast checks complete
- [x] Navigation focus-visible checks complete
- [x] Build Resume focus-visible checks complete
- [x] Work History selector focus-visible checks complete
- [x] Manual reviewer recorded date and initials

Reviewer sign-off: approved 2026-03-03 (America/New_York)
