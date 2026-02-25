---
phase: 07-navigation-breadcrumbs
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/components/common/BreadcrumbsNav.tsx
  - client/src/pages/JobDetailPage.tsx
  - client/src/pages/BuildResumePage.tsx
  - client/src/pages/EditBulletPage.tsx
  - client/src/App.tsx
autonomous: true
requirements:
  - NAV-01
  - NAV-02
  - NAV-03
  - NAV-04
user_setup: []

must_haves:
  truths:
    - User sees breadcrumbs on job detail page (/jobs/:id)
    - User sees breadcrumbs on resume builder page (/resumes/build)
    - User sees breadcrumbs on bullet edit page (/bullets/:id)
    - User can click breadcrumb links to navigate back to parent pages
  artifacts:
    - /client/src/components/common/BreadcrumbsNav.tsx (reusable component)
    - /client/src/pages/EditBulletPage.tsx (new page)
  key_links:
    - JobDetailPage uses BreadcrumbsNav with Dashboard > Jobs > Job Title
    - BuildResumePage uses BreadcrumbsNav with Dashboard > Resume Builder
    - EditBulletPage uses BreadcrumbsNav with Dashboard > Bullets > Edit Bullet
---

<objective>
Add breadcrumbs navigation to key pages (JobDetailPage, BuildResumePage, EditBulletPage) so users can navigate with context and understand their location in the app.
</objective>

<execution_context>
@/Users/michaelrobert/.claude/get-shit-done/workflows/execute-plan.md
</execution_context>

<context>
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/07-navigation-breadcrumbs/07-RESEARCH.md

Key patterns from research:
- Use MUI Breadcrumbs with React Router Link via `component={RouterLink}` prop
- Create reusable BreadcrumbsNav component accepting BreadcrumbItem[] array
- Each breadcrumb item has { label, to? } where to is optional for current page

From App.tsx (routing):
- /jobs/:id -> JobDetailPage
- /resumes/build -> BuildResumePage
- Need to add: /bullets/:id -> EditBulletPage (new route)

Current page imports needed:
- JobDetailPage uses: useParams, useNavigate from react-router-dom, useJob hook
- BuildResumePage uses: useSearchParams (already has navigate)
- AddBulletPage uses: useNavigate, BulletTemplateForm, BulletPreview
</context>

<tasks>

<task type="auto">
  <name>Task 1: Create reusable BreadcrumbsNav component</name>
  <files>client/src/components/common/BreadcrumbsNav.tsx</files>
  <action>
Create a reusable BreadcrumbsNav component at /client/src/components/common/BreadcrumbsNav.tsx:

```typescript
import { Link as RouterLink } from 'react-router-dom';
import { Breadcrumbs, Link, Typography, Skeleton } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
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

Export the component and BreadcrumbItem type from an index.ts in common/ if not already.
  </action>
  <verify>
File exists at /client/src/components/common/BreadcrumbsNav.tsx and contains BreadcrumbsNav component with BreadcrumbItem interface
  </verify>
  <done>BreadcrumbsNav component created with loading state, clickable links for parent pages, and Typography for current page</done>
</task>

<task type="auto">
  <name>Task 2: Add breadcrumbs to JobDetailPage and BuildResumePage</name>
  <files>client/src/pages/JobDetailPage.tsx, client/src/pages/BuildResumePage.tsx</files>
  <action>
Add breadcrumbs to JobDetailPage:

1. Import at top:
```typescript
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Breadcrumbs, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { BreadcrumbsNav, type BreadcrumbItem } from '../components/common/BreadcrumbsNav';
```

2. Add breadcrumbs before the Back button in the JSX (line ~95), replacing or adding above the existing content:
```tsx
<BreadcrumbsNav
  items={[
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Jobs', to: '/jobs' },
    { label: loading ? 'Loading...' : job?.title || 'Job Details' },
  ]}
  loading={loading}
/>
```

Add breadcrumbs to BuildResumePage:

1. Import at top:
```typescript
import { BreadcrumbsNav, type BreadcrumbItem } from '../components/common/BreadcrumbsNav';
```

2. Add breadcrumbs at the top of the Container (after line ~43), before the existing Box with Typography:
```tsx
<BreadcrumbsNav
  items={[
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Resume Builder' },
  ]}
/>
```
  </action>
  <verify>
JobDetailPage shows: Dashboard > Jobs > [Job Title]
BuildResumePage shows: Dashboard > Resume Builder
Both have working breadcrumb links (clickable parent items)
  </verify>
  <done>Breadcrumbs visible on JobDetailPage and BuildResumePage with correct hierarchy</done>
</task>

<task type="auto">
  <name>Task 3: Create EditBulletPage with breadcrumbs and add route</name>
  <files>client/src/pages/EditBulletPage.tsx, client/src/App.tsx</files>
  <action>
Create new EditBulletPage at /client/src/pages/EditBulletPage.tsx:

```typescript
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Alert,
  CircularProgress,
  TextField,
  Slider,
  Chip,
  Stack,
} from '@mui/material';
import { Breadcrumbs, Link } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Link as RouterLink } from 'react-router-dom';
import { useBullet, useUpdateBullet } from '../hooks/useBullets';
import type { Bullet } from '../services/bullets';

const TAG_OPTIONS = ['tech', 'domain', 'impact', 'seniority', 'leadership', 'communication'];

export function EditBulletPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { bullet, loading, error } = useBullet(id || '');
  const { update, loading: updating } = useUpdateBullet();

  const [text, setText] = useState('');
  const [strength, setStrength] = useState(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (bullet) {
      setText(bullet.text);
      setStrength(bullet.strength || 3);
      setSelectedTags(bullet.tags?.map((t) => t.name) || []);
    }
  }, [bullet]);

  const handleSave = async () => {
    if (!text.trim() || !bullet) return;

    const updated = await update(bullet.id, {
      text,
      strength,
      tags: selectedTags,
    });

    if (updated) {
      setSuccess(true);
      setTimeout(() => navigate('/bullets'), 1500);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    if (newTag.trim() && !selectedTags.includes(newTag.trim())) {
      setSelectedTags((prev) => [...prev, newTag.trim()]);
      setNewTag('');
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography mt={2}>Loading bullet...</Typography>
      </Container>
    );
  }

  if (error || !bullet) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error || 'Bullet not found'}</Alert>
        <Button onClick={() => navigate('/bullets')} sx={{ mt: 2 }}>
          Back to Library
        </Button>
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

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Bullet updated successfully! Redirecting to library...
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 1 }}>
          <TextField
            fullWidth
            label="Bullet Text"
            multiline
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g., Led a team of 5 engineers to deliver..."
            sx={{ mb: 3 }}
          />

          <Typography gutterBottom>Strength Rating: {strength}</Typography>
          <Slider
            value={strength}
            onChange={(_, value) => setStrength(value as number)}
            min={1}
            max={5}
            step={1}
            marks={[
              { value: 1, label: '1' },
              { value: 2, label: '2' },
              { value: 3, label: '3' },
              { value: 4, label: '4' },
              { value: 5, label: '5' },
            ]}
            sx={{ mb: 3 }}
          />

          <Typography gutterBottom>Tags</Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
            {TAG_OPTIONS.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                onClick={() => toggleTag(tag)}
                color={selectedTags.includes(tag) ? 'primary' : 'default'}
                variant={selectedTags.includes(tag) ? 'filled' : 'outlined'}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Stack>

          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <TextField
              size="small"
              label="Custom tag"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTag())}
            />
            <Button variant="outlined" onClick={addCustomTag} disabled={!newTag.trim()}>
              Add
            </Button>
          </Box>

          {selectedTags.length > 0 && (
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
              {selectedTags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => toggleTag(tag)}
                  size="small"
                />
              ))}
            </Stack>
          )}
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" gutterBottom>Preview</Typography>
          <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
            <Typography>{text || 'Your bullet will appear here...'}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Strength: {strength}/5
            </Typography>
          </Paper>
        </Box>
      </Box>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant="outlined" onClick={() => navigate('/bullets')}>
          Cancel
        </Button>
        <Button
          variant="contained"
          size="large"
          onClick={handleSave}
          disabled={updating || !text.trim()}
        >
          {updating ? 'Saving...' : 'Save Changes'}
        </Button>
      </Box>
    </Container>
  );
}

export default EditBulletPage;
```

Add the import and route to App.tsx:

1. Add import:
```typescript
import EditBulletPage from './pages/EditBulletPage';
```

2. Add route after /bullets/add route:
```tsx
<Route
  path="/bullets/:id"
  element={
    <ProtectedRoute>
      <EditBulletPage />
    </ProtectedRoute>
  }
/>
```
  </action>
  <verify>
- EditBulletPage loads at /bullets/:id when navigated
- Breadcrumbs show: Dashboard > Bullets > Edit Bullet
- Clicking Dashboard navigates to /dashboard
- Clicking Bullets navigates to /bullets
- Form loads existing bullet data and can update it
  </verify>
  <done>EditBulletPage created with breadcrumbs, route added to App.tsx</done>
</task>

</tasks>

<verification>
Run the app and verify:
1. Navigate to /jobs/:id - should see breadcrumbs: Dashboard > Jobs > [Job Title]
2. Navigate to /resumes/build - should see breadcrumbs: Dashboard > Resume Builder
3. Navigate to /bullets/:id - should see breadcrumbs: Dashboard > Bullets > Edit Bullet
4. Click on Dashboard in any breadcrumb - should navigate to /dashboard
5. Click on Jobs in job detail breadcrumb - should navigate to /jobs
6. Click on Bullets in edit bullet breadcrumb - should navigate to /bullets
</verification>

<success_criteria>
- All 4 navigation requirements (NAV-01, NAV-02, NAV-03, NAV-04) are implemented
- Breadcrumbs display current page name and parent hierarchy
- All breadcrumb links are clickable and navigate correctly
- No console errors on any of the three pages
</success_criteria>

<output>
After completion, create `.planning/phases/07-navigation-breadcrumbs/07-01-SUMMARY.md`
</output>
