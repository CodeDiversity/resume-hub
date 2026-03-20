# Architecture Research: One-Paste Job Import

**Domain:** Job Description Parsing Integration
**Researched:** 2026-03-17
**Confidence:** HIGH

## Executive Summary

One-Paste Job Import integrates with the existing Resume Hub architecture by extending the existing Jobs module. The feature adds a new parsing endpoint that extracts structured fields (company, title, location) and keywords from raw job description text, then pre-fills the existing JobForm and ApplicationForm components with the extracted data. The implementation reuses the existing ParserService for keyword extraction, adds a new parse endpoint behind the existing AI feature flag system, and introduces a client-side import dialog component.

## Existing Architecture Analysis

### Current Job/Application Flow

```
┌──────────────────────────────────────────────────────────────────────┐
│                         EXISTING FLOW                                 │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  [JobForm] ──POST──> [JobsController] ──> [JobsService] ──> [Prisma]│
│       │                                            │                  │
│       │                                      [ParserService]         │
│       │                                    (extractKeywords)          │
│       │                                            │                  │
│       └────────────────<───────────────────────────┘                  │
│                                                                       │
│  [ApplicationForm] ──POST──> [ApplicationsController]                 │
│       │                              │                                │
│       │                         [Job Select]                          │
│       └────────────────<────────────┘                                │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

### Existing Components to Reuse

| Component | Location | Reuse Strategy |
|------------|----------|----------------|
| JobsController | `server/src/jobs/jobs.controller.ts` | Add new parse endpoint |
| JobsService | `server/src/jobs/jobs.service.ts` | Add parse method using existing ParserService |
| ParserService | `server/src/parser/parser.service.ts` | Already has extractKeywords() - extend for structured extraction |
| JobForm | `client/src/features/jobs/components/JobForm.tsx` | Add prefill support via reset() |
| ApplicationForm | `client/src/features/applications/components/ApplicationForm.tsx` | Add pre-selected jobId support |
| Feature Flag | `server/src/common/guards/ai-enabled.guard.ts` | Protect AI-enhanced parsing |
| Feature Flag Hook | `client/src/features/feature-flags/useFeatureFlag.ts` | Control UI rendering |

### Current Data Model (Prisma Schema)

```prisma
model Job {
  id             String      @id @default(cuid())
  company        String
  title          String
  location       String?
  remoteStatus   RemoteStatus @default(ONSITE)
  jobDescription String?     @db.Text
  jobUrl         String?
  dateFound      DateTime    @default(now())
  keywords       Json?
  userId         String
  createdAt      DateTime    @default(now())
  updatedAt      DateTime    @updatedAt

  applications   Application[]
}

model Application {
  id           String        @id @default(cuid())
  jobId        String
  job          Job           @relation(fields: [jobId], references: [id])
  resumeId     String?
  stage        ApplicationStage @default(APPLIED)
  notes        String?       @db.Text
  appliedDate  DateTime
}
```

---

## Recommended Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────────────────┐
│                      ONE-PASTE JOB IMPORT FLOW                            │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌─────────────┐    ┌──────────────────┐    ┌───────────────────┐     │
│  │ Paste JD    │    │ Parse Endpoint   │    │ JobForm Prefill   │     │
│  │ Dialog      │───>│ POST /jobs/parse  │───>│ (confidence-based)│     │
│  └─────────────┘    └──────────────────┘    └───────────────────┘     │
│        │                     │                          │               │
│        │              ┌──────┴──────┐            ┌──────┴──────┐        │
│        │              │             │            │              │        │
│        │        ┌────▼────┐   ┌───▼────┐   ┌───▼────┐  ┌────▼────┐    │
│        │        │Determin │   │ AI     │   │Keyword │  │Existing │    │
│        │        │ Parser  │   │Parser  │   │Extract │  │JobForm  │    │
│        │        └─────────┘   └────────┘   └────────┘  └─────────┘    │
│        │                                                │               │
│        │                                       ┌────────┴────────┐      │
│        │                                       │ApplicationForm │      │
│        │                                       │(job pre-select)│      │
│        │                                       └────────────────┘      │
│        │                                                         │
│        └─────────────────────<──────────────────────────────────────┘
│                      (Form submission)                                 │
└──────────────────────────────────────────────────────────────────────────┘
```

### New Components

| Component | Type | Purpose |
|-----------|------|---------|
| JobDescriptionParser | Service (server) | Core parsing logic - deterministic + AI fallbacks |
| parse-job.dto | DTO (server) | Request validation for parse endpoint |
| ParsedJobResponse | Type (server) | Typed response with confidence scores |
| JobImportDialog | Component (client) | Modal for paste + preview + confirm |
| useJobImport | Hook (client) | State management for import flow |

### Modified Components

| Component | Modification |
|-----------|--------------|
| JobsController | Add POST `/jobs/parse` endpoint |
| JobsService | Add `parseJobDescription()` method |
| ParserService | Add structured field extraction methods |
| JobForm | Accept optional `initialData` prop for prefill |
| ApplicationForm | Accept optional `preselectedJobId` prop |
| jobsApi | Add parseJobDescription RTK Query endpoint |

---

## Data Flow

### Parse and Import Flow

```
1. User clicks "Import Job" button
       ↓
2. JobImportDialog opens with textarea
       ↓
3. User pastes job description
       ↓
4. Client calls POST /jobs/parse (with AI_ENABLED check)
       ↓
5. Server parses:
   a. Deterministic extraction (regex patterns for company, title, location)
   b. If AI enabled + confidence low → AI extraction
   c. Keyword extraction (existing ParserService.extractKeywords)
       ↓
6. Server returns ParsedJobResponse:
   { title, company, location, remoteStatus?, jobDescription, keywords, confidence }
       ↓
7. Client displays preview with editable fields
       ↓
8. User reviews/edits and clicks "Create Job"
       ↓
9. Job created via existing POST /jobs endpoint
       ↓
10. Optional: Prompt to create Application with this job
```

### Confidence-Aware Fallback Strategy

| Confidence Level | Field Behavior |
|------------------|-----------------|
| HIGH (>90%) | Pre-fill, user can edit |
| MEDIUM (70-90%) | Pre-fill with visual indicator, user must confirm |
| LOW (<70%) | Show empty field with suggestion |

---

## API Design

### New Endpoint: POST /jobs/parse

**Request:**
```typescript
// POST /jobs/parse
{
  jobDescription: string;  // Raw pasted text
  useAI?: boolean;         // Optional: force deterministic only
}
```

**Response:**
```typescript
// 200 OK
{
  title: {
    value: string;
    confidence: number;    // 0-1
  };
  company: {
    value: string;
    confidence: number;
  };
  location: {
    value: string;
    confidence: number;
  };
  remoteStatus?: {
    value: 'REMOTE' | 'HYBRID' | 'ONSITE';
    confidence: number;
  };
  salaryRange?: {
    value: { min: number; max: number; currency: string };
    confidence: number;
  };
  keywords: Array<{
    canonicalId: string;
    displayName: string;
    score: number;
  }>;
  rawText: string;  // Original input preserved
}
```

### Existing Endpoints (Unchanged)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /jobs | Create job (used after parse) |
| GET | /jobs | List user's jobs |
| GET | /jobs/:id | Get single job |
| PATCH | /jobs/:id | Update job |
| DELETE | /jobs/:id | Delete job |

---

## Project Structure

### Server Additions

```
server/src/jobs/
├── jobs.controller.ts      # ADD: parse endpoint
├── jobs.service.ts         # ADD: parseJobDescription()
├── dto/
│   ├── parse-job.dto.ts    # NEW
│   └── ...
├── types/
│   └── parsed-job.types.ts # NEW
```

### Client Additions

```
client/src/features/jobs/
├── components/
│   ├── JobImportDialog.tsx  # NEW: Main import modal
│   ├── ParsedPreview.tsx   # NEW: Editable preview
│   └── ...
├── hooks/
│   └── useJobImport.ts     # NEW: Import state management
└── jobsApi.ts              # ADD: parseJobDescription endpoint
```

---

## Feature Flag Integration

The existing AI feature flag system controls the enhanced parsing:

| Flag | Server Guard | Client Hook | Behavior |
|------|--------------|-------------|----------|
| AI_ENABLED=false | AiEnabledGuard | useAiEnabled() | Deterministic parsing only |
| AI_ENABLED=true | Passes | useAiEnabled()=true | Deterministic + AI fallback |

**Implementation Pattern:**
```typescript
// Server - JobsController
@Post('parse')
@UseGuards(JwtAuthGuard)
@UseGuards(AiEnabledGuard)  // Only if AI parsing requested
async parse(@Body() parseJobDto: ParseJobDto) {
  return this.jobsService.parseJobDescription(
    parseJobDto.jobDescription,
    parseJobDto.useAI ?? true
  );
}

// Alternative: Two endpoints
@Post('parse/deterministic')  // No guard needed
@Post('parse/enhanced')       // @UseGuards(AiEnabledGuard)
```

---

## Build Order (Dependency-Aware)

### Phase 1: Core Parsing (Backend)
1. **Create ParseJobDto** - Request validation
2. **Add parseJobDescription to JobsService** - Core logic
3. **Add parse endpoint to JobsController** - API exposure
4. **Add jobsApi endpoint** - RTK Query integration

**Dependency:** Uses existing ParserService, no frontend changes

### Phase 2: Import Dialog (Frontend)
1. **Create JobImportDialog component** - Modal with textarea
2. **Add useJobImport hook** - State management
3. **Add parse button to Jobs list** - Entry point

**Dependency:** Requires jobsApi.parseJobDescription from Phase 1

### Phase 3: Form Integration
1. **Modify JobForm to accept initialData** - Prefill support
2. **Integrate JobImportDialog → JobForm flow** - Connect import to creation
3. **Modify ApplicationForm for preselectedJobId** - Optional app creation

**Dependency:** Requires JobImportDialog from Phase 2

### Phase 4: Enhancement
1. **Add AI parsing behind feature flag** - Confidence boost
2. **Add confidence indicators UI** - Visual feedback
3. **Add keyword highlighting** - Resume tailoring prep

**Dependency:** Requires base flow from Phase 3

---

## Anti-Patterns

### Anti-Pattern 1: Client-Side Parsing

**What:** Doing parsing logic in browser JavaScript
**Why:** Duplicates server capability, inconsistent results, no AI access
**Instead:** Use server endpoint, consistent parsing logic

### Anti-Pattern 2: Replacing Existing Job Creation

**What:** Creating a separate import-only job creation flow
**Why:** Duplicates code, diverges from existing JobForm validation
**Instead:** Parse → prefill existing JobForm → submit via existing endpoint

### Anti-Pattern 3: Storing Raw Text Without Keywords

**What:** Saving jobDescription without extracting keywords
**Why:** Keywords needed for resume tailoring analysis
**Instead:** Always extract keywords on parse, store with job

### Anti-Pattern 4: Blocking UI During Parse

**What:** Synchronous parse blocking the main thread
**Why:** Long job descriptions freeze UI
**Instead:** Async endpoint with loading state in UI

---

## Scaling Considerations

| Scale | Considerations |
|-------|----------------|
| 0-1k users | Current architecture sufficient |
| 1k-100k | Add caching for common job descriptions (hash lookup) |
| 100k+ | Consider async job for heavy parsing, queue system |

**First bottleneck:** Parse endpoint latency with long job descriptions
**Mitigation:** Add request timeout, show progress for descriptions >10KB

---

## Confidence Assessment

| Area | Confidence | Reason |
|------|------------|--------|
| Integration Points | HIGH | Existing codebase clearly documented |
| API Design | HIGH | Follows existing NestJS patterns |
| Component Structure | HIGH | Matches existing feature module patterns |
| Build Order | MEDIUM | Estimated based on dependencies |
| Feature Flag | HIGH | Already implemented and tested |

---

## Sources

- Existing codebase: `server/src/jobs/`, `client/src/features/jobs/`
- Existing ParserService: `server/src/parser/parser.service.ts`
- Feature flag implementation: `server/src/common/guards/ai-enabled.guard.ts`
- JobForm: `client/src/features/jobs/components/JobForm.tsx`
- ApplicationForm: `client/src/features/applications/components/ApplicationForm.tsx`

---

*Architecture research for: One-Paste Job Import*
*Researched: 2026-03-17*
