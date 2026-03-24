# Milestones

## v4.5 AI Auto-Pilot Cover Letters (Shipped: 2026-03-24)

**Phases completed:** 5 phases (131-135), 8 plans

**Key accomplishments:**

- Auto-Pilot Core Infrastructure — single-click trigger, all-blocks generation, edit-lock flag
- Resume Bullets Wiring — resume bullets passed to AI, keyword-based bullet selection
- Per-Block Review UI — confidence indicators, Accept/Reject/Regenerate per block
- Accept All + Fabrication Prevention — diff visibility, fabrication warnings, confidence gating
- Error Handling Hardening — Ollama errors throw instead of silent fallback, Accept All blocked on error

**Known gaps (tech debt):**

- APLT-08: `canAutoPilot` doesn't check `hasUserEdited` flag (edit-lock not gating button)
- APLT-05: Per-block `handleRejectBlock` is empty stub
- LLM-assisted bullet selection is TODO-stubbed, not wired

---

## 4.3 Template Variety (Shipped: 2026-03-21)

**Phases completed:** 0 phases, 0 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v4.2 Template Experience (Shipped: 2026-03-20)

**Phases completed:** 5 phases (110-114), 8 plans

**Key accomplishments:**

- Modern template visual refinement: clean typography header, accent underlines, removed "Resume Snapshot" label
- Visual template picker with actual HTML template previews (lazy loaded via Intersection Observer)
- Template customization: 7 fonts, section Up/Down reordering, auto-save persistence
- BuildResumeWorkflow refactor: 17 functions extracted to workflowUtils.ts, dialog hooks created
- ESLint sensible rules: warn-level config with exit code 0

**Known gaps (tech debt):**

- react-hooks/static-components warnings in TemplatePreview.tsx (cosmetic)

---

## v4.0 One-Paste Job Import (Shipped: 2026-03-18)

**Phases completed:** 17 phases, 23 plans, 7 tasks

**Key accomplishments:**

- (none recorded)

---

## 3.14 E2E Testing (Shipped: 2026-03-17)

**Phases completed:** 13 phases, 15 plans, 3 tasks

**Key accomplishments:**

- (none recorded)

---

## v3.13 Header Auto-Population (Shipped: 2026-03-16)

**Phases completed:** 1 phases, 1 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v3.11 Resume Contact Header (Shipped: 2026-03-16)

**Phases completed:** 4 phases, 8 plans, 2 tasks

**Key accomplishments:**

- (none recorded)

---

## v3.10 AI Feature Flag (Shipped: 2026-03-15)

**Phases completed:** 4 phases (82-85), 4 plans, ~20 tasks

**Key accomplishments:**

- Backend feature flag infrastructure: AI_ENABLED env var, AiEnabledGuard on all AI endpoints
- Frontend feature flag infrastructure: useFeatureFlag hook and AiFlagWrapper component
- UI conditional rendering: Route guards and component-level hiding of AI elements
- Graceful degradation: 20 integration tests verifying core features work without AI

**Known gaps (tech debt):**

- AiFlagWrapper component created but not used in production (Phase 84 used hook directly instead)
- Phase 85 VALIDATION.md shows nyquist_compliant: false (optional validation not completed)

---

## 3.9 Global AI Bullet Rewrites (Shipped: 2026-03-14)

**Phases completed:** 3 phases (79-81), 8 plans

**Key accomplishments:**

- Two-step accept flow with confirmation dialog (Phase 80)
- Draft/saved visual markers in builder (Phase 80)
- Error UX for save failures (Phase 80)
- Stale override detection on resume reload (Phase 81)
- Cross-surface consistency: PDF and public resume use canonical bullets only (Phase 81)

**Known gaps (tech debt):**

- AI-07: Accept AI rewrite → canonical text (Phase 79 verification missing)
- AI-11: Ownership enforcement (Phase 79 verification missing)

---

## v3.8 AI & Resume Enhancement (Shipped: 2026-03-13)

**Phases completed:** 1 phase, 3 plans

**Key accomplishments:**

- AI bullet rewrite service with local Ollama integration
- Trust-preserving prompt guard rails (anti-fabrication)
- Authenticated POST /resumes/ai/bullet-rewrite endpoint
- Client-side reversible draft state (bulletOverrides)
- Compare view UI with accept/edit/revert in WorkHistorySelector

---

## v3.7 Profile UX Refresh (Shipped: 2026-03-13)

**Phases completed:** 3 phases, 4 plans, 6 tasks

**Key accomplishments:**

- (none recorded)

---

## v3.5 Dashboard Improvements & Resume Management (Shipped: 2026-03-10)

**Phases completed:** 2 phases, 3 plans

**Key accomplishments:**

- Dashboard metrics with stage counts, quick stats, recent activity feed, upcoming interviews
- Resume management UI: Edit/Delete with confirmation dialog and linked applications warning
- Cross-slice RTK invalidation for resume-application consistency

---

## 3.4 Interview Tracking (Shipped: 2026-03-10)

**Phases completed:** 4 phases, 8 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v3.3 Applications Refresh (Shipped: 2026-03-09)

**Phases completed:** 4 phases, 5 plans, 5 tasks

**Key accomplishments:**

- (none recorded)

---

## v3.2 Documentation (Shipped: 2026-03-08)

**Phases completed:** 3 phases, 7 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v3.1 Analysis Convergence & Upgrade (Shipped: 2026-03-08)

**Phases completed:** 5 phases, 15 plans, 7 tasks

**Key accomplishments:**

- (none recorded)

---

## v2.4 User Profile & Settings (Shipped: 2026-03-05)

**Phases completed:** 3 phases, 11 plans

**Key accomplishments:**

- **User Profile Foundation**: Implemented a dedicated profile page for managing personal and contact information.
- **Account Security**: Developed secure email and password change workflows with bcrypt verification.
- **Data Portability**: Implemented "Clean Portable" JSON export for user data.
- **Right to be Forgotten**: Created a high-friction account deletion flow with cascading data purge.

---

## v2.3 Job Analysis & Keyword Matching (Shipped: 2026-03-04)

**Phases completed:** 6 phases, 9 plans

**Key accomplishments:**

- **Keyword Extraction & Highlighting**: Implemented a robust, non-LLM keyword extraction engine and a UI to highlight matched keywords directly within the job description.
- **Weighted Match Analysis**: Created a weighted scoring system that provides users with a match score and a side-by-side comparison of matched vs. missing keywords.
- **Intelligent Content Gaps**: Developed a content gap analysis feature that suggests existing bullets and skills from the user's library to fill gaps in their resume.
- **Seamless Resume Tailoring**: Integrated a "Tailoring Panel" into the resume builder, allowing users to add suggested content with a single click.
- **In-Flow Content Creation**: Hardened the tailoring workflow by enabling users to create new bullets and skills directly from the tailoring panel.
- **Existing Skill Suggestions**: Implemented logic to suggest existing skills from the user's profile that are relevant to the job description but not yet included in the resume.

---

## v2.1 Work History Integration (Shipped: 2026-03-03)

**Phases completed:** 7 phases, 7 plans, 3 tasks

**Key accomplishments:**

- (none recorded)

---

## v2.0 Resume Builder Enhancement (Shipped: 2026-03-02)

**Phases completed:** 10 phases, 11 plans, 2 tasks

**Key accomplishments:**

- (none recorded)

---

## v1.0 MVP (Shipped: 2026-02-25)

**Phases completed:** 6 phases, 17 plans, 7 tasks

**Key accomplishments:**

- (none recorded)

---

## v1.1 V1 Completion (Shipped: 2026-02-26)

**Phases completed:** 8 phases, 11 plans, 11 tasks

**Key accomplishments:**

- (none recorded)

---

## v1.2 Navigation (Shipped: 2026-02-27)

**Phases completed:** 9 phases, 12 plans, 15 tasks

**Key accomplishments:**

- (none recorded)

---
