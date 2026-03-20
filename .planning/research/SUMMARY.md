# Project Research Summary

**Project:** One-Paste Job Import (Feature 93)
**Domain:** Job Description Parsing, Structured Field Extraction, Keyword/Skill Extraction
**Researched:** 2026-03-17
**Confidence:** HIGH

## Executive Summary

One-Paste Job Import enables users to paste a full job description and automatically extract structured fields (company, title, location, salary) plus keywords for resume tailoring. The feature integrates with the existing Resume Hub architecture by extending the Jobs module with a new parse endpoint that feeds into the existing JobForm and ApplicationForm components.

**No new npm packages are required for the MVP.** The existing infrastructure (wink-nlp 2.4.0 + wink-eng-lite-web-model + custom NLP resources) handles all parsing tasks. Regex patterns extract structured fields, while the existing `parser.extractKeywords()` method handles skill extraction. AI enhancement is available behind the existing v3.10 AI feature flag using the existing Ollama client.

**The recommended approach prioritizes user trust over automation.** Extraction always shows confidence indicators and requires user review before saving. This avoids the critical pitfall of false confidence - users must verify extracted values rather than auto-submitting. The MVP scope is deliberately narrow: paste + deterministic extraction + form prefill + review. Advanced features like URL scraping, combined import+apply flow, and confidence indicator UI are deferred to v4.x.

## Key Findings

### Recommended Stack

**Core technologies (already installed):**
- **wink-nlp 2.4.0** — NLP pipeline with tokenization, NER, sentence detection (already in project)
- **wink-eng-lite-web-model 1.8.1** — English language model for wink-nlp (already in project)
- **Custom NLP resources** — Synonyms, implied skills, phrase lexicon for tech skills (already implemented)
- **Existing ParserService** — Already has `extractKeywords()` method for skill extraction

**No new packages required for MVP.** Optional stopword@3.1.5 only if keyword noise becomes problematic later.

### Expected Features

**Must have (table stakes):**
- One-paste textarea input — Single place to paste full job description
- Deterministic field extraction — Regex/pattern matching for title, company, location
- Form prefill with imported values — JobForm shows extracted values for review
- Confidence-aware fallbacks — Empty field when extraction uncertain (not guessed)
- Preserve original description — Full text saved to jobDescription field
- Feature flag for AI enhancement — Conditional AI path behind existing flag

**Should have (competitive):**
- Keyword/skills extraction — Extract skills from job description for resume tailoring
- Combined "Import + Apply" flow — Import job and create application in one flow
- Confidence indicators UI — Visual markers on fields showing extraction confidence

**Defer (v2+):**
- URL scraping — Fetch and parse job description from URL (requires per-site adapters)
- Duplicate job detection — Warn if similar job already exists
- Import history — Track previously imported jobs for quick re-use

### Architecture Approach

The feature adds a new `POST /jobs/parse` endpoint to the existing JobsController, which calls a new `parseJobDescription()` method in JobsService leveraging existing ParserService. On the client, a new JobImportDialog component provides the paste UI, then pre-fills the existing JobForm with extracted values for user review.

**Major components:**
1. **JobsController** — Add POST `/jobs/parse` endpoint with optional AI guard
2. **JobsService** — Add `parseJobDescription()` method using ParserService
3. **JobImportDialog** — Modal component for paste + preview + confirm
4. **JobForm modification** — Accept optional `initialData` prop for prefill
5. **ApplicationForm modification** — Accept optional `preselectedJobId` prop

### Critical Pitfalls

1. **False confidence in extracted fields** — Always show confidence indicators, require user confirmation, don't auto-submit
2. **HTML/formatting not sanitized** — Users copy from LinkedIn/Indeed with HTML; must strip tags and normalize
3. **Overwriting user-entered data without warning** — Detect existing form data before importing, show merge dialog
4. **No graceful fallback when parsing fails** — Differentiate "extraction failed" from "field not found", show partial results
5. **Skills extraction mismatch with user profile** — Create skill normalization map, allow mapping to existing profile skills

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Import Entry Point
**Rationale:** Must have a UI to paste job descriptions before any parsing can happen
**Delivers:** JobImportDialog component with textarea, paste event handling, input sanitization
**Addresses:** One-paste textarea input (FEATURES.md), HTML sanitization (PITFALLS.md Pitfall 2)
**Avoids:** Multi-job paste handling, paste event conflicts (Pitfalls 7, 11)

### Phase 2: Core Parsing (Backend)
**Rationale:** Parsing logic must exist before building UI that displays results
**Delivers:** POST /jobs/parse endpoint, regex patterns for company/title/location/salary, confidence scoring
**Uses:** wink-nlp NER, existing ParserService.extractKeywords(), regex patterns
**Implements:** JobDescriptionParser service, parse-job.dto
**Avoids:** False confidence (Pitfall 1), parsing failure without fallback (Pitfall 4), location/salary unreliability (Pitfall 6)

### Phase 3: Form Integration
**Rationale:** User needs to review and save imported data using existing forms
**Delivers:** JobForm prefill with initialData, ApplicationForm preselectedJobId, parse→prefill flow
**Addresses:** Form prefill with imported values, confidence-aware fallbacks (FEATURES.md)
**Avoids:** Overwriting user data (Pitfall 3), field mapping mismatch (Pitfall 8), losing original paste (Pitfall 12)

### Phase 4: AI Enhancement & Polish
**Rationale:** AI path requires base flow working; differentiators add value after core validated
**Delivers:** AI-enhanced extraction behind feature flag, confidence indicators UI, keyword extraction for tailoring
**Addresses:** AI-assisted extraction, skills extraction for resume tailoring (FEATURES.md differentiators)
**Avoids:** AI mode confusion (Pitfall 9), skills mismatch (Pitfall 5)

### Phase Ordering Rationale

- **Phases 1-2 before 3:** Can't integrate with forms until parsing works. Logical dependency.
- **Phase 4 last:** AI enhancement is optional and builds on base flow. Confidence indicators are polish.
- **Grouping by component:** Backend (Phase 2) before frontend (Phases 1, 3). Integration after both ready.
- **Avoids critical pitfalls:** Each phase explicitly addresses identified pitfalls through prevention strategies.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3 (Form Integration):** Complex integration with existing JobForm and ApplicationForm - verify field mapping, test prefill with real forms

Phases with standard patterns (skip research-phase):
- **Phase 1 (Import Entry Point):** Standard modal + form patterns, well-documented React patterns
- **Phase 2 (Core Parsing):** Regex patterns defined in STACK.md, wink-nlp integration already exists in codebase

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Existing codebase analysis confirms all required technologies already installed |
| Features | HIGH | Based on existing codebase analysis, competitor feature mapping, clear MVP scope |
| Architecture | HIGH | Existing architecture clearly documented, integration points identified |
| Pitfalls | HIGH | Comprehensive pitfalls research with prevention strategies mapped to phases |

**Overall confidence:** HIGH

### Gaps to Address

- **Skill normalization:** Research doesn't fully define the skill alias map. Need to validate with real user profiles during Phase 4.
- **Confidence scoring thresholds:** Regex confidence levels (high/medium/low) are estimates. May need tuning based on real extraction accuracy.
- **AI extraction quality:** Behind feature flag so not critical for MVP, but should validate AI output quality when enabled.

## Sources

### Primary (HIGH confidence)
- Existing codebase: server/src/jobs/, client/src/features/jobs/, server/src/parser/
- wink-nlp Documentation — https://winkjs.org/wink-nlp/ — NER capabilities
- Existing Feature Flag implementation from v3.10

### Secondary (MEDIUM confidence)
- Competitor analysis: Kickresume, Teal, Rezi feature comparisons
- Job description parsing patterns from common ATS systems

### Tertiary (LOW confidence)
- Skill extraction research — needs validation with real user data

---
*Research completed: 2026-03-17*
*Ready for roadmap: yes*
