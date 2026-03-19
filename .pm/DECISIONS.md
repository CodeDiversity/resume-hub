# Product Decisions

Decisions are logged as they're made. Each entry captures the context, rationale, and alternatives.

---

## 2026-03-16 — Feature Discussion: One-Paste Job Import
**Context:** Discussed reducing the time and copy/paste effort required to enter a target job before building a tailored resume.

**Decision:** Added to Horizon 1 as Feature 93. Browser extension capture deferred.

**Rationale:**
- The pain point is in the core flow: users already paste job descriptions, then re-enter the same information elsewhere
- A paste-once import improves the existing workflow without adding a second product surface
- The feature should not depend on AI to work; deterministic parsing must handle the baseline flow
- AI can improve extraction quality when available behind the existing feature flag, but cannot be required
- A browser extension is higher maintenance and premature before validating that the simpler import flow is insufficient

**Alternatives Considered:**
- Browser extension now — No, adds auth, distribution, and site-maintenance complexity before launch
- Full job-board/URL import — No, too broad for the problem being solved
- Discard — No, this is meaningful friction in the main product loop

---

## 2026-03-15 — Feature Discussion: Monetization & Payment System
**Context:** Discussed adding free/paid tiers with payment integration to cover hosting costs and generate revenue.

**Decision:** Added to Horizon 4 (Long-Term) — revisit after v1 launch.

**Rationale:**
- Hosting costs are manageable: ~$30-50/mo for full stack (Vercel free, Railway ~$5, Supabase free, Groq API $5-20)
- Can launch for free initially, break even with 3-6 users at $9.99 one-time
- Building a full payment platform before launch is premature — don't know what users will pay for yet
- Better to ship, get users, then add monetization based on actual usage data

**Pricing Options Identified:**
- Simple one-time "Pro" unlock (e.g., $9.99 for advanced templates + AI)
- Stripe with subscription tiers (more complex)
- Gumroad/Lemon Sqoosh for simple digital goods

**Key Insight:** Revenue model should follow product-market fit, not precede it. Ship first, monetize later.

**Alternatives Considered:**
- Add to Horizon 1-2 — No, blocks launch and adds unnecessary complexity
- Build subscription platform now — Too early, need user data first

---

## 2026-03-15 — Feature Discussion: Admin UI
**Context:** Discussed adding admin dashboard for NLP database updates and user management.

**Decision:** Added to Horizon 4 (Long-Term).

**Rationale:** Admin UI is internal maintenance convenience, not user-facing value. NLP taxonomy can be updated via code deploys for now. Users don't see or care about this feature. Better to ship user-facing features first (Form Validation, Templates, Cover Letters, ATS Simulator) before building admin tooling. Can revisit post-MVP.

**Alternatives Considered:**
- Horizon 1-2 — No, blocks real user features
- Discard — Maybe revisit later

---

## 2026-03-15 — Roadmap Created
**Context:** Post-v3.10, planning next features.

**Decision:** Prioritized 3 Horizon 1 features (Form Validation, Templates, Cover Letter), 1 Horizon 2 feature (ATS Simulator), and captured 3 Horizon 4 long-term ideas (Interview Prep, Salary Tool, Market Analytics).

**Rationale:** Based on current capabilities, deferred scope, competitor analysis (Kickresume, Teal, Rezi), and user needs. Form validation is critical quality (Phase 8 incomplete). Templates and cover letters are quick wins. ATS scoring differentiates from competitors.

---

## 2026-03-16 — Feature Discussion: Resume Builder Header Auto-Population
**Context:** Discussed adding default/pre-populated data to resume builder header fields instead of empty forms.

**Decision:** Added to Horizon 1 as Feature 91 (after Form Validation).

**Rationale:**
- Users already type their name and email during registration
- Having to re-type the same info in the resume builder is duplicate work and bad UX
- Low effort, high impact — removes friction we created
- Pairs well with Form Validation work since touching same forms
- Quick win to improve user experience

**Alternatives Considered:**
- Discard — No, this is a real friction point
- Add before Form Validation — No, build validation foundation first

---

## 2026-03-16 — Feature Discussion: E2E Testing with Playwright
**Context:** Discussed adding Playwright for E2E testing to catch edge cases in critical user flows.

**Decision:** Added to Horizon 1 as Feature 92.

**Rationale:**
- Unit tests miss integration issues between frontend and backend
- 3 key flows (Login, Create Resume, Export PDF) cover the core user journey
- Can run locally during development and on CI for PRs
- Low maintenance if scoped to just 3 flows
- Gives confidence when making changes to core flows

**Alternatives Considered:**
- Discard — No, catching bugs before they reach users is valuable
- Full E2E suite — Too much maintenance, stick to minimum viable
- CI only — User wants local + CI for dev workflow

---

## 2026-03-15 — Project Initialized
**Context:** Starting PM tracking for existing Resume Hub project.

**Decision:** Use existing stack (React 19, NestJS, PostgreSQL, Prisma, Redux Toolkit, MUI) as-is for v1.1 completion.

**Rationale:** Project already has extensive code and planning. v1.0 features are shipped. Focus is completing v1.1 (Form Validation phase) to reach production-ready v1.

**Alternatives Considered:**
- Migrating to different stack — Too costly given existing investment
- Starting fresh — Not necessary; code quality is good

---

## 2026-03-16 — Retro: Feature 91 (Header Auto-Population)
**Context:** Post-feature retrospective.

**Lesson:** Small, focused features that leverage existing infrastructure are faster to deliver and pass verification on first try.

**Action:** Continue preferring small, self-contained features with clear success criteria. Always check for existing infrastructure before planning new work.

---

## 2026-03-19 — Feature Discussion: Resume Templates
**Context:** Discussed "new resume templates and refining existing" — user noted some existing templates don't look good and need modification.

**Decision:** Added Feature 97 (Refine & Expand Resume Templates) to Horizon 1. Scope focuses on:
1. Fixing visual issues in existing 3 templates (Classic: "Resume" label, Modern: "Resume Snapshot" label + gradient PDF issues, Minimal: "Selected Profile" label)
2. Adding Developer-focused template with GitHub/tech prominence
3. Executive and Academic templates deferred to Horizon 2 (post-launch)

**Rationale:**
- Fixing existing templates is lower effort than new ones and improves current state immediately
- Developer template aligns with target user (developers/job hunters)
- Executive/Academic are edge cases for a developer-focused product — revisit post-launch with user data
- PDF export compatibility is a real bug (Modern gradient) that should be fixed

**Alternatives Considered:**
- Add Executive/Academic first — No, edge cases for target market
- Build entirely new templates without fixing existing — No, current templates have known issues
- Discard template work — No, visual quality matters for a resume product
