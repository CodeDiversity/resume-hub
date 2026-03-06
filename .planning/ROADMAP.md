# Roadmap: Milestone v3.0 Sharing, Intelligence & Technical Excellence

## Phases

- [ ] **Phase 46: Technical Excellence & Refactoring** - Foundation for scale through modularization and standardization.
- [x] **Phase 47: Public Sharing Foundation** - Enable secure, private sharing of resumes via public links. (completed 2026-03-05)
- [x] **Phase 48: Match Intelligence v2.0** - Enhanced NLP-driven matching scores and user transparency. (completed 2026-03-06)

## Phase Details

### Phase 46: Technical Excellence & Refactoring
**Goal**: Modularize the monolithic components and standardize error handling and validation.
**Depends on**: Existing codebase (v2.4)
**Requirements**: REFACT-01, REFACT-02, REFACT-03, REFACT-04, REFACT-05
**Success Criteria**:
  1. User experiences no regressions in `ResumeBuilder` or PDF export functionality after refactoring.
  2. `App.tsx` is simplified with a DRY pattern for protected routes and authenticated layouts.
  3. API error handling is unified, providing consistent and user-friendly feedback.
  4. Developer can use shared Zod schemas to validate data on both client and server.
**Plans**: TBD

### Phase 47: Public Sharing Foundation
**Goal**: Allow users to securely share their resumes with public, but unindexed, unique links.
**Depends on**: Phase 46
**Requirements**: SHARE-01, SHARE-02, SHARE-03, SHARE-04
**Success Criteria**:
  1. User can toggle a resume to "Public" and generate a secure, unique URL.
  2. A guest can view the resume at the public URL without needing an account.
  3. Sensitive PII (email, phone, address) is automatically hidden on the public view.
  4. Resumes marked "Private" return a 404 or "Not Found" for their public links.
  5. Search engines are prevented from indexing public resume pages via `noindex` headers.
**Plans**: TBD

### Phase 48: Match Intelligence v2.0
**Goal**: Upgrade the matching engine with NLP for higher precision and transparency.
**Depends on**: Phase 47
**Requirements**: INTEL-01, INTEL-02, INTEL-03, INTEL-04
**Success Criteria**:
  1. Matching score accounts for skill synonyms (e.g., "JS" and "JavaScript" match).
  2. Multi-word phrases (e.g., "Software Engineering") are extracted and matched accurately.
  3. User receives relevant "implied" skill suggestions based on the job description.
  4. User can view a detailed breakdown of why their resume matched or missed specific keywords.
**Plans**:
  - [x] 48-01 Explainable NLP Foundation (completed 2026-03-05)
  - [x] 48-02 Scoring & Evidence Integration (completed 2026-03-06)
  - [x] 48-03 Jobs API Contract Wiring (completed 2026-03-06)
  - [x] 48-04 Job Analysis Breakdown UI (completed 2026-03-06)

## Progress Table

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 46: Technical Excellence & Refactoring | 0/0 | Not started | - |
| 47: Public Sharing Foundation | 5/5 | Complete | 2026-03-05 |
| 48: Match Intelligence v2.0 | 4/4 | Complete | 2026-03-06 |
