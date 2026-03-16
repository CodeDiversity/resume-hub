# Project Research Summary

**Project:** Resume Hub
**Domain:** End-to-End Testing with Playwright
**Researched:** 2026-03-16
**Confidence:** HIGH

## Executive Summary

Resume Hub requires E2E testing to verify critical user flows work end-to-end through the browser. The project already has Playwright installed (`@playwright/test@1.57.0`) but currently only uses it for visual regression testing. This research concludes that adding full E2E testing is straightforward - it requires a separate configuration file, webServer setup to run both NestJS backend and Vite frontend, test fixtures for authentication, and CI pipeline integration. The recommended approach uses Playwright's native webServer feature to automatically start/stop services, Prisma with a separate test database for isolation, and Playwright's storageState for auth state reuse. Key risks include brittle selectors breaking after UI refactors, test coupling causing parallel execution failures, and auth state expiration - all preventable with proper setup patterns documented in this research.

## Key Findings

### Recommended Stack

The project already has Playwright installed, requiring minimal new dependencies. The key stack decisions are:

**Core technologies:**
- `@playwright/test` (upgrade to ^1.58.2) — existing test runner, supports E2E natively
- Chromium browser — already cached in project
- Vite dev server (existing) — serves React frontend for tests
- NestJS server (existing) — provides backend API
- Prisma with test database — database isolation for test reliability

**No new packages required** - existing installation is sufficient, just need configuration files.

### Expected Features

**Must have (table stakes):**
- User Registration flow — new users must join
- User Login flow — existing users must access app
- User Logout flow — session termination
- Create Resume flow — core value proposition
- Resume PDF Export — tangible output delivery

**Should have (differentiators):**
- Header pre-population from profile — v3.13 feature integration
- Edit existing resume — resume management
- Delete resume with confirmation — data cleanup

**Defer (v2+):**
- Application tracking flow — complex multi-step, lower priority
- Multi-browser matrix — Chrome-only for v3.14

### Architecture Approach

The E2E testing architecture centers on Playwright's webServer configuration to orchestrate both client and server:

**Major components:**
1. **Playwright Config** (`playwright.e2e.config.ts`) — separate from visual tests, configures webServer, baseURL, timeouts
2. **Test Fixtures** (`tests/e2e/fixtures/`) — auth helpers using storageState, database setup helpers
3. **Test Files** (`tests/e2e/*.spec.ts`) — BDD-style tests for each user flow
4. **Global Setup/Teardown** — database reset before tests, auth state creation

**Key patterns:**
- webServer array starts both backend (port 3000) and frontend (port 5173)
- Test database via TEST_DATABASE_URL environment variable
- Auth state saved to `.auth/user.json` for reuse across tests
- baseURL configured for relative paths, no hardcoded URLs

### Critical Pitfalls

1. **Brittle Selectors** — Using CSS/XPath copied from dev tools breaks on UI refactors. Use `getByRole`, `getByLabel`, `getByText` instead.

2. **Test Coupling** — Tests sharing state fail in parallel execution. Each test creates its own data; use database reset between tests.

3. **Authentication State Expiration** — Stored auth becomes stale. Use globalSetup for fresh sessions; add to `.gitignore`.

4. **No Waiting for Async State** — React renders are async. Use web-first assertions (`expect(locator).toBeVisible()`) not manual waits.

5. **Hardcoded URLs** — Tests contain `localhost:3000` instead of relative paths. Configure baseURL in config.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Test Infrastructure Setup
**Rationale:** Foundation must be solid before writing tests — prevents pitfalls from the start.
**Delivers:**
- `playwright.e2e.config.ts` with webServer for both services
- TEST_DATABASE_URL in `.env.example`
- `tests/e2e/` directory structure
- `.auth/` folder in `.gitignore`
- npm scripts for running E2E tests
**Addresses:** Auth-Flow-01 through Auth-Flow-03, Resume-Create-01
**Avoids:** Pitfalls 5, 6, 7, 8 (hardcoded URLs, runner misconfig, port conflicts, auth in git)

### Phase 2: Auth and Core Flow Tests
**Rationale:** Auth is prerequisite for all other tests; must work first.
**Delivers:**
- Global setup for test database reset
- Auth fixtures with reusable login helper
- Login, logout, registration E2E tests
- Dashboard load verification
**Addresses:** Auth-Flow-01 through Auth-Flow-05 (P1 + P2 validation)
**Avoids:** Pitfalls 2, 3 (test coupling, auth expiration)

### Phase 3: Resume CRUD Tests
**Rationale:** Core value prop — resume creation/edit/delete
**Delivers:**
- Create resume E2E tests (multi-step wizard)
- Edit existing resume tests
- Delete resume with confirmation tests
- Header pre-population tests
**Addresses:** Resume-Create-01/02, Resume-Edit-01, Resume-Delete-01
**Avoids:** Pitfalls 1, 4 (brittle selectors, async waiting)

### Phase 4: Export and Integration Tests
**Rationale:** PDF export is critical output; tests need established data patterns
**Delivers:**
- PDF export E2E tests
- Download verification
- Integration smoke tests
**Addresses:** Resume-Export-01
**Avoids:** None specific - culmination of previous phases

### Phase 5: CI Pipeline Integration
**Rationale:** Automated testing required for regression prevention
**Delivers:**
- `.github/workflows/e2e.yml`
- Test database service in GitHub Actions
- Parallel execution configuration
**Addresses:** All tests run on PR
**Standard patterns:** Well-documented Playwright CI patterns

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3 (Resume CRUD):** Multi-step wizard testing may need research on React state management patterns
- **Phase 4 (Export):** PDF download verification may need research on file handling in Playwright

Phases with standard patterns (skip research-phase):
- **Phase 1:** Standard Playwright configuration - well documented
- **Phase 2:** Standard auth patterns - Playwright docs cover extensively
- **Phase 5:** Standard CI patterns - Playwright CI docs are comprehensive

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Playwright already installed; official docs confirm approach |
| Features | HIGH | All test scenarios mapped to user flows; clear priority matrix |
| Architecture | HIGH | webServer, test database, auth patterns all standard Playwright |
| Pitfalls | HIGH | Well-documented in Playwright best practices; verified with sources |

**Overall confidence:** HIGH

### Gaps to Address

- **Test environment parity:** Need to verify local dev server ports match webServer config
- **Database seeding:** Research mentions seeding but detailed seed script not specified - implement during Phase 2
- **PDF verification:** Need to determine how to validate PDF content beyond download trigger

## Sources

### Primary (HIGH confidence)
- Playwright Test Configuration (https://playwright.dev/docs/test-configuration) — webServer, baseURL options
- Playwright Authentication (https://playwright.dev/docs/auth) — storageState, cookie persistence
- Playwright CI (https://playwright.dev/docs/ci) — GitHub Actions configuration

### Secondary (HIGH confidence)
- Existing `client/playwright.visual.config.ts` — Current Playwright setup verified in codebase
- Existing `.github/workflows/pr-pipeline.yml` — Current CI pipeline for integration
- Existing `@playwright/test@1.57.0` — Confirmed installed in project

---

*Research completed: 2026-03-16*
*Ready for roadmap: yes*
