# Architecture Patterns

**Domain:** Resume Building & Match Intelligence
**Researched:** 2026-03-05

## Recommended Architecture

For Milestone v3.0, the architecture expands to support unauthenticated public sharing and backend-driven match intelligence, while refactoring the frontend to handle growing complexity.

### Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| `PublicResumeViewer` | Renders a read-only, sanitized version of a resume for public access via a slug. | `ResumesPublicController` (Backend) |
| `ResumesPublicController` | Handles unauthenticated requests for public resumes and increments view counts. | `ResumesService` |
| `IntelligenceService` | Encapsulates NLP logic for N-gram extraction, skill normalization, and implied skills. | `JobsService`, external NLP libraries/APIs |
| `ResumeBuilderProvider` | Provides React Context for the resume builder state, replacing prop-drilling in the God component. | Child step components, `useResumeBuilderDraft` |
| `useResumeModals` | Custom hook to manage the state of the many dialogs (Skill, Bullet, Tailoring). | `ResumeBuilderProvider` |

### Data Flow

**Public Sharing Data Flow:**
1. User enables sharing in `ReviewExportStep` -> sets `isPublic: true` and requests a `slug`.
2. Backend updates `Resume` model, ensures `slug` uniqueness.
3. Visitor accesses `domain.com/share/:slug`.
4. `PublicResumeViewer` calls `GET /api/resumes/public/:slug`.
5. `ResumesPublicController` checks `isPublic == true`, strips sensitive user data (email, phone, exact address if disabled), increments `views`, and returns the payload.

**Advanced Match Intelligence Flow:**
1. User triggers job analysis.
2. `JobsController` calls `IntelligenceService.analyze(jobDescription, userProfile)`.
3. `IntelligenceService` extracts N-grams (phrases), normalizes skills (e.g., "React.js" -> "React"), and identifies implied skills.
4. Payload returned to frontend's `TailoringPanel` for display.

## Patterns to Follow

### Pattern 1: Specialized Custom Hooks for Modal Orchestration
**What:** Extracting modal visibility and lifecycle state out of main components into dedicated hooks.
**When:** Refactoring large components like `BuildResumeWorkflow` that currently manage 4+ modals.
**Example:**
```typescript
function useResumeModals() {
  const [activeModal, setActiveModal] = useState<'bullet' | 'skill' | 'tailoring' | null>(null);
  const [modalContext, setModalContext] = useState<any>(null);

  const openBulletModal = (initialTags: string[]) => {
    setActiveModal('bullet');
    setModalContext({ initialTags });
  };
  
  return { activeModal, modalContext, openBulletModal, closeAll: () => setActiveModal(null) };
}
```

### Pattern 2: Service Facade for Intelligence
**What:** The `IntelligenceService` acts as a facade over whatever NLP libraries (e.g., `natural`, `compromise`) or LLM APIs we use, keeping the rest of the application agnostic to the implementation.
**When:** Implementing the advanced match intelligence (N-grams, synonym matching).

## Anti-Patterns to Avoid

### Anti-Pattern 1: The "God Component"
**What:** Continuing to add state and `useEffect` hooks to `BuildResumeWorkflow.tsx` (currently ~700 lines).
**Why bad:** Makes testing extremely difficult, causes unnecessary re-renders, and makes code unreadable.
**Instead:** Break into smaller hooks (`useDataSync`, `useResumeModals`). The main component should only render the layout and orchestrate child components.

### Anti-Pattern 2: Implicit Data Exposure
**What:** Returning the full `User` and `Resume` object in the public sharing endpoint.
**Why bad:** Leaks PII (Personally Identifiable Information) like the user's account email, exact location, or private notes.
**Instead:** Create a specific DTO/Serializer for the public endpoint that explicitly picks only safe fields (e.g., `fullName`, `linkedInUrl`, public resume `sections`).

## Scalability Considerations

| Concern | At 100 users | At 10K users | At 1M users |
|---------|--------------|--------------|-------------|
| Public View Tracking | Update DB on every view directly | Use Redis or debounce view increments | Stream views to specialized analytics DB (ClickHouse) |
| NLP Extraction | Run synchronously in Node.js process | Move to worker threads or external service | Dedicated microservice for document analysis |

## Sources

- `.planning/PROJECT.md` (Current context)
- `server/prisma/schema.prisma` (Database models)
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` (Target for refactor)
