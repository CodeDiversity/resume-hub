# Feature Research

**Domain:** Job Application Tracking - One-Paste Job Import
**Researched:** 2026-03-17
**Confidence:** HIGH (based on existing codebase analysis)

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **One-paste text input** | Users already copy/paste job descriptions manually; a dedicated input removes friction | LOW | Single textarea for pasting full job description |
| **Structured field extraction** | Manual entry of title, company, location is repetitive; users expect auto-fill | MEDIUM | Deterministic regex/pattern matching for common formats |
| **Form prefill with imported values** | After import, users expect fields populated without re-typing | LOW | Wire existing JobForm to accept initial values |
| **User review before save** | Extraction is never 100% accurate; users must verify imported data | LOW | Existing JobForm already supports editing |
| **Fallback to empty on low confidence** | Don't guess incorrectly; show empty when uncertain | LOW | Return undefined/null for uncertain extractions |
| **Preserve original job description** | Job description text should still be saved for later analysis | LOW | Store full text in jobDescription field |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **AI-assisted extraction behind feature flag** | Higher accuracy extraction when AI enabled; no dependency when disabled | MEDIUM | Reuse existing AI infrastructure from v3.10 |
| **Keyword/skill extraction for resume tailoring** | Extracted skills feed directly into resume tailoring workflow | MEDIUM | Reuse existing parser.extractKeywords() from parser.service.ts |
| **Confidence indicators on parsed fields** | Visual cues help users know what to verify (e.g., "85% confident") | LOW | New UI component showing extraction confidence |
| **Seamless "Import then Apply" flow** | Import job, create application in one streamlined flow | MEDIUM | New combined dialog or wizard step |
| **Partial extraction handling** | Extract what's possible, leave rest for user; no all-or-nothing | LOW | Already handled by returning undefined for uncertain values |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| **URL scraping from job board links** | Saves typing, seems like a big win | Complex (different site structures, auth requirements, rate limiting) | Keep as manual paste; consider v2 |
| **Auto-create job without review** | Faster workflow, fewer clicks | Users distrust auto-creation; errors cause frustration | Always require review step |
| **Import to application directly (skip job)** | Fewer steps seems better | Job tracking is core feature; skipping loses data | Require job creation first |
| **Real-time extraction as user types** | Appears impressive | Performance hit on large descriptions; unnecessary | Extract on button click only |
| **Fully automatic field mapping** | Avoids manual work | Never 100% accurate; silent failures are worse than explicit ones | Confidence-aware with user review |

## Feature Dependencies

```
[One-Paste Import Entry Point]
    └──requires──> [Job Description Parser Service]
                       └──requires──> [Field Extraction (Deterministic)]
                                         └──enhances──> [AI Extraction (Optional)]
                                                               └──requires──> [Feature Flag Check]

[Form Prefill]
    └──requires──> [Existing JobForm Component]

[Keyword Extraction for Tailoring]
    └──requires──> [Existing parser.extractKeywords()]

[Review Before Save]
    └──requires──> [Existing JobForm validation]

[Job + Application Combined Flow]
    └──requires──> [Job Creation Flow]
    └──requires──> [Application Creation Flow]
```

### Dependency Notes

- **One-Paste Import Entry Point requires Job Description Parser Service:** The parsing logic must exist before building the UI
- **Form Prefill requires Existing JobForm Component:** The form already accepts `job` prop for editing; same mechanism works for prefill
- **Keyword Extraction for Tailoring requires Existing parser.extractKeywords():** Server already has this method; just need to call it during import
- **AI Extraction requires Feature Flag Check:** Reuse v3.10 AI_ENABLED flag to conditionally call AI path
- **Job + Application Combined Flow requires both creation flows:** Must have job creation working first; application is downstream

## MVP Definition

### Launch With (v4.0)

Minimum viable product — what's needed to validate the concept.

- [ ] **One-paste textarea input** — Single place to paste full job description
- [ ] **Deterministic field extraction** — Regex/pattern matching for title, company, location
- [ ] **Form prefill with imported values** — JobForm shows extracted values for review
- [ ] **Confidence-aware fallbacks** — Empty field when extraction uncertain (not guessed)
- [ ] **Preserve original description** — Full text saved to jobDescription field
- [ ] **Feature flag for AI enhancement** — Conditional AI path behind existing flag

### Add After Validation (v4.x)

Features to add once core is working.

- [ ] **Keyword/skills extraction** — Extract skills from job description for resume tailoring
- [ ] **Combined "Import + Apply" flow** — Import job and create application in one flow
- [ ] **Confidence indicators UI** — Visual markers on fields showing extraction confidence

### Future Consideration (v5+)

Features to defer until product-market fit is established.

- [ ] **URL scraping** — Fetch and parse job description from URL (requires per-site adapters)
- [ ] **Duplicate job detection** — Warn if similar job already exists
- [ ] **Import history** — Track previously imported jobs for quick re-use

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| One-paste textarea input | HIGH | LOW | P1 |
| Deterministic field extraction | HIGH | MEDIUM | P1 |
| Form prefill with review | HIGH | LOW | P1 |
| Confidence-aware fallbacks | MEDIUM | LOW | P1 |
| Feature flag for AI | MEDIUM | MEDIUM | P1 |
| Keyword extraction for tailoring | MEDIUM | MEDIUM | P2 |
| Combined import+apply flow | MEDIUM | MEDIUM | P2 |
| Confidence indicator UI | LOW | LOW | P2 |
| URL scraping | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Integration with Existing Application Forms

### JobForm Fields (Target for Prefill)

From `/client/src/features/jobs/components/JobForm.tsx`:

| Field | Extraction Method | Confidence Signal |
|-------|------------------|-------------------|
| title | Look for "Job Title", "Position", "Role" headers; first line of description | HIGH if pattern matched |
| company | Look for "Company", "Employer", about section | MEDIUM |
| location | Look for "Location", "City", address patterns | MEDIUM |
| remoteStatus | Look for "remote", "hybrid", "on-site" keywords | HIGH if keyword found |
| jobUrl | Extract from pasted text if URL pattern found | HIGH if URL format |
| jobDescription | Full pasted text | ALWAYS (preserve entire input) |
| dateFound | Default to today's date | N/A (always set) |

### ApplicationForm Integration

From `/client/src/features/applications/components/ApplicationForm.tsx`:

| Field | Integration Approach | Notes |
|-------|----------------------|-------|
| jobId | Create job first, then select in application form | Must be created in sequence |
| resumeId | User selects manually | No auto-detection possible |
| stage | Default to "APPLIED" | Hardcoded default |
| notes | User adds manually | Not part of import |
| appliedDate | Default to today's date | Hardcoded default |

### Parser Service Integration

Existing service at `/server/src/parser/parser.service.ts`:

| Method | Usage in Import | Reuse |
|--------|----------------|-------|
| extractKeywords(text) | Extract skills from job description for tailoring | YES - existing method |
| extractResponsibilities(text) | Extract bullet points for resume tailoring | YES - existing method |
| analyzeJobDescription(text, profile, library) | Full analysis for match scoring | YES - existing method |

### Feature Flag Integration

From v3.10 AI Feature Flag:

| Flag | Usage | Reuse |
|------|-------|-------|
| AI_ENABLED (server) | Control whether AI extraction endpoint is available | YES |
| VITE_AI_ENABLED (client) | Show/hide AI enhancement UI elements | YES |
| useAiEnabled() hook | Client-side flag check | YES |
| AiFlagWrapper component | Conditional rendering | YES |

## Competitor Feature Analysis

| Feature | Kickresume | Teal | Rezi | Our Approach |
|---------|------------|------|------|--------------|
| Job import | Resume import only | Yes - URL + paste | Paste only | Paste + optional AI |
| Auto-fill fields | Via LinkedIn import | Yes | Yes | Yes - deterministic + AI |
| Skills extraction | Yes | Yes | Yes | Yes - reuse existing parser |
| AI enhancement | Yes | Yes | Yes | Behind feature flag |
| Review before save | Yes | Yes | Yes | Via existing JobForm |
| Application linking | No | Yes | No | Yes - via ApplicationForm |

## Sources

- Existing codebase analysis: JobForm.tsx, ApplicationForm.tsx, parser.service.ts, parser-engine.service.ts
- Feature 93 definition from .pm/ROADMAP.md
- v3.10 AI Feature Flag implementation for conditional AI behavior

---

*Feature research for: One-Paste Job Import*
*Researched: 2026-03-17*
