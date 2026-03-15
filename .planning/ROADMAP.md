# Roadmap: Resume Hub

## Completed Milestones

- [v3.9: Global AI Bullet Rewrites](milestones/3.9-ROADMAP.md) (2026-03-14)
- [v3.8: AI & Resume Enhancement](milestones/v3.8-ROADMAP.md) (2026-03-13)
- [v3.7: Profile UX Refresh](milestones/v3.7-ROADMAP.md) (2026-03-13)
- [v3.6: Multiple Resume Templates](milestones/v3.6-ROADMAP.md) (2026-03-12)

## Current Milestone: v3.10 AI Feature Flag

**Goal:** Add a system-wide feature flag to enable/disable all AI features. The app should work with or without AI turned on.

**Phases:** 5
**Requirements mapped:** 12 / 12

See [v3.10-ROADMAP.md](milestones/v3.10-ROADMAP.md) for phase details.

## Phases

### Phase 85: Graceful Degradation Verification
**Goal:** App is fully functional when AI is disabled

**Requirements:** FLAG-11, FLAG-12

**Success criteria:**
1. User can create, edit, and save resumes without AI enabled
2. User can manage applications without AI enabled
3. User can use dashboard and all analytics without AI enabled
4. User can access interview tracking without AI enabled
5. User can manage profile and settings without AI enabled
6. All core features work identically with or without AI enabled

**Plans:**
- [x] 85-01-PLAN.md — Graceful degradation verification (integration tests)

## Progress

| Phase | Milestone | Status |
|-------|-----------|--------|
| 1-74 | v1.0 - v3.6 | Complete |
| 75-77 | v3.7 Profile UX Refresh | Complete |
| 78 | v3.8 AI & Resume Enhancement | Complete |
| 79-81 | v3.9 Global AI Bullet Rewrites | Complete |
| 82-84 | v3.10 AI Feature Flag | Complete |
| 85 | v3.10 AI Feature Flag | In progress |

---

## Next Up

**Execute Phase 85: Graceful Degradation Verification**

`/gsd:execute-phase 85`
