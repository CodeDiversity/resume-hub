# Phase 136: Smart Defaults Engine - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-25
**Phase:** 136-smart-defaults-engine
**Areas discussed:** Storage mechanism, Keyword extraction, Matching algorithm

---

## Storage Mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| New `UserResumeDefaults` model | Separate table, per-user, stores skillIds/projectIds/bulletIds | ✓ |
| JSON on User model | Single JSON field on User, simpler schema | |
| Store on Resume model | Each resume has its own snapshot | |

**User's choice:** New `UserResumeDefaults` model
**Notes:** User approved proposed approach — separate model keeps things clean and queryable.

---

## Keyword Extraction

| Option | Description | Selected |
|--------|-------------|----------|
| Reuse `Job.keywords[]` | Already populated by parser/AI extraction in prior phases | ✓ |
| New extraction service | Build separate lightweight keyword extraction | |
| LLM-assisted extraction | Semantic keyword extraction | |

**User's choice:** Reuse existing `Job.keywords[]` field
**Notes:** User approved — avoids redundant extraction logic.

---

## Matching Algorithm

| Option | Description | Selected |
|--------|-------------|----------|
| Tokenized substring match | Case-insensitive, split on whitespace/punctuation | ✓ |
| Semantic/LLM match | More accurate but adds ML complexity | |
| Simple substring match | Faster but less accurate (no tokenization) | |

**User's choice:** Tokenized substring match
**Notes:** User approved — balances speed and accuracy without ML overhead.

---

## Deferred Ideas

None — discussion stayed within phase scope.

