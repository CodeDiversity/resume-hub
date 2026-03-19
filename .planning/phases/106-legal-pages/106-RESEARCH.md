# Phase 106: Legal Pages - Research

**Researched:** 2026-03-18
**Domain:** React/TypeScript public routing, shared layout composition, MUI content presentation
**Confidence:** HIGH

## Summary

Phase 106 is a frontend-only slice centered on two new public pages, shared legal content structure, and a footer that appears in both the public and authenticated shells. The codebase already has the right primitives: public routes live in `client/src/routes.tsx`, the unauthenticated shell is `client/src/layouts/PublicLayout.tsx`, the authenticated shell is `client/src/layouts/MainLayout.tsx`, and visual styling should follow the semantic theme plus the existing raised-surface navigation treatment.

The cleanest implementation is to introduce a small legal feature area under `client/src/features/legal/` with:

- static content modules for Privacy Policy and Terms of Service
- a shared `LegalPageLayout` that renders title, intro, navigation affordance, and MUI accordions
- two thin route pages for `/privacy` and `/terms`
- a reusable `LegalFooter` rendered by both `PublicLayout` and `MainLayout`

This keeps legal copy isolated from route wiring, avoids duplicating layout markup, and gives the phase a clear testing seam.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Footer with legal links appears on both `PublicLayout` and `MainLayout`
- Footer links are simple text links: `Privacy Policy | Terms of Service`
- Footer styling should match the navigation bar's raised-surface feel and semantic colors
- Privacy and Terms pages use a shared page layout
- Page content is hardcoded in separate files, not fetched from a backend
- Content is real application-specific legal copy, not placeholder lorem ipsum
- Legal content should be organized with accordion sections
- Pages should feel visually aligned with the landing page: clean, simple, full-page presentation

### Claude's Discretion
- Folder/module naming for the legal feature
- Exact accordion section breakdown
- Whether top-right navigation points to home, login/register, or dashboard based on auth state
- Exact test split between route, component, and layout coverage

### Deferred Ideas
- CMS-backed legal editing
- Additional informational pages like Contact or About
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| LEG-01 | Privacy Policy page at `/privacy` | Add a public route under `PublicLayout` and render a `PrivacyPolicyPage` backed by static content |
| LEG-02 | Terms of Service page at `/terms` | Add a public route under `PublicLayout` and render a `TermsOfServicePage` backed by static content |
| LEG-03 | Footer links to both pages | Render a shared `LegalFooter` in both layout shells using `Link`/`RouterLink` |
| LEG-04 | Public access (no auth) | Keep the legal routes exclusively under `PublicLayout`; do not wrap them in `ProtectedRoute` |
</phase_requirements>

## Existing Code Signals

### Routing
- `client/src/routes.tsx` centralizes all app routes.
- Public routes already exist for `/`, `/landing`, `/login`, `/register`, and `/public/resumes/:slug`.
- Auth-gated routes are isolated under `MainLayout`, which is wrapped in `ProtectedRoute`.

### Layouts
- `client/src/layouts/PublicLayout.tsx` is currently a bare `Outlet`, which makes it the safest place to add public footer chrome without auth side effects.
- `client/src/layouts/MainLayout.tsx` wraps content in `ProtectedRoute` and a top padding container. A footer can be appended after the outlet inside the protected shell.

### Styling
- `client/src/theme/semanticTheme.ts` defines the app’s semantic palette and interaction tokens.
- `client/src/components/navigation/NavigationBar.tsx` shows the existing raised-surface treatment the context wants the footer to echo.
- `client/src/features/ui/components/LandingPage.tsx` demonstrates the preferred full-page, clean presentation for public-facing content.

### Tests
- Client tests use Vitest with file-level targeting through `npm run test:run -- <file>`.
- Existing route/page tests use `MemoryRouter`, `Routes`, and `Route` directly.
- Navigation tests already validate semantic layout behavior, which makes them a good pattern for footer regression coverage.

## Recommended Project Structure

```text
client/src/features/legal/
├── components/
│   ├── LegalFooter.tsx
│   └── LegalPageLayout.tsx
├── content/
│   ├── privacyPolicyContent.ts
│   └── termsOfServiceContent.ts
└── pages/
    ├── PrivacyPolicyPage.tsx
    └── TermsOfServicePage.tsx
```

Optional test targets:

```text
client/src/features/legal/__tests__/
├── LegalFooter.test.tsx
└── LegalPageLayout.test.tsx

client/src/pages/__tests__/
└── LegalRoutes.test.tsx
```

## Implementation Patterns

### Pattern 1: Keep Legal Routes Public by Construction
Add `/privacy` and `/terms` to the public route tree only. This satisfies LEG-04 structurally because `PublicLayout` has no auth guard.

### Pattern 2: Separate Content from Presentation
Represent each page as structured section data, for example:

```ts
type LegalSection = {
  id: string;
  heading: string;
  summary: string;
  body: string[];
};
```

This keeps the copy maintainable and lets `LegalPageLayout` render accordions generically.

### Pattern 3: Shared Footer Across Layout Shells
Create a `LegalFooter` component that renders the two links and any brief compliance copy once, then mount it in both layouts. This avoids duplicated link markup and keeps styling consistent.

### Pattern 4: Navigation Affordance in the Legal Page Layout
Use a top-right text link or button inside `LegalPageLayout` for a simple return path. The destination can be derived from auth state, but if that adds unnecessary coupling, defaulting to `/` preserves the phase boundary and public access requirement.

## Content Guidance

The legal text should reflect the app's actual behavior:

- account registration and authentication
- resume/profile/work history storage
- job description import and parsing
- resume export/public resume viewing where applicable
- analytics or app usage data only if actually collected

Avoid claims about payments, enterprise SSO, or data sharing flows that do not exist in the product.

## Common Pitfalls

### Pitfall 1: Accidentally Protecting Legal Routes
If `/privacy` or `/terms` are placed under `MainLayout`, anonymous users will be redirected. Keep them in the public route tree.

### Pitfall 2: Footer Hidden by Short Pages
If layouts do not use a column flex shell with `minHeight: 100vh`, the footer may float awkwardly or not remain visually separated from content. Plan for a shell container rather than dropping the footer below the outlet blindly.

### Pitfall 3: Hardcoding Link Markup Twice
Duplicating footer links in both layouts will drift over time. Centralize them in one component.

### Pitfall 4: Legal Copy That Contradicts the Product
Static copy is easy to add but easy to get wrong. Align every section with current real product flows called out in routes and existing features.

## Testing Strategy

Automated coverage should focus on:

- route reachability for `/privacy` and `/terms`
- public rendering without auth state
- footer presence in public and authenticated shells
- footer link href targets
- accordion rendering for the legal page layout

Existing client infrastructure is enough; no Wave 0 setup is required.

## Validation Architecture

Nyquist compliance can be satisfied entirely with client-side automated tests.

- **Framework:** Vitest
- **Quick loop:** targeted `npm run test:run -- <file>`
- **Full loop:** root `npm run test:ci`
- **Primary artifacts:** legal feature tests plus route/layout regression coverage
- **Sampling plan:** run targeted legal tests after each task, then run root lint and CI tests after the phase wave completes

Mapping by requirement:

| Requirement | Coverage |
|-------------|----------|
| LEG-01 | Legal route/page test for `/privacy`, layout/component test for privacy content |
| LEG-02 | Legal route/page test for `/terms`, layout/component test for terms content |
| LEG-03 | `LegalFooter` test plus layout integration assertions |
| LEG-04 | Route test rendering legal pages without authenticated store state |

## Recommendation

Plan this phase as two executable chunks:

1. Build the legal feature surface: content models, shared page layout, privacy/terms pages, public routes, and page tests.
2. Integrate the shared footer into both layout shells and add footer-specific regression tests.

That split keeps page creation and shell integration separate while preserving a single-wave execution path if desired.
