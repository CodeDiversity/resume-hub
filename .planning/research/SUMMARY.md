# Research Summary: Milestone v3.0 (Intelligence & Sharing)

## Executive Summary

Milestone v3.0 transforms **Resume Hub** from a private resume builder into a professional sharing platform with advanced job-matching intelligence. The primary goals are to enable users to share their resumes via secure, professional public links and to provide deeper insights into how well their resumes match specific job descriptions using NLP (Natural Language Processing).

The recommended approach focuses on architectural health and security. We will refactor the monolithic `ResumeBuilder` component to improve maintainability before adding new complexity. To ensure security, public sharing will use high-entropy identifiers (NanoID) and strict PII (Personally Identifiable Information) stripping. Matching intelligence will move beyond simple keywords to N-gram phrase extraction and skill normalization, providing users with "Match Transparency" to understand exactly why their scores are calculated as they are.

Key risks include data leakage through public endpoints and "parity drift" between the web preview and the generated PDF. These will be mitigated through dedicated public DTOs, `noindex` headers for search engines, and the introduction of visual regression testing for PDF exports.

## Key Findings

### From STACK.md (Technology Decisions)
*   **NLP & Intelligence:** Use `natural` for tokenization and N-gram extraction, combined with a local **Open Skills Taxonomy** (JSON) for canonical skill normalization.
*   **Sharing Infrastructure:** Use `nanoid` for short, secure public URLs and `slugify` for user-customizable slugs. Use `express-useragent` for non-invasive visitor analytics.
*   **Technical Excellence:** Adopt `zod` for shared schema validation between client/server and `react-error-boundary` for standardized crash recovery.

### From FEATURES.md (Product Scope)
*   **Table Stakes:** Public sharable links, custom slugs, skill normalization (e.g., "React.js" = "React"), and basic view analytics (who is looking?).
*   **Differentiators:** N-gram phrase extraction (e.g., "Cloud Native Architecture"), match transparency (explaining the score), and password-protected links.
*   **Anti-Features:** Explicitly avoid building a social network or automatic AI resume writing; keep the user in the driver's seat and protect privacy by defaulting to `noindex`.

### From ARCHITECTURE.md (Patterns & Boundaries)
*   **Component Boundaries:** Introduce `PublicResumeViewer` for unauthenticated access and an `IntelligenceService` facade to encapsulate NLP logic.
*   **State Management:** Refactor the "God Component" `BuildResumeWorkflow` into specialized hooks like `useResumeModals` and a `ResumeBuilderProvider` context.
*   **Data Safety:** Implement strict DTO/Serializers for public routes to ensure email, phone, and private notes never leave the server for public views.

### From PITFALLS.md (Risks & Mitigations)
*   **IDOR Vulnerability:** Avoid predictable IDs in share links; use NanoID to prevent scraping of private resumes.
*   **PDF/HTML Parity:** Changes to the web UI often break the `@react-pdf` export. Mitigate with visual regression testing for PDF buffers.
*   **Semantic Matching Errors:** Basic keyword matching fails on context (e.g., "Waste Management"). Use weighted N-grams and taxonomy-based verification.

## Implications for Roadmap

### Suggested Phase Structure

1.  **Phase 1: Technical Excellence & Refactoring**
    *   *Rationale:* The current `ResumeBuilder` is too complex to safely extend. Refactoring first ensures a stable foundation.
    *   *Delivers:* `zod` schema migration, `ResumeBuilderProvider` context, and `react-error-boundary` integration.
    *   *Pitfall to avoid:* PDF Parity Drift (ensure refactor doesn't break export logic).

2.  **Phase 2: Public Sharing Foundation**
    *   *Rationale:* Enables the core value of "Sharing" before adding advanced intelligence.
    *   *Delivers:* `is_public` state, NanoID slugs, `PublicResumeViewer` (with PII stripping), and `noindex` headers.
    *   *Pitfall to avoid:* Predictable slugs (IDOR).

3.  **Phase 3: Match Intelligence v2.0**
    *   *Rationale:* Upgrades the existing JD parser with advanced NLP features.
    *   *Delivers:* `IntelligenceService`, N-gram extraction, skill normalization, and Match Transparency UI.
    *   *Pitfall to avoid:* Performance bottlenecks (move NLP to server-side or web workers).

4.  **Phase 4: Analytics & Feedback**
    *   *Rationale:* Adds the "SaaS" feel with view tracking and prepares for peer review features.
    *   *Delivers:* `ResumeView` tracking (with bot filtering), device analytics, and password protection for links.

### Research Flags
*   **Needs Research:** Phase 3 (NLP) will need a specific `/gsd:research-phase` for the weighted scoring algorithm if simple N-grams aren't precise enough.
*   **Standard Patterns:** Phase 1 and 2 follow well-documented React/NestJS patterns and can proceed with standard implementation.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Libraries like `natural` and `nanoid` are industry standard and well-supported. |
| Features | HIGH | Based on standard modern portfolio platform expectations. |
| Architecture | HIGH | Clear separation of concerns and proven refactoring patterns identified. |
| Pitfalls | HIGH | Specific security (IDOR) and technical (PDF parity) risks are well-understood. |

### Gaps to Address
*   **PDF Parity:** We need to finalize the visual regression testing tool choice (Playwright is likely, but specific PDF-to-image logic needs implementation).
*   **Taxonomy Size:** The size of the "Open Skills Taxonomy" JSON needs to be evaluated to ensure it doesn't bloat the server memory or bundle size if shared with the client.

## Sources
*   [Natural Node NLP Documentation](https://github.com/NaturalNode/natural)
*   [OWASP IDOR Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)
*   [NestJS DTO & Serialization Docs](https://docs.nestjs.com/techniques/serialization)
*   [React 19 Compatibility & Error Boundary Patterns](https://react.dev/blog/2024/12/05/react-19)
