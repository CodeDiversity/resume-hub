# Requirements: Resume Hub v3.10 AI Feature Flag

**Defined:** 2026-03-14
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

Requirements for enabling/disabling AI features via feature flag.

### Feature Flag Infrastructure

- [ ] **FLAG-01**: Server environment variable `AI_ENABLED` controls backend AI API availability
- [ ] **FLAG-02**: Client environment variable `VITE_AI_ENABLED` controls frontend UI rendering
- [ ] **FLAG-03**: Environment variables are documented in `.env.example` files

### Backend Protection

- [ ] **FLAG-04**: Backend API guard blocks AI endpoints when `AI_ENABLED=false` and returns appropriate error (503 Service Unavailable)
- [ ] **FLAG-05**: API guard is applied to all AI-related endpoints (bullet rewrite, job analysis)

### Frontend Infrastructure

- [ ] **FLAG-06**: Centralized `useFeatureFlag` hook provides consistent access to AI flag
- [ ] **FLAG-07**: Reusable `<AiFlagWrapper>` component enables DRY conditional rendering

### UI Conditional Rendering

- [x] **FLAG-08**: AI rewrite button in WorkHistorySelector is hidden when AI disabled
- [ ] **FLAG-09**: AiRewriteDialog is hidden when AI disabled
- [ ] **FLAG-10**: All AI-related badges, tooltips, and secondary UI elements are hidden when AI disabled

### Graceful Degradation

- [x] **FLAG-11**: App is fully functional when AI is disabled (all core features work)
- [x] **FLAG-12**: Non-AI resume building and editing flows work unchanged

## Out of Scope

| Feature | Reason |
|---------|--------|
| Per-user AI preference toggle | System-wide flag only for v3.10 |
| Gradual rollout / A/B testing | Not needed for simple on/off |
| Runtime flag toggling without rebuild | Rebuild acceptable for env var approach |
| Individual feature-level flags | Single aggregate flag for all AI |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FLAG-01 | Phase 82 | Pending |
| FLAG-02 | Phase 82 | Pending |
| FLAG-03 | Phase 82 | Pending |
| FLAG-04 | Phase 82 | Pending |
| FLAG-05 | Phase 82 | Pending |
| FLAG-06 | Phase 83 | Pending |
| FLAG-07 | Phase 83 | Pending |
| FLAG-08 | Phase 84 | Complete |
| FLAG-09 | Phase 84 | Pending |
| FLAG-10 | Phase 84 | Pending |
| FLAG-11 | Phase 85 | Complete |
| FLAG-12 | Phase 85 | Complete |

**Coverage:**
- v1 requirements: 12 total
- Mapped to phases: 4
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-14*
*Last updated: 2026-03-14 after initial definition*
