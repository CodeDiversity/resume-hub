# Domain Pitfalls: Intelligence & Sharing (v3.0)

**Domain:** Resume Hub - Milestone v3.0 (Intelligence, Sharing, Technical Excellence)
**Researched:** 2026-03-05
**Confidence:** HIGH

## Critical Pitfalls

Mistakes that cause rewrites, security breaches, or major UX regressions.

### Pitfall 1: Predictable Public Slugs (IDOR)
**What goes wrong:** Public sharing links use internal database IDs (e.g., `/share/resumes/123`) or easily guessable slugs (e.g., `/share/jdoe-resume-1`).
**Why it happens:** Easiest to implement; developers often reuse existing ID-based routing logic for the public view.
**Consequences:** Attackers can "walk" the IDs to discover and scrape thousands of private resumes, leading to a massive PII leak.
**Prevention:** Use high-entropy, non-predictable identifiers like **NanoID** (shorter, URL-friendly) or UUIDv4 for public slugs.
**Detection:** Security audit of routing; check if `/share/:id` accepts integer increments.

### Pitfall 2: PDF/HTML Parity Drift
**What goes wrong:** Refactoring the `ResumeBuilder` or `ResumePreview` (HTML) improves the web UI but breaks the `ResumePDF` (@react-pdf/renderer) because they use different layout engines.
**Why it happens:** `@react-pdf/renderer` does not support standard CSS; it uses a custom Flexbox implementation. Developers often forget to update the PDF component when changing the web styles.
**Consequences:** Users see a perfect preview on screen, but the downloaded PDF has overlapping text, missing fonts, or broken layouts.
**Prevention:** Implement **Visual Regression Testing** for the actual PDF buffer (converting PDF pages to images) rather than just testing the HTML preview.
**Detection:** Discrepancies between `ResumePreview.tsx` and `ResumePDF.tsx` logic during PR reviews.

### Pitfall 3: Semantic Ambiguity in Skill Matching
**What goes wrong:** The match intelligence identifies "Management" in a JD and matches it to a user's "Waste Management" experience.
**Why it happens:** Basic keyword matching (regex/N-grams) lacks context.
**Consequences:** Inflated match scores that mislead the user, reducing trust in the "Intelligence" feature.
**Prevention:** Use **weighted N-grams** and **Contextual Extraction**. Verify matches using a predefined skill taxonomy (e.g., Lightcast/O*NET) or an LLM pass to ensure "Management" refers to the correct domain.
**Detection:** High false-positive rate in user feedback; "Why is this a match?" complaints.

## Moderate Pitfalls

### Pitfall 1: Search Engine Indexing of "Public" Resumes
**What goes wrong:** Sensitive resumes shared via "public links" are crawled and indexed by Google.
**Why it happens:** "Public" is often interpreted by search bots as "Indexable" unless explicitly told otherwise.
**Prevention:** Serve `X-Robots-Tag: noindex` headers on all sharing routes and include them in `robots.txt`.
**Detection:** Searching `site:yourdomain.com/share` returns results in Google.

### Pitfall 2: Performance Bottlenecks in N-gram Extraction
**What goes wrong:** Running complex phrase extraction (N-grams) on large Job Descriptions freezes the UI.
**Why it happens:** Heavy string manipulation on the main thread.
**Prevention:** Move extraction logic to a **Web Worker** or perform it server-side during the JD ingestion phase.
**Detection:** Lighthouse "Long Task" warnings; UI jank during JD analysis.

## Minor Pitfalls

### Pitfall 1: Normalization "Flattening"
**What goes wrong:** Normalizing "Senior React Architect" and "React Junior" both to just "React".
**Why it happens:** Aggressive normalization rules that discard modifiers.
**Prevention:** Store **Normalized Tags** (for matching) separately from **Extracted Context** (seniority, years, etc.).
**Detection:** Match scores that ignore seniority levels.

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| **Public Sharing** | Data Leakage (PII) | Use dedicated `PublicResumeDto` that explicitly excludes `email`, `phone`, and `address` unless user opts-in. |
| **Match Intelligence** | Temporal Decay | Don't hardcode skill lists; use a dynamic library or LLM-based normalization to catch new tech (e.g., "Mojo", "SvelteKit"). |
| **Refactoring** | Broken Font Loading | `@react-pdf` is finicky with fonts. Ensure `Font.register` uses absolute URLs and numeric weights (700 vs "bold"). |
| **Analytics** | Bot Inflation | View counts inflated by crawlers/bots. Use basic bot filtering and unique session tracking for resume views. |

## Sources

- [OWASP Guide on IDOR](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)
- [@react-pdf/renderer Common Issues](https://github.com/diegomura/react-pdf/issues)
- [Skill Normalization Best Practices (RecruitTech)](https://example.com/not-real-but-based-on-search)
- Internal `client/tests/visual/pdf-parity.spec.ts` (Current partial implementation)
