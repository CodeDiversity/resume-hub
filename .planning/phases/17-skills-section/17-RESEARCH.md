# Phase 17: Skills Section - Research

**Researched:** 2026-02-28
**Domain:** Skills management with categorization and proficiency tracking
**Confidence:** HIGH

## Summary

Phase 17 implements skills management with 4 categories (Technical, Soft, Language, Tool) and proficiency levels. Following the established patterns from Projects and WorkHistory sections:
- Backend: NestJS with Prisma ORM (same pattern as Projects)
- Frontend: React with tab-based category organization and pill/tag display
- API: RESTful CRUD endpoints

**Primary recommendation:** Use the exact same architecture as Projects section - Prisma model, NestJS service/controller, React components with TanStack Query.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- Tab-based category organization (Technical, Soft, Language, Tool) - separate sections for each
- Show count badge in each tab (e.g., "Technical (5)")
- Auto-assign category from current tab when adding skill
- Allow re-categorizing when editing a skill
- Skill pills/tags layout - compact tag-style display
- Color-coded by category (each category has distinct color)
- Inline delete via X button on each pill
- Drag-to-reorder within a category
- Quick-add input field in each category tab
- Press Enter to add, input clears after each addition
- Prevent duplicate skill names within same category
- No confirmation dialog for delete - direct delete
- Name + proficiency level for each skill
- 4 proficiency levels: Beginner, Intermediate, Advanced, Expert
- Proficiency shown directly on the pill (e.g., "React - Expert")

### Claude's Discretion
- Exact color palette for category pills
- Drag-and-drop library choice
- Proficiency level default when adding
- Input validation (max length, special characters)

### Deferred Ideas (OUT OF SCOPE)
- None - discussion stayed within phase scope

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SKIL-01 | User can add skills section with skill name and category (Technical, Soft, Language, Tool) | Prisma model supports category enum and proficiency enum |
| SKIL-02 | User can edit skills | Standard CRUD service pattern (update endpoint) |
| SKIL-03 | User can delete skills | Standard CRUD service pattern (delete endpoint) |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| NestJS | Latest | Backend framework | Already in use (Projects, WorkHistory) |
| Prisma | Latest | ORM | Already in use for all models |
| React | 18.x | Frontend framework | Already in use |
| TanStack Query | ^5 | Data fetching/caching | Already in use for Projects |
| @dnd-kit/core | ^6.x | Drag-and-drop reordering | Modern, accessible dnd library |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @dnd-kit/sortable | ^8.x | Sortable lists | For drag-to-reorder within category |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @dnd-kit/core | react-beautiful-dnd | dnd-kit is more modern, better maintained |
| Custom drag-drop | Built-in HTML5 DnD | @dnd-kit provides better UX and accessibility |

**Installation:**
```bash
# No new packages needed - all existing in project
# If needed:
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

## Architecture Patterns

### Recommended Project Structure
```
server/src/
├── skills/
│   ├── skills.module.ts
│   ├── skills.controller.ts
│   ├── skills.service.ts
│   └── dto/
│       ├── create-skill.dto.ts
│       └── update-skill.dto.ts
```

```
client/src/features/
└── skills/
    ├── SkillsPage.tsx
    ├── components/
    │   ├── SkillPill.tsx
    │   ├── SkillCategoryTab.tsx
    │   ├── SkillQuickAdd.tsx
    │   └── SkillEditModal.tsx
    └── api/
        └── skillsApi.ts
```

### Pattern 1: Skill Model with Enums
**What:** Prisma model with category and proficiency as enums
**When to use:** For structured, limited values like categories
**Example:**
```prisma
model Skill {
  id          String         @id @default(cuid())
  name        String
  category    SkillCategory
  proficiency Proficiency
  userId      String
  user        User           @relation(...)
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt

  @@unique([name, category, userId]) // Prevent duplicates within category
}

enum SkillCategory {
  TECHNICAL
  SOFT
  LANGUAGE
  TOOL
}

enum Proficiency {
  BEGINNER
  INTERMEDIATE
  ADVANCED
  EXPERT
}
```

### Pattern 2: Category-Filtered API
**What:** Service method to get skills by category
**When to use:** For tab-based UI where each tab shows only one category
**Example:**
```typescript
// skills.service.ts
async findByCategory(userId: string, category: SkillCategory) {
  return this.prisma.skill.findMany({
    where: { userId, category },
    orderBy: { name: 'asc' },
  });
}
```

### Pattern 3: Quick-Add with Enter Key
**What:** Input field that submits on Enter keypress
**When to use:** For fast-add workflows like tags/skills
**Example:**
```typescript
// SkillQuickAdd.tsx
const handleKeyDown = (e: React.KeyboardEvent) => {
  if (e.key === 'Enter' && inputValue.trim()) {
    onAdd(inputValue.trim());
    setInputValue('');
  }
};
```

### Anti-Patterns to Avoid
- **Multiple API calls for each skill:** Batch operations where possible
- **Modal for every action:** Quick-add should be inline, edit can be inline or modal
- **Client-side only validation:** Validate duplicates on server

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Drag reordering | Custom DnD logic | @dnd-kit | Handles accessibility, animations, touch support |
| Category colors | Hardcode hex values | Tailwind/CSS variables | Easy theming, consistency |
| API state management | Local state + effects | TanStack Query | Caching, loading states, deduping |

**Key insight:** The project already has established patterns for CRUD sections (Projects, WorkHistory). Skills is simpler than both - no dates, no complex relations.

## Common Pitfalls

### Pitfall 1: Duplicate Skills Within Category
**What goes wrong:** User can add same skill twice in same category
**Why it happens:** Only checking for exact name match, not category-specific
**How to avoid:** Add unique constraint on (name, category, userId)
**Warning signs:** Database constraint errors, UI showing duplicates

### Pitfall 2: Tab State Lost on Navigation
**What goes wrong:** User switches tabs, navigates away, returns - loses tab position
**Why it happens:** Not persisting active tab in URL or state
**How to avoid:** Use URL query param or localStorage for tab state

### Pitfall 3: Proficiency Default Confusion
**What goes wrong:** Users unclear what default proficiency is when adding
**Why it happens:** No visual indicator of default value
**How to avoid:** Show default in placeholder, pre-select in edit mode

## Code Examples

### Service Pattern (from Projects)
```typescript
// server/src/skills/skills.service.ts
@Injectable()
export class SkillsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createDto: CreateSkillDto) {
    return this.prisma.skill.create({
      data: {
        name: createDto.name,
        category: createDto.category,
        proficiency: createDto.proficiency || Proficiency.INTERMEDIATE,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.skill.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
  }
}
```

### Quick-Add Component Pattern (similar to Tags)
```typescript
// client/src/features/skills/components/SkillQuickAdd.tsx
export function SkillQuickAdd({ category, onAdd }: Props) {
  const [value, setValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && value.trim()) {
      onAdd(value.trim());
      setValue('');
    }
  };

  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder="Add skill and press Enter"
    />
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Server-rendered forms | Client-side with TanStack Query | Phase 16 | Faster UX, better caching |
| Modal for all CRUD | Inline quick-add, inline/pill edit | Context decision | Faster workflows |

**Deprecated/outdated:**
- None - this is a net-new feature

## Open Questions

1. **Should skills be tied to a resume or user-wide?**
   - What we know: User model has skills relation per Prisma schema pattern
   - What's unclear: Whether skills should be per-resume or user-wide
   - Recommendation: User-wide (simpler, reuse across resumes)

2. **Drag reordering priority?**
   - What we know: Context mentions drag-to-reorder as feature
   - What's unclear: Is it MVP or can be deferred?
   - Recommendation: MVP without drag, add dnd-kit in follow-up

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Same patterns as existing phases
- Architecture: HIGH - Following established CRUD patterns
- Pitfalls: HIGH - Common patterns, well-understood

**Research date:** 2026-02-28
**Valid until:** 2026-03-30 (30 days for stable domain)
