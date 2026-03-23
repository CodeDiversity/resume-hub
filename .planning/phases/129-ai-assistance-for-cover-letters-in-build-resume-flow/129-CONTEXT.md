# Phase 129: ai assistance for cover letters in build resume flow - Context

**Gathered:** 2026-03-22
**Status:** Ready for planning

<domain>
## Phase Boundary

AI-powered assistance within the Build Resume cover-letter step. Two user-initiated features:
1. **"Help me start"** — Keyword extraction from job description → what to emphasize
2. **"Write a draft"** — Fills cover-letter block structure from template + job context

User reviews and edits before anything persists. Not auto-generated — explicit user action required.
This phase does NOT extend cover-letter features beyond the Build Resume flow.

</domain>

<decisions>
## Implementation Decisions

### Scope
- **D-01:** Both "Help me start" AND "Write a draft" features implemented
- **D-02:** User-initiated only — AI never auto-generates without user click
- **D-03:** Feature flag: if AI is off, AI buttons hidden, cover-letter step works in manual-only mode (Phase 128 behavior)

### UX Integration Pattern
- **D-04:** AI Assist Dialog — "Need help?" button in cover-letter step header opens a dialog
- **D-05:** Reuses existing AiRewriteDialog pattern (compare, edit, accept, revert)
- **D-06:** Dialog has two sections: "Help me start" (keywords) and "Write a draft" (block generation)

### Backend Design
- **D-07:** Two separate endpoints:
  - `POST /coverLetters/ai/keywords` — keyword extraction from job description
  - `POST /coverLetters/ai/draft` — generates block content from template + job context
- **D-08:** `/coverLetters/ai/draft` inputs: template block structure, job description, job title, company, optional resume bullets
- **D-09:** `/coverLetters/ai/keywords` inputs: job description text
- **D-10:** `/coverLetters/ai/draft` outputs: filled block structure (salutation, opening, body[], closing)

### Draft Generation UX
- **D-11:** Direct fill — blocks populated directly with generated content, user edits inline
- **D-12:** No comparison view — faster flow, less UI complexity
- **D-13:** User edits blocks in the existing TemplateContentEditor after dialog closes

### Feature Independence
- **D-14:** "Help me start" and "Write a draft" are independent — both buttons available from the start
- **D-15:** "Write a draft" works without running "Help me start" first

### Persistence
- **D-16:** Saving after draft generation creates a new cover-letter template (per Phase 128 pattern: new template, not mutation of source)

### AI Feature Flag
- **D-17:** When AI is disabled (feature flag off or user not opted in):
  - "Need help?" button is hidden
  - Cover-letter step functions in manual-only mode
  - No blocked functionality — manual authoring works as Phase 128 delivered

### Claude's Discretion
- Keyword extraction display format (chips, bullet points, suggested phrases)
- Specific prompt engineering for draft generation
- Confidence indicators and error states in the dialog
- Inline editing UX within the block editor after dialog closes

</decisions>

<canonical_refs>
## Canonical References

### Cover Letter System (existing)
- `.planning/phases/120-data-model-backend-crud/120-CONTEXT.md` — Data model, block structure (salutation, opening, body[], closing, signature)
- `.planning/phases/124-personalization-engine/124-CONTEXT.md` — Placeholder substitution ({{company}}, {{jobTitle}}, {{hiringManager}})
- `.planning/phases/125-preview/125-CONTEXT.md` — CoverLetterPreviewModal, preview with highlighting
- `.planning/phases/128-cover-letters-should-be-in-the-build-resume-flow-and-right-now-the-whole-cover-letter-template-seems-off-we-need-to-make-it-more-intutive-perhaps-with-ai/128-CONTEXT.md` — Integration pattern, manual-only cover-letter step

### AI Infrastructure (existing patterns)
- `client/src/services/resumeAi.ts` — rewriteBullet() client transport, BulletRewriteResponse types
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` — Existing AI dialog UX pattern
- `server/src/resumes/resumes.controller.ts` — Existing `/resumes/ai/bullet-rewrite` endpoint pattern

### Feature Flag
- `client/src/features/coverLetters/` — Cover letter feature directory (for flag integration point)

</canonical_refs>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- AiRewriteDialog.tsx — Dialog-based AI rewrite pattern with compare/edit/accept/revert flow
- rewriteBullet() — existing AI transport with confidence + improvements response shape
- CoverLetterPreviewModal — existing preview modal used in Application flow
- TemplateContentEditor — existing block editor (salutation, opening, body[], closing, signature)
- Feature flag infrastructure — existing pattern for conditional AI features

### Established Patterns
- AI dialog appears on user action, shows loading → result → user edits → accept
- Draft state preserved in useResumeBuilderDraft across stages
- Save from builder creates new template (not mutation)
- Feature flag gates AI UI elements

### Integration Points
- New "Need help?" button added to CoverLetterStep header
- New AI assist dialog component: AiCoverLetterAssistDialog.tsx
- Two new backend endpoints: /coverLetters/ai/keywords and /coverLetters/ai/draft
- Draft blocks fill TemplateContentEditor for inline editing

</codebase_context>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope

</deferred>

---
*Phase: 129-ai-assistance-for-cover-letters-in-build-resume-flow*
*Context gathered: 2026-03-22*
