# Phase 7: Navigation & Breadcrumbs - Research

**Researched:** 2026-02-25
**Domain:** MUI Breadcrumbs + React Router integration
**Confidence:** HIGH

## Summary

This phase implements breadcrumbs to improve user navigation context. The project uses React 19.2.0 with MUI 7.3.8 and React Router 7.13.0. MUI provides a native Breadcrumbs component that integrates with React Router via the `component` prop. The existing codebase uses `useNavigate` for navigation; breadcrumbs will combine MUI Link with React Router's Link component for clickable navigation.

**Primary recommendation:** Create a reusable Breadcrumbs component in `/client/src/components/common/` and add it to the three target pages (JobDetailPage, BuildResumePage, and a new EditBulletPage for `/bullets/:id`).

---

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| NAV-01 | User can see breadcrumbs on job detail page (/jobs/:id) | MUI Breadcrumbs + React Router Link integration |
| NAV-02 | User can see breadcrumbs on resume builder page (/resumes/build) | MUI Breadcrumbs + React Router Link integration |
| NAV-03 | User can see breadcrumbs on bullet edit page (/bullets/:id) | MUI Breadcrumbs + React Router Link integration (requires creating EditBulletPage) |
| NAV-04 | User can navigate back using breadcrumb links | MUI Link with component={RouterLink} prop |

</phase_requirements>

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | Core framework | Current stable |
| @mui/material | 7.3.8 | UI components | Already installed, includes Breadcrumbs component |
| react-router-dom | 7.13.0 | Routing | Already installed, Link component for breadcrumbs |
| @mui/icons-material | 7.3.8 | Icons | Already installed, for optional breadcrumb icons |

### No Additional Installation Required

All required components (Breadcrumbs, Link) are already available in the installed packages.

---

## Architecture Patterns

### Recommended Project Structure

```
client/src/
├── components/
│   ├── common/
│   │   ├── BreadcrumbsNav.tsx      # NEW - Reusable breadcrumbs component
│   │   └── ...
│   └── ...
├── pages/
│   ├── JobDetailPage.tsx           # MODIFY - Add breadcrumbs
│   ├── BuildResumePage.tsx         # MODIFY - Add breadcrumbs
│   └── EditBulletPage.tsx          # NEW - Create for /bullets/:id route
```

### Pattern 1: MUI Breadcrumbs with React Router Link

**What:** Combine MUI Breadcrumbs and Link components with React Router's Link for clickable navigation

**When to use:** Any page that needs breadcrumb navigation showing hierarchy

**Example:**

```typescript
import { Link as RouterLink } from 'react-router-dom';
import { Breadcrumbs, Link, Typography } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

// Basic breadcrumb with links
<Breadcrumbs
  separator={<NavigateNextIcon fontSize="small" />}
  aria-label="breadcrumb"
>
  <Link
    component={RouterLink}
    to="/jobs"
    underline="hover"
    color="inherit"
  >
    Jobs
  </Link>
  <Typography color="text.primary">Software Engineer at Google</Typography>
</Breadcrumbs>
```

**Key integration point:** The `component={RouterLink}` prop tells MUI Link to use React Router's navigation instead of a standard `<a>` tag.

### Pattern 2: Reusable BreadcrumbsNav Component

**What:** A configurable breadcrumb component that accepts breadcrumb items

**When to use:** Standard pattern for consistent breadcrumb styling across pages

**Example:**

```typescript
// /client/src/components/common/BreadcrumbsNav.tsx
import { Link as RouterLink } from 'react-router-dom';
import { Breadcrumbs, Link, Typography, Skeleton } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

export interface BreadcrumbItem {
  label: string;
  to?: string;  // If undefined, this is the current page (no link)
}

interface BreadcrumbsNavProps {
  items: BreadcrumbItem[];
  loading?: boolean;
}

export function BreadcrumbsNav({ items, loading }: BreadcrumbsNavProps) {
  if (loading) {
    return <Skeleton variant="text" width={200} />;
  }

  return (
    <Breadcrumbs
      separator={<NavigateNextIcon fontSize="small" />}
      aria-label="breadcrumb"
      sx={{ mb: 2 }}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        if (isLast || !item.to) {
          return (
            <Typography
              key={item.label}
              color="text.primary"
              variant="body2"
            >
              {item.label}
            </Typography>
          );
        }

        return (
          <Link
            key={item.label}
            component={RouterLink}
            to={item.to}
            underline="hover"
            color="inherit"
            variant="body2"
          >
            {item.label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
}
```

### Pattern 3: Page-Specific Breadcrumb Configuration

**What:** Define breadcrumb hierarchy for each page

**When to use:** When implementing breadcrumbs on specific pages

**JobDetailPage breadcrumbs:**
```typescript
const breadcrumbs = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Jobs', to: '/jobs' },
  { label: job?.title || 'Job Details' },  // Current page - no link
];
```

**BuildResumePage breadcrumbs:**
```typescript
const breadcrumbs = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Resume Builder' },  // Current page - no link
];
```

**EditBulletPage breadcrumbs:**
```typescript
const breadcrumbs = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Bullets', to: '/bullets' },
  { label: bullet?.action || 'Edit Bullet' },  // Current page - no link
];
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Breadcrumb navigation | Custom div/span implementation | MUI Breadcrumbs | Consistent with design system, accessible, tested |
| Link styling | Custom CSS for links | MUI Link component | Consistent styling, hover states, accessibility |
| Route-aware breadcrumbs | Manual route parsing | Page-specific configuration | Simpler, more maintainable |

**Key insight:** MUI Breadcrumbs with React Router integration is a well-established pattern. Using MUI Link with `component={RouterLink}` ensures proper SPA navigation without page reloads.

---

## Common Pitfalls

### Pitfall 1: Missing `component={RouterLink}` Prop

**What goes wrong:** Breadcrumb links cause full page refresh instead of SPA navigation

**Why it happens:** Using MUI Link without specifying React Router Link component

**How to avoid:** Always use `<Link component={RouterLink} to="...">`

**Warning signs:** Page flashes/reloads when clicking breadcrumb link

### Pitfall 2: Incorrect Breadcrumb Hierarchy

**What goes wrong:** Breadcrumbs don't show correct navigation path

**Why it happens:** Not following actual navigation hierarchy (e.g., skipping intermediate pages)

**How to avoid:** Match breadcrumbs to actual navigation flow:
- JobDetailPage: Dashboard > Jobs > Job Title
- BuildResumePage: Dashboard > Resume Builder
- EditBulletPage: Dashboard > Bullets > Bullet

**Warning signs:** User confusion about location in app

### Pitfall 3: Hardcoded Labels Without Dynamic Data

**What goes wrong:** Breadcrumbs show generic text instead of actual item names (e.g., "Job Details" instead of "Software Engineer at Google")

**Why it happens:** Not using actual data from useJob/useBullet hooks

**How to avoid:** Fetch data and use job.title or bullet.action as breadcrumb label

**Warning signs:** Generic labels that don't provide context

### Pitfall 4: Forgetting Loading State

**What goes wrong:** Breadcrumb shows nothing or crashes while data is loading

**Why it happens:** Trying to access job.title before data loads

**How to avoid:** Show loading state (Skeleton) or handle loading check before rendering breadcrumbs

**Warning signs:** Error or undefined labels during initial load

---

## Code Examples

### Adding Breadcrumbs to JobDetailPage

```typescript
import { useParams } from 'react-router-dom';
import { Box, Typography, Paper, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Link as RouterLink } from 'react-router-dom';
import { Breadcrumbs, Link } from '@mui/material';
import { useJob } from '../hooks/useJobs';

// Inside JobDetailPage component
const { id } = useParams<{ id: string }>();
const { job, loading } = useJob(id || '');

return (
  <Box sx={{ p: 3, maxWidth: 900, mx: 'auto' }}>
    {/* Breadcrumbs */}
    <Breadcrumbs
      separator={<NavigateNextIcon fontSize="small" />}
      aria-label="breadcrumb"
      sx={{ mb: 2 }}
    >
      <Link
        component={RouterLink}
        to="/dashboard"
        underline="hover"
        color="inherit"
      >
        Dashboard
      </Link>
      <Link
        component={RouterLink}
        to="/jobs"
        underline="hover"
        color="inherit"
      >
        Jobs
      </Link>
      <Typography color="text.primary">
        {loading ? 'Loading...' : job?.title || 'Job Details'}
      </Typography>
    </Breadcrumbs>

    {/* Existing content */}
    <Button
      startIcon={<ArrowBackIcon />}
      onClick={() => navigate('/jobs')}
      variant="text"
    >
      Back
    </Button>
    {/* ... */}
  </Box>
);
```

### Adding Breadcrumbs to BuildResumePage

```typescript
import { Breadcrumbs, Link, Typography } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Link as RouterLink } from 'react-router-dom';

// Inside BuildResumePage component
return (
  <Container maxWidth="lg" sx={{ py: 4 }}>
    {/* Breadcrumbs */}
    <Breadcrumbs
      separator={<NavigateNextIcon fontSize="small" />}
      aria-label="breadcrumb"
      sx={{ mb: 2 }}
    >
      <Link
        component={RouterLink}
        to="/dashboard"
        underline="hover"
        color="inherit"
      >
        Dashboard
      </Link>
      <Typography color="text.primary">Resume Builder</Typography>
    </Breadcrumbs>

    {/* Existing content */}
    <Box sx={{ mb: 3 }}>
      <Typography variant="h4" component="h1">
        Build Resume
      </Typography>
    </Box>
    {/* ... */}
  </Container>
);
```

### Creating EditBulletPage with Breadcrumbs

```typescript
// New file: /client/src/pages/EditBulletPage.tsx
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Button, Alert, CircularProgress } from '@mui/material';
import { Breadcrumbs, Link } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Link as RouterLink } from 'react-router-dom';
import { BulletTemplateForm } from '../components/bullets/BulletTemplateForm';
import { BulletPreview } from '../components/bullets/BulletPreview';
import { useBullet, useUpdateBullet } from '../hooks/useBullets';

export function EditBulletPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { bullet, loading, error } = useBullet(id || '');
  const { update, loading: updating } = useUpdateBullet();

  const [action, setAction] = useState('');
  const [result, setResult] = useState('');
  const [metrics, setMetrics] = useState('');
  const [tags, setTags] = useState('');
  const [success, setSuccess] = useState(false);

  // Set form values when bullet loads
  useState(() => {
    if (bullet) {
      setAction(bullet.action);
      setResult(bullet.result);
      setMetrics(bullet.metrics || '');
      setTags(bullet.tags?.join(', ') || '');
    }
  });

  const handleSave = async () => {
    if (!bullet) return;
    const updated = await update(bullet.id, {
      action,
      result,
      metrics: metrics || undefined,
      tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : undefined,
    });
    if (updated) {
      setSuccess(true);
      setTimeout(() => navigate('/bullets'), 1500);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !bullet) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error || 'Bullet not found'}</Alert>
        <Button onClick={() => navigate('/bullets')}>Back to Library</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        aria-label="breadcrumb"
        sx={{ mb: 2 }}
      >
        <Link component={RouterLink} to="/dashboard" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Link component={RouterLink} to="/bullets" underline="hover" color="inherit">
          Bullets
        </Link>
        <Typography color="text.primary">Edit Bullet</Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Edit Bullet</Typography>
        <Button variant="outlined" onClick={() => navigate('/bullets')}>
          Back to Library
        </Button>
      </Box>

      {/* Form and preview... */}
    </Container>
  );
}

export default EditBulletPage;
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No navigation context | Breadcrumbs showing hierarchy | This phase | Users know where they are |
| Back button only | Clickable breadcrumb links | This phase | Faster navigation |
| Hard to navigate up | Click parent in breadcrumbs | This phase | Better UX |

**No deprecation concerns:** MUI Breadcrumbs and React Router Link integration is a stable, well-established pattern.

---

## Open Questions

1. **Should breadcrumbs include icons?**
   - What we know: MUI Breadcrumbs supports icons via the separator prop or adding icons to each link
   - What's unclear: Whether icons add value or visual noise
   - Recommendation: Use simple text for v1.1, can add icons later if needed

2. **Should EditBulletPage share a component with AddBulletPage?**
   - What we know: Both pages have similar form structure
   - What's unclear: Whether the differences (edit vs add) warrant separate components
   - Recommendation: Create a separate EditBulletPage for clarity and to match the /bullets/:id route requirement

---

## Validation Architecture

*Note: workflow.verifier is enabled in config. Test infrastructure exists in project.*

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | vitest.config.ts (in client/) |
| Quick run command | `npm run test:run` |
| Full suite command | `npm run test:run` |

### Phase Requirements Test Map

| Req ID | Behavior | Test Type | Automated Command |
|--------|----------|-----------|-------------------|
| NAV-01 | Breadcrumbs visible on JobDetailPage | Visual/Unit | Test Breadcrumbs component renders with correct items |
| NAV-02 | Breadcrumbs visible on BuildResumePage | Visual/Unit | Test Breadcrumbs component renders with correct items |
| NAV-03 | Breadcrumbs visible on EditBulletPage | Visual/Unit | Test Breadcrumbs component renders with correct items |
| NAV-04 | Clicking breadcrumb navigates to parent | Unit | Test Link component uses RouterLink |

### Test Locations

Existing test infrastructure:
- `/client/src/components/bullets/__tests__/BulletLibrary.test.tsx` - Already exists
- Create: `/client/src/components/common/__tests__/BreadcrumbsNav.test.tsx`

### Wave 0 Gaps

- [ ] Create `/client/src/components/common/BreadcrumbsNav.tsx` - Reusable breadcrumbs component
- [ ] Create `/client/src/pages/EditBulletPage.tsx` - New page for /bullets/:id
- [ ] Add route in `App.tsx` for `/bullets/:id`
- [ ] Modify `JobDetailPage.tsx` - Add breadcrumbs
- [ ] Modify `BuildResumePage.tsx` - Add breadcrumbs
- [ ] Create `/client/src/components/common/__tests__/BreadcrumbsNav.test.tsx` - Test component

---

## Sources

### Primary (HIGH confidence)
- MUI Material v7 Breadcrumbs component - /client/node_modules/@mui/material/Breadcrumbs/Breadcrumbs.d.ts
- MUI Material v7 Link component - /client/node_modules/@mui/material/Link/Link.d.ts
- React Router DOM v7 - /client/node_modules/react-router-dom/package.json

### Secondary (MEDIUM confidence)
- Existing codebase patterns - /client/src/App.tsx for routing structure
- Phase 6 Research - /client/src/pages/JobDetailPage.tsx for existing page patterns

### Tertiary (LOW confidence)
- N/A - Sufficient authoritative sources available

---

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - All required components already installed
- Architecture: HIGH - Standard MUI + React Router integration pattern
- Pitfalls: MEDIUM - Known patterns but specific edge cases may arise during implementation

**Research date:** 2026-02-25
**Valid until:** 2026-03-25 (30 days - stable domain)
