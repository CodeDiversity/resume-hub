# Phase 62: Search & Filter - Research

**Researched:** 2026-03-08
**Domain:** Client-side search and filtering in React + MUI
**Confidence:** HIGH

## Summary

Phase 62 implements search and filter functionality for the Applications feature. Users can search by job title, search by company name, and filter by stage. The solution must work identically in both Kanban and List views.

**Primary recommendation:** Implement client-side filtering using React state in ApplicationsPage. Use MUI TextField with debounce for search input and MUI Select for stage filtering. Filter the applications array before passing to both Kanban and List components.

## User Constraints (from CONTEXT.md)

No CONTEXT.md exists for this phase - this is the first phase in the v3.3 roadmap. All decisions are open for research.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| APP-07 | User can search applications by job title | Client-side text filtering on `application.job.title` |
| APP-08 | User can search applications by company name | Client-side text filtering on `application.job.company` |
| APP-09 | User can filter applications by stage | MUI Select dropdown with stage options |
| APP-10 | Search and filter work in both Kanban and List views | Shared filter state applied before rendering either component |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Core framework used by project |
| MUI | 7.3.8 | UI components | TextField, Select, FormControl from @mui/material |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/material | 7.3.8 | TextField, Select, FormControl, InputLabel | Search input and stage filter dropdown |
| @mui/icons-material | 7.3.8 | Search icon | Search field icon |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| MUI TextField | Native HTML input | Less consistent styling, no built-in variants |
| MUI Select | Native HTML select | Worse mobile experience, no built-in theming |
| Server-side filtering | Client-side filtering | More API complexity, unnecessary for typical dataset size (< 100 apps) |

**Installation:**
```bash
# No additional packages needed - MUI already in project
```

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/applications/
├── components/
│   ├── ApplicationKanban.tsx    # Receives filtered applications
│   ├── ApplicationList.tsx     # Receives filtered applications
│   └── ApplicationFilterBar.tsx # NEW: Search + stage filter
├── applicationsApi.ts          # Existing RTK Query API
├── applicationsSlice.ts        # Add search/filter to state
└── ApplicationsPage.tsx       # Apply filters before rendering
```

### Pattern 1: Client-Side Filtering with Shared State
**What:** Filter applications in the parent page component using local React state, pass filtered array to both Kanban and List views.

**When to use:** When dataset is small (< 500 items) and instant feedback is desired.

**Example:**
```typescript
// In ApplicationsPage.tsx
const [searchQuery, setSearchQuery] = useState('');
const [stageFilter, setStageFilter] = useState<string>('');

const filteredApplications = applications.filter(app => {
  const matchesSearch = !searchQuery ||
    app.job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.job.company.toLowerCase().includes(searchQuery.toLowerCase());
  const matchesStage = !stageFilter || app.stage === stageFilter;
  return matchesSearch && matchesStage;
});

// Pass to both views
<ApplicationKanban applications={filteredApplications} ... />
<ApplicationList applications={filteredApplications} ... />
```

### Pattern 2: Debounced Search Input
**What:** Use debounce to prevent filtering on every keystroke, improving performance.

**When to use:** When search triggers expensive operations or causes UI jank.

**Example:**
```typescript
import { useState, useMemo } from 'react';
import TextField from '@mui/material/TextField';

const [searchInput, setSearchInput] = useState('');

// Simple approach: filter on render (sufficient for small datasets)
// For larger datasets, use useMemo with debounced value
const searchQuery = searchInput.trim().toLowerCase();
```

### Pattern 3: Stage Filter with "All" Option
**What:** Dropdown filter with stage options plus an "All Stages" option.

**When to use:** When filtering by enum-like categories.

**Example:**
```typescript
<Select
  value={stageFilter}
  onChange={(e) => setStageFilter(e.target.value)}
  displayEmpty
>
  <MenuItem value="">All Stages</MenuItem>
  {STAGES.map(stage => (
    <MenuItem key={stage} value={stage}>
      {stage.charAt(0) + stage.slice(1).toLowerCase()}
    </MenuItem>
  ))}
</Select>
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Text input with icon | Custom styled input | MUI TextField with InputAdornment | Built-in icon support, consistent theming |
| Stage dropdown | Native select | MUI Select | Better mobile, accessibility, theming |
| Stage colors | Hardcoded mapping | Reuse existing getStageColor function | Already exists in ApplicationList.tsx |

## Common Pitfalls

### Pitfall 1: Case-Sensitive Search
**What goes wrong:** Searching "engineer" doesn't find "Engineer"
**Why it happens:** Not converting both search query and data to lowercase
**How to avoid:** Use `.toLowerCase()` on both strings
**Warning signs:** Users report search not finding known entries

### Pitfall 2: Filter State Not Shared Between Views
**What goes wrong:** Search works in Kanban but not List, or vice versa
**Why it happens:** Each view maintains its own filter state
**How to avoid:** Lift filter state to parent page, pass filtered array to both
**Warning signs:** Different results in different views

### Pitfall 3: Empty Search Shows No Results
**What goes wrong:** Empty search field shows "no applications found"
**Why it happens:** Treating empty search string as a filter that must match
**How to avoid:** Check `!searchQuery` first and return true (matches all)
**Warning signs:** User sees empty state immediately on page load

### Pitfall 4: Stage Filter Clears on View Change
**What goes wrong:** User sets stage filter, switches to List view, filter resets
**Why it happens:** Filter state is local to the view toggle area
**How to avoid:** Keep filter state in page-level state, not in view toggle component

## Code Examples

### FilterBar Component Structure
```typescript
// Source: Based on MUI component patterns in codebase
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Box from '@mui/material/Box';
import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';

const STAGES = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'] as const;

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  stageFilter: string;
  onStageChange: (value: string) => void;
}

export function ApplicationFilterBar({
  searchQuery,
  onSearchChange,
  stageFilter,
  onStageChange,
}: FilterBarProps) {
  return (
    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
      <TextField
        size="small"
        placeholder="Search by title or company"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        sx={{ flex: 1, maxWidth: 300 }}
      />
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Stage</InputLabel>
        <Select
          value={stageFilter}
          label="Stage"
          onChange={(e) => onStageChange(e.target.value)}
        >
          <MenuItem value="">All Stages</MenuItem>
          {STAGES.map((stage) => (
            <MenuItem key={stage} value={stage}>
              {stage.charAt(0) + stage.slice(1).toLowerCase()}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}
```

### Filtering Logic
```typescript
// Source: Standard React pattern
const filteredApplications = applications.filter((app) => {
  // Search: matches title OR company (case-insensitive)
  const query = searchQuery.toLowerCase().trim();
  const matchesSearch = !query ||
    app.job.title.toLowerCase().includes(query) ||
    app.job.company.toLowerCase().includes(query);

  // Stage filter: matches selected stage OR no stage selected
  const matchesStage = !stageFilter || app.stage === stageFilter;

  return matchesSearch && matchesStage;
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Server-side filtering | Client-side filtering | Always | Simpler API, instant feedback |
| Single-field search | Combined title + company search | Phase 62 | More useful for users |
| Per-view filters | Shared filter state | Phase 62 | Consistent experience |

**Deprecated/outdated:**
- None - this is a new feature area

## Open Questions

1. **Should search support partial word matching?**
   - What we know: Current plan uses `.includes()` which supports partial matches
   - What's unclear: Performance with large datasets (100+ applications)
   - Recommendation: Start with `.includes()`, optimize to server-side if needed later

2. **Should filter state persist in URL?**
   - What we know: Not in requirements
   - What's unclear: User expectation for shareable filtered views
   - Recommendation: Keep simple for now, add URL sync in future enhancement if requested

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | vitest.config.ts (in client/) |
| Quick run command | `npm run test:run` |
| Full suite command | `npm run test:run` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| APP-07 | Search by job title | unit | `npm run test:run -- ApplicationFilterBar` | No - new file |
| APP-08 | Search by company name | unit | `npm run test:run -- ApplicationFilterBar` | No - new file |
| APP-09 | Filter by stage | unit | `npm run test:run -- ApplicationFilterBar` | No - new file |
| APP-10 | Works in both views | integration | `npm run test:run -- ApplicationsPage` | No - existing, needs update |

### Sampling Rate
- **Per task commit:** `npm run test:run` (all tests)
- **Per wave merge:** `npm run test:run` (full suite)
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/applications/components/__tests__/ApplicationFilterBar.test.tsx` - covers APP-07, APP-08, APP-09
- [ ] Update `client/src/features/applications/components/__tests__/ApplicationKanban.test.tsx` - add filter prop tests
- [ ] Update `client/src/pages/ApplicationsPage.tsx` - add filter state tests

## Sources

### Primary (HIGH confidence)
- MUI v7 Documentation - TextField, Select, FormControl components
- Existing codebase patterns in client/src/features/applications/

### Secondary (MEDIUM confidence)
- React documentation on useState and array filtering
- Project conventions from Phase 61 (Kanban/List implementation)

### Tertiary (LOW confidence)
- General search/filter best practices (standard patterns, no specific citation needed)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Using existing MUI and React patterns already in codebase
- Architecture: HIGH - Client-side filtering is proven pattern for this use case
- Pitfalls: HIGH - Common mistakes with clear prevention strategies

**Research date:** 2026-03-08
**Valid until:** 30 days (stable domain - React/MUI patterns well-established)
