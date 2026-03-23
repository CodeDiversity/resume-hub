# Stack Research: AI Auto-Pilot Cover Letter Generation

**Domain:** AI-powered autonomous cover letter generation with resume-aware drafting and batch-review UX
**Researched:** 2026-03-23
**Confidence:** HIGH (based on existing codebase analysis)

## Executive Summary

**No new npm packages are required.** The existing infrastructure covers the full AI auto-pilot stack:

- **Ollama** is already integrated via `OllamaResumeWriterService` with timeout handling
- **CoverLetterAiService** already has `generateDraft` that accepts `resumeBullets`
- **RTK Query** (already in client) handles all state management for the Accept All review UX
- **Prisma schema** already links Applications, Jobs, Resumes, CoverLetterTemplates, and Bullets

The primary new work is **orchestration and workflow state**, not new libraries. The stack additions are minimal: a NestJS service for auto-pilot session management and RTK Query endpoints for the review UI.

---

## Recommended Stack (Changes Only)

### New Backend Additions

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| (none — reuse existing) | — | Ollama LLM calls | `OllamaResumeWriterService` already handles this with timeout, retries, error typing |
| (none — reuse existing) | — | Cover letter generation | `CoverLetterAiService.generateDraft()` already accepts `resumeBullets[]` and returns structured blocks |

### What IS New: Orchestration Layer

| Component | What It Does | Implementation |
|-----------|--------------|----------------|
| `CoverLetterAutoPilotService` | Orchestrates full flow: select bullets, call LLM, manage draft state | New NestJS service in `server/src/cover-letter-ai/` |
| Auto-pilot session tracking | Tracks which step the auto-pilot is on (selecting bullets → generating → reviewing) | Prisma model extension OR in-memory state |
| Resume-aware bullet selector | Intelligently selects relevant bullets from user's bullet library based on job description | New method in `CoverLetterAutoPilotService` — no new library, uses simple keyword matching or LLM-assisted selection |

### New Client-Side Additions

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| (none — reuse existing RTK Query) | — | Accept All review state management | `createApi` + `createEntityAdapter` pattern already in codebase for similar review flows |
| Optimistic updates for batch accept | — | Apply all AI suggestions at once | Standard RTK Query mutation pattern, no new library |

---

## Existing Stack (No Changes)

| Package | Current Version | Status | Notes |
|---------|----------------|--------|-------|
| React | ^19.2.0 | Reuse | No change needed |
| RTK Query | ^2.11.2 | Reuse | Handles all auto-pilot review state |
| @reduxjs/toolkit | ^2.11.2 | Reuse | No change needed |
| @react-pdf/renderer | ^4.3.2 | Reuse | PDF generation already works |
| Ollama (external) | localhost:11434 | Reuse | Already configured via `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT` env vars |
| Prisma | ^6.19.2 | Reuse | Schema already links all relevant models |
| NestJS | ^11.1.14 | Reuse | No change needed |

---

## No New Packages: Rationale

### Why No Vector Database (pgvector, etc.)

A common pattern for "resume-aware" generation is embedding bullets and doing similarity search. However:

1. **The existing flow passes bullets directly** — `generateDraft()` accepts `resumeBullets: string[]` already
2. **Simple keyword selection is sufficient for MVP** — extract top-N bullets by keyword overlap with job description
3. **pgvector is a major infrastructure addition** — requires PostgreSQL extension, migration, new hosting config, embedding model setup
4. **LLM can do bullet selection** — call Ollama with job description + bullet list, ask it to select top 5 relevant bullets (no vector DB needed)
5. **The existing `CoverLetterAiService.extractKeywords()`** already does keyword extraction — reuse this for bullet matching

**Defer pgvector until:**
- Users complain about irrelevant bullet selection
- Scale >1000 users with complex bullet libraries
- Need semantic (not keyword) matching

### Why No Additional AI/LLM Libraries

- **Ollama** is already the LLM runtime (local, private, no API costs)
- **`OllamaResumeWriterService`** provides: timeout handling, error typing (timeout/network/invalid_json/schema_mismatch), AbortController cancellation
- **No OpenAI/Anthropic SDK needed** — this is a local-Ollama-only product

### Why No React State Library (Zustand, Jotai, etc.)

- **RTK Query** is already the data-fetching layer
- **Accept All review UX is temporary UI state** — not cross-component shared state
- The existing `createApi` + React `useState` pattern is sufficient

### Why No Rich Text Editor

- Cover letter content is plain text blocks (salutation, opening, body[], closing, signature)
- ATS readability requires plain text
- Existing `textarea` approach is correct

---

## Potential Future Addition (Not Now)

| Package | Why Consider Later | When to Add |
|---------|-------------------|-------------|
| pgvector | Semantic bullet-to-job matching for large bullet libraries | When users have 100+ bullets and keyword matching feels inaccurate |
| @upscalerjs/embedding | If client-side embedding needed for privacy | Only if server-side embedding becomes a bottleneck |

---

## Integration Points

### Existing Ollama Integration (No Changes Needed)

```
Ollama running at localhost:11434
  ↓ (HTTP POST /api/chat)
OllamaResumeWriterService.callOllamaWithTimeout(prompt, 60000)
  ↓
CoverLetterAiService.generateDraft() — already uses this
  ↓
Returns DraftResponse { content: { salutation, opening, body[], closing, signature }, confidence }
```

### Existing Data Model (No Schema Changes Needed)

```
User
  └── bullets[]        ← Already linked via userId
  └── resumes[]        ← Already linked, has selectedBullets Json
       └── applications[] ← Already linked to jobId, coverLetterId

Job
  └── jobDescription   ← Already stored (used for auto-pilot context)
  └── applications[]

CoverLetterTemplate
  └── content: Json    ← { salutation, opening, body[], closing, signature }
```

### Existing API Pattern (Extend, Don't Replace)

Current endpoints:
- `POST /coverLetters/ai/keywords` — extract keywords from job description
- `POST /coverLetters/ai/draft` — generate draft (already accepts `resumeBullets`)

New endpoints for auto-pilot:
- `POST /coverLetters/ai/auto-pilot/draft` — full auto-pilot flow (selects bullets + generates)
- `GET /coverLetters/ai/auto-pilot/session/:applicationId` — get current auto-pilot session state
- `POST /coverLetters/ai/auto-pilot/accept-all` — accept all generated blocks and save to template

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| OpenAI SDK / Anthropic SDK | This is an Ollama-only product; external API keys not needed | Ollama (existing) |
| pgvector (now) | Major infra addition; not needed for MVP keyword matching | LLM-assisted bullet selection via existing Ollama |
| Quill / Slate / rich text editor | ATS readability; plain text is correct | Plain textarea (existing pattern) |
| Server-sent events / WebSockets | Simple request/response is sufficient for cover letter generation | Standard REST (existing pattern) |
| Zustand / Jotai / alternate state lib | RTK Query + React state sufficient | RTK Query (existing) |

---

## Version Compatibility

| Package | Version | Compatible With | Notes |
|---------|---------|-----------------|-------|
| OllamaResumeWriterService | existing | Ollama model: llama3 | No version conflicts |
| CoverLetterAiService | existing | NestJS ^11.1.14 | No breaking changes |
| RTK Query ^2.11.2 | existing | React ^19.2.0 | No conflicts |
| Prisma ^6.19.2 | existing | PostgreSQL | No changes needed |

---

## Sources

- **Resume Hub codebase** — `server/src/cover-letter-ai/cover-letter-ai.service.ts` (existing generateDraft method)
- **Resume Hub codebase** — `server/src/cover-letter-ai/cover-letter-ai.controller.ts` (existing endpoints)
- **Resume Hub codebase** — `server/src/ai/ollama-resume-writer.service.ts` (existing Ollama integration)
- **Resume Hub codebase** — `server/src/cover-letter-ai/dto/generate-draft.dto.ts` (resumeBullets already accepted)
- **Resume Hub codebase** — `server/prisma/schema.prisma` (existing data model links)
- **Resume Hub codebase** — `client/package.json` (existing React 19, RTK ^2.11.2)
- **Resume Hub codebase** — `server/package.json` (existing NestJS ^11.1.14, Prisma ^6.19.2)

---

*Stack research for: AI Auto-Pilot Cover Letter Generation (v4.5)*
*Researched: 2026-03-23*
