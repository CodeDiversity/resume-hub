# Requirements: Resume Hub v3.13

**Defined:** 2026-03-16
**Core Value:** Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Profile Header Auto-Population

- [x] **HEADAP-01**: New resume creation fetches user profile data via getProfile() API
- [x] **HEADAP-02**: Resume header fields pre-populate from profile data (fullName → headerDisplayName, email → headerEmail, phone → headerPhone, linkedInUrl → headerLinkedIn, portfolioUrl → headerWebsite, city+state → headerLocation)
- [x] **HEADAP-03**: Auto-population only occurs for NEW resumes (resume === null), not for editing existing resumes
- [x] **HEADAP-04**: Empty/missing profile fields default to empty string in header
- [x] **HEADAP-05**: Users can edit pre-populated fields in ContactHeaderStep
- [x] **HEADAP-06**: Loading state shown while profile data fetches (prevents race condition)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### UI Enhancements

- **HEADAP-07**: "Populated from profile" indicator shown on ContactHeaderStep
- [ ] **HEADAP-08**: "Sync from Profile" button for existing resumes
- **HEADAP-09**: Profile change detection for users who update profile after creating resume

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Auto-update existing resumes when profile changes | Breaks per-resume customization that users intentionally set |
| Profile-resume sync relationship | One-time pre-population, not ongoing synchronization |
| Bulk sync across multiple resumes | Rare use case, defer to v2+ |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| HEADAP-01 | Phase 98 | Complete |
| HEADAP-02 | Phase 98 | Complete |
| HEADAP-03 | Phase 98 | Complete |
| HEADAP-04 | Phase 98 | Complete |
| HEADAP-05 | Phase 98 | Complete |
| HEADAP-06 | Phase 98 | Complete |

**Coverage:**
- v1 requirements: 6 total
- Mapped to phases: 6
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-16*
*Last updated: 2026-03-16 after v3.13 requirements created*
