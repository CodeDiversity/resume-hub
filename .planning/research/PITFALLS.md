# Pitfalls Research

**Domain:** Resume Builders and Job Application Trackers
**Researched:** 2026-02-22
**Confidence:** MEDIUM (domain expertise, tool limitations prevented live verification)

---

## Domain-Level Critical Pitfalls

### Pitfall 1: ATS Incompatibility

**What goes wrong:**
Resumes look perfect in the builder but fail to parse correctly when uploaded to Applicant Tracking Systems (ATS). Text gets scrambled, sections get misaligned, keywords are lost. Users spend hours creating a resume that gets filtered out before a human ever sees it.

**Why it happens:**
Developers prioritize visual appeal and modern design over ATS parsing compatibility. Complex layouts, tables, graphics, columns, and custom fonts all break ATS parsing. The builder produces beautiful PDFs that are essentially unreadable toATS software used by 90% of Fortune 500 companies.

**How to avoid:**
- Build ATS-friendly templates as the default option
- Include an "ATS Preview" mode that shows how the resume will look when parsed
- Test exports against common ATS parsers (Greenhouse, Lever, Workday)
- Provide guidance on which elements break ATS parsing (tables, text boxes, headers/footers with graphics)
- Consider offering two export modes: "Visual" (for direct human review) and "ATS-Optimized" (simple text flow)

**Warning signs:**
- Users report poor interview-to-application ratios
- No visibility into how resumes perform in ATS
- Templates use multi-column layouts or complex formatting
- No plain-text or "raw" resume preview available

**Phase to address:**
Core Feature Development (Phase 1) — ATS compatibility should be foundational, not an afterthought.

---

### Pitfall 2: One-Size-Fits-All Resume Generation

**What goes wrong:**
Users create one "master resume" and apply it to every job. The resume either undersells their relevant experience or gets filtered out for missing keywords. No way to easily tailor content for each application.

**Why it happens:**
Building a custom resume from scratch for each application is time-consuming. Most builders make it easier to create one generic resume than to efficiently customize for different roles. The friction prevents users from tailoring, which is critical for passing ATS keyword matching.

**How to avoid:**
- Design a bullet library system that allows tagging and categorization of accomplishments
- Build a "tailoring assistant" that highlights which bullets match the job description keywords
- Create resume "templates" that can be quickly swapped (e.g., "Engineer version," "PM version")
- Implement a "JD Parser" that extracts keywords from job descriptions and shows coverage score
- Allow users to create multiple resume versions stored in the system

**Warning signs:**
- Users maintain resumes outside the tool
- No job description integration
- No keyword matching or coverage scoring
- Export produces final documents with no branching/versions

**Phase to address:**
Core Feature Development (Phase 1) — Resume tailoring is the core value proposition for Resume Hub.

---

### Pitfall 3: Poor Application Outcome Tracking

**What goes wrong:**
Users track that they applied to jobs but have no visibility into what worked and what didn't. They can't identify patterns in successful applications, can't measure resume effectiveness, and can't iterate on their approach.

**Why it happens:**
Job trackers focus on pipeline stages (applied → screen → interview → offer) but miss the analytical layer. Tracking outcomes without capturing the resume version used, the match score, and the company details makes the data useless for improvement. Users end up with a list of applications but no insights.

**How to avoid:**
- Link every application to a specific resume version
- Track ATS match scores or keyword coverage at time of application
- Capture company metadata (industry, size, role type)
- Build analytics showing: response rates by resume version, conversion rates by keyword density, success patterns by company type
- Enable A/B testing of resume versions

**Warning signs:**
- Tracker only has stages with no metadata about what was sent
- No way to associate resume version with application
- No analytics dashboard or insights
- Users can't answer "which resume worked best?"

**Phase to address:**
Core Feature Development (Phase 1) — Data-driven improvement is the core value; analytics must be built into the tracking system from the start.

---

### Pitfall 4: Resume Data Lock-in

**What goes wrong:**
Users invest time building content in the platform but can't easily export their data or move to another tool. Bullets, resume versions, and tracking data are trapped in the platform.

**Why it happens:**
Vendors want to create lock-in through proprietary formats. Resume content gets stored in weird formats, export options are limited, and users feel trapped. This is especially problematic for resume data which users want to maintain long-term.

**How to avoid:**
- Use open, portable formats for all user data (JSON, standard PDF)
- Provide bulk export of all user content
- Offer standard formats that import into other tools
- Never use proprietary file formats for resume content
- Make data portability a core feature, not an afterthought

**Warning signs:**
- No export function or limited export options
- Proprietary format only (e.g., ".resumebuilder" files)
- Export doesn't include all content (e.g., only final PDFs, not source bullets)
- No API or data access

**Phase to address:**
Architecture & Data Design (Phase 1) — Data portability should be architected in from day one.

---

### Pitfall 5: Template Uniformity

**What goes wrong:**
All resumes built with the tool look the same. Users recognize the "tool signature" on other candidates' resumes. Recruiters see the same format repeatedly, reducing differentiation.

**Why it happens:**
Template builders optimize for ease-of-use and consistency rather than variety. Users have limited options, so they all converge on similar designs. This reduces the candidate's ability to stand out.

**How to avoid:**
- Offer template categories by industry/role (tech, creative, finance)
- Provide enough template variety that users can choose distinct approaches
- Allow meaningful customization (colors, fonts, layout variations)
- Consider "designed by" or watermark-free approach
- Include both modern/creative and traditional/conservative options

**Warning signs:**
- Users complain all resumes "look the same"
- Limited template options
- No industry/role-specific templates
- No customization beyond swapping content

**Phase to address:**
Feature Research (Phase 1) — Template variety should be researched during MVP development.

---

### Pitfall 6: Missing Job Description Integration

**What goes wrong:**
The resume builder and job tracker operate in silos. Users manually copy-paste job descriptions, can't extract keywords, and have no way to measure resume-to-JD fit.

**Why it happens:**
These are often built as separate features or even separate products. Integration requires parsing unstructured job descriptions, which is technically challenging. Many tools avoid this complexity.

**How to avoid:**
- Build JD parsing that extracts key requirements, skills, and keywords
- Show "match score" between resume and job description
- Highlight missing keywords that should be incorporated
- Store JDs linked to applications for future reference
- Surface which resume bullets match which JD requirements

**Warning signs:**
- No ability to paste or import job descriptions
- No keyword extraction from JDs
- No match/coverage scoring
- Resume building is completely separate from job tracking

**Phase to address:**
Core Feature Development (Phase 1) — JD integration is central to the "tailoring" value proposition.

---

# V1.1 UX Improvements Pitfalls

**Domain:** React + MUI SaaS UX Improvements (Onboarding, Navigation, Loading States, Form Validation)
**Researched:** 2026-02-25
**Confidence:** MEDIUM

*Note: Web search was unavailable. Findings based on established React/MUI patterns, common SaaS UX pitfalls, and analysis of current codebase state (Resume Hub v1.0).*

---

## Critical UX Pitfalls

### Pitfall 1: Onboarding Without Progressive Disclosure

**What goes wrong:**
Users land on the dashboard and see a blank "More features coming soon" message with no guidance on how to start. This creates confusion and abandonment - users do not know their first action.

**Why it happens:**
- Dashboard was built as a placeholder during MVP
- No user research was conducted to determine first-use experience
- Onboarding is treated as an afterthought

**How to avoid:**
- Implement a state-based onboarding flow that checks if user has completed key setup steps
- Create a "Get Started" checklist visible on first login:
  1. Add your first bullet point
  2. Add your first job/company
  3. Create your first resume
- Use MUI Stepper component for guided first-time setup across multiple pages

**Warning signs:**
- Dashboard shows generic welcome message
- No way to measure onboarding completion rate
- Users stuck at empty state without call-to-action

**Phase to address:**
- Onboarding flow implementation phase (v1.1)

---

### Pitfall 2: Navigation Without Context (Missing Breadcrumbs)

**What goes wrong:**
Users navigate to `/jobs/123/parse` with no understanding of where they are in the app hierarchy. No breadcrumbs means users cannot easily backtrack, and deep links feel disconnected.

**Why it happens:**
- Routes were added ad-hoc without navigation hierarchy consideration
- MUI AppBar is minimal (just logo + logout)
- No Breadcrumbs component implemented

**How to avoid:**
- Add MUI Breadcrumbs to all protected pages:
  ```tsx
  <Breadcrumbs>
    <Link underline="hover" color="inherit" href="/dashboard">Dashboard</Link>
    <Link underline="hover" color="inherit" href="/jobs">Jobs</Link>
    <Typography color="text.primary">Parse JD</Typography>
  </Breadcrumbs>
  ```
- Create a Layout component that wraps all protected routes with consistent navigation
- Include current page title in AppBar

**Warning signs:**
- Users cannot navigate back without using browser back button
- No indication of current location in app hierarchy
- Deep URLs feel "lost"

**Phase to address:**
- Navigation structure phase (v1.1)

---

### Pitfall 3: Loading States Without Skeleton Screens

**What goes wrong:**
When navigating between pages, users see a blank screen or abrupt content jump. Data fetches show no feedback until complete, then content "pops" in. This feels unprofessional and can cause users to think the app is broken.

**Why it happens:**
- Hooks return loading=true but components don't display loading UI
- No Suspense boundaries implemented
- Each page handles loading differently (some not at all)

**How to avoid:**
- Create a reusable LoadingSkeleton component using MUI Skeleton
- Wrap each page content area:
  ```tsx
  {loading ? (
    <Skeleton variant="rectangular" height={200} />
  ) : (
    <ContentComponent data={data} />
  )}
  ```
- Add Suspense with fallback to route definitions
- Show loading states for:
  - Initial page load
  - Data refetches
  - Form submissions
  - Navigation transitions

**Warning signs:**
- Content "jumps" when data loads
- No loading indicator during API calls
- Users click multiple times thinking action didn't register

**Phase to address:**
- Loading states phase (v1.1)

---

### Pitfall 4: Form Validation Only on Server

**What goes wrong:**
Forms rely entirely on server-side validation. Users submit invalid data, wait for server response, then see error. This creates poor UX - slow feedback loop, unnecessary network requests, server load from invalid submissions.

**Why it happens:**
- LoginForm has no client-side validation (no email format check, no password requirements)
- Server validation was faster to implement during MVP
- No validation library integrated (zod, yup, react-hook-form)

**How to avoid:**
- Integrate a validation library (recommend Zod + react-hook-form for TypeScript):
  ```tsx
  const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
  });
  ```
- Show validation errors inline with MUI TextField using `error` and `helperText` props
- Validate on blur (not on every keystroke) to reduce annoyance
- Still keep server validation as fallback

**Warning signs:**
- Forms submit and wait for server response
- Error messages come as generic "bad request"
- No field-level error indicators (red border, helper text)

**Phase to address:**
- Form validation phase (v1.1)

---

### Pitfall 5: Empty States Without Call-to-Action

**What goes wrong:**
When bullet library, job list, or application tracker is empty, users see a blank page with no guidance. They don't know how to add their first item or if the feature is even functional.

**Why it happens:**
- Empty arrays render as blank content
- No EmptyState component created
- Focus was on data display, not data absence

**How to avoid:**
- Create reusable EmptyState component with:
  - Icon (MUI Inbox or custom)
  - Descriptive message
  - Primary action button
- Apply to all list views:
  ```tsx
  {bullets.length === 0 ? (
    <EmptyState
      icon={<AddCircleIcon />}
      title="No bullets yet"
      description="Add your first accomplishment bullet to get started"
      actionLabel="Add Bullet"
      onAction={() => navigate('/bullets/add')}
    />
  ) : (
    <BulletList bullets={bullets} />
  )}
  ```

**Warning signs:**
- List pages are blank when empty
- No "Add first item" guidance
- Users ask "how do I use this?"

**Phase to address:**
- Loading/empty states phase (v1.1)

---

### Pitfall 6: No Error Boundaries

**What goes wrong:**
A single component error crashes the entire app. Users see a white screen with no recovery option. The entire app becomes unusable until a full refresh.

**Why it happens:**
- No ErrorBoundary component implemented
- React 18+ doesn't have default error boundary
- Uncaught errors propagate to root

**How to avoid:**
- Create ErrorBoundary wrapper:
  ```tsx
  class ErrorBoundary extends React.Component {
    state = { hasError: false, error: null };
    static getDerivedStateFromError(error) {
      return { hasError: true, error };
    }
    render() {
      if (this.state.hasError) {
        return <ErrorFallback error={this.state.error} />;
      }
      return this.props.children;
    }
  }
  ```
- Wrap each route section with ErrorBoundary
- Show user-friendly error with "Go Home" and "Retry" buttons
- Log errors to monitoring service (Sentry, etc.)

**Warning signs:**
- Any JS error shows white screen
- No way to recover without page refresh
- Errors are not logged anywhere

**Phase to address:**
- Loading/error states phase (v1.1)

---

## Technical Debt Patterns (V1.1)

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Skip client-side validation | Faster to implement | Poor UX, server load | Never - always add client validation |
| Use basic loading spinner everywhere | Simple code | Inconsistent, feels cheap | Only during initial prototyping |
| Hardcode navigation links | Quick route setup | Breaking changes when routes change | Only in throwaway code |
| Skip empty states | Not visible during dev | Users confused on first use | Never - empty states are table stakes |
| No error boundaries | Avoid React complexity | Entire app crashes | Never - error boundaries are essential |

---

## Integration Gotchas (V1.1)

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| MUI + React Router | Using `<a>` tags instead of `<Link>` for internal navigation | Use `import { Link } from '@mui/material'` or `import { Link } from 'react-router-dom'` |
| Form validation + API | Validating on submit only | Validate on blur for immediate feedback, re-validate on submit |
| Loading states + Suspense | Not handling Suspense fallback | Wrap async routes with Suspense, show skeleton as fallback |
| ProtectedRoute + Auth | Not handling auth state loading | Show loading while checking auth, prevent flash of protected content |
| Navigation + Deep linking | No fallback for invalid routes | `*` catch-all route with helpful redirect |

---

## Performance Traps (V1.1)

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Re-fetching data on every navigation | Slow page transitions | Use React Query or implement proper caching in hooks | At 10+ pages with data |
| Large bundle from MUI icons | Slow initial load | Use tree-shaking, import only needed icons | At 50+ icons imported |
| Not memoizing Skeleton props | Skeleton animations stutter | Use `React.memo` on skeleton components | On low-end devices |
| Validation regex on every keystroke | Input lag | Validate on blur, debounce on submit | Long forms with complex validation |

---

## Security Mistakes (V1.1)

| Mistake | Risk | Prevention |
|---------|------|------------|
| Storing tokens in localStorage (less secure) | XSS can steal tokens | Use httpOnly cookies for auth tokens |
| No CSRF protection on form submissions | Cross-site request forgery | Implement CSRF tokens |
| Exposing detailed validation errors | Information disclosure | Return generic errors to client, log details server-side |
| No rate limiting on auth endpoints | Brute force attacks | Implement rate limiting on server |

---

## "Looks Done But Isn't" Checklist (V1.1)

- [ ] **Onboarding:** Landing shows dashboard with no guidance - verify "Get Started" checklist exists
- [ ] **Navigation:** Routes exist but no breadcrumbs - verify Breadcrumbs on all protected pages
- [ ] **Loading:** Data hooks exist but no skeleton UI - verify LoadingSkeleton on each page
- [ ] **Forms:** Submit works but no inline validation - verify zod/react-hook-form integration
- [ ] **Empty states:** Lists render but empty = blank - verify EmptyState component on all lists
- [ ] **Error handling:** Components exist but no ErrorBoundary - verify error boundary wraps routes
- [ ] **Navigation:** Links exist but use `<a>` instead of Link - verify react-router Link used

---

## Recovery Strategies (V1.1)

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| No onboarding | MEDIUM | Create Welcome/Onboarding component, detect first-login, guide to first action |
| Missing breadcrumbs | LOW | Add Breadcrumbs to Layout, wire up all route paths |
| No skeleton loading | MEDIUM | Create LoadingSkeleton, replace all ternary loading checks |
| Missing form validation | LOW | Add zod schema, wire to react-hook-form, show helperText errors |
| No empty states | LOW | Create EmptyState component, apply to BulletLibrary, Jobs, Applications |
| No error boundaries | MEDIUM | Create ErrorBoundary, wrap Routes, add error reporting |

---

## Pitfall-to-Phase Mapping (V1.1)

How each v1.1 phase should address these pitfalls:

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| No onboarding flow | Onboarding phase | First-login user sees checklist, not empty dashboard |
| Missing breadcrumbs | Navigation phase | All protected pages show Breadcrumbs |
| No skeleton loading | Loading states phase | Pages show skeleton while fetching, no blank screens |
| No client-side validation | Form validation phase | Forms validate on blur, show inline errors |
| No empty states | Loading states phase | Empty lists show EmptyState with CTA |
| No error boundaries | Loading states phase | JS errors show fallback UI, app doesn't crash |

---

# V1.2 Navigation Pitfalls

**Domain:** React persistent navigation (AppBar/Sidebar)
**Researched:** 2026-02-26
**Confidence:** HIGH

*Project context: Vite + React 19 + MUI v7 + React Router v6. Adding persistent navigation bar to existing app that currently has AppBar only on Dashboard page.*

---

## Critical Navigation Pitfalls

### Pitfall 1: Navigation Component Inside Page Components

**What goes wrong:**
Navigation only appears on certain pages (e.g., Dashboard) but disappears when navigating to other routes. Users lose ability to navigate between sections.

**Why it happens:**
Developers add `<AppBar>` inside individual page components instead of at the app root level. Each page mounts its own navigation, which unmounts when routes change.

**How to avoid:**
Place navigation component in `App.tsx` outside the `<Routes>` element, wrapping all protected routes. The navigation should be a sibling to `<Routes>`, not a child of any route.

```tsx
// WRONG: Nav inside page
function Dashboard() {
  return (
    <>
      <AppBar /> {/* Only exists on /dashboard */}
      <Content />
    </>
  );
}

// RIGHT: Nav at app root
function App() {
  return (
    <>
      <AppBar /> {/* Persists across all routes */}
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        {/* other routes */}
      </Routes>
    </>
  );
}
```

**Warning signs:**
- Navigation disappears when changing routes
- Logout button only visible on specific pages
- Users must navigate back to Dashboard to access other sections

**Phase to address:**
Phase 1: Navigation architecture setup — place AppBar at app root level in App.tsx

---

### Pitfall 2: Active Route State Not Working

**What goes wrong:**
Navigation links don't show which page is currently active. Users cannot tell where they are in the app.

**Why it happens:**
Not using `useLocation()` hook to compare current path with link hrefs, or using incorrect matching logic (exact vs. partial matches).

**How to avoid:**
Use MUI's `Button` component with `component={NavLink}` and proper `active` styling, or manually check `useLocation().pathname`.

```tsx
import { useLocation, Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';

function NavButton({ to, children }) {
  const location = useLocation();
  const isActive = location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <Button
      component={RouterLink}
      to={to}
      color={isActive ? 'secondary' : 'inherit'}
    >
      {children}
    </Button>
  );
}
```

**Warning signs:**
- No visual distinction between active/inactive nav items
- "Edit Bullet" nav item stays highlighted when viewing "Bullet Library"
- Console errors about missing `active` class

**Phase to address:**
Phase 1: Navigation architecture setup — implement active state detection

---

### Pitfall 3: Mobile Navigation Ignored

**What goes wrong:**
Navigation works on desktop but is unusable on mobile. Links are too small, navigation is hidden off-screen, or there's no way to access navigation on small screens.

**Why it happens:**
Building navigation for desktop only without considering responsive breakpoints. MUI's AppBar has built-in drawer support but it's often overlooked.

**How to avoid:**
Use MUI's `Drawer` component for mobile navigation with proper breakpoint detection:

```tsx
import { useMediaQuery, useTheme, Box, Drawer, IconButton, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';

function Navigation() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const drawer = (
    <List>
      {navItems.map((item) => (
        <ListItem key={item.text} disablePadding>
          <ListItemButton component={RouterLink} to={item.path}>
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );

  return (
    <>
      {isMobile && (
        <IconButton
          color="inherit"
          edge="start"
          onClick={() => setMobileOpen(true)}
        >
          <MenuIcon />
        </IconButton>
      )}
      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
        >
          {drawer}
        </Drawer>
      ) : (
        <Box sx={{ display: 'flex' }}>{/* desktop nav */}</Box>
      )}
    </>
  );
}
```

**Warning signs:**
- Navigation tested only on desktop browser
- No hamburger menu icon on small screens
- Nav items overflow or wrap badly on mobile

**Phase to address:**
Phase 1: Navigation architecture setup — implement responsive drawer from the start

---

### Pitfall 4: Auth Pages Showing Navigation

**What goes wrong:**
Navigation bar appears on login, register, and landing pages. Unauthenticated users see navigation to protected areas.

**Why it happens:**
Placing navigation at app root without conditional rendering based on auth state.

**How to avoid:**
Check authentication state before rendering navigation:

```tsx
import { useAppSelector } from './app/hooks';

function App() {
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  return (
    <>
      {isAuthenticated && <PersistentNavigation />}
      <Routes>
        {/* public routes */}
        <Route path="/login" element={<Login />} />
        {/* protected routes */}
      </Routes>
    </>
  );
}
```

**Warning signs:**
- Logout button visible on landing page
- Navigation links visible before login
- Protected routes accessible without authentication

**Phase to address:**
Phase 1: Navigation architecture setup — add auth-aware conditional rendering

---

### Pitfall 5: Content Hidden Behind Fixed AppBar

**What goes wrong:**
Page content is partially hidden behind the fixed navigation bar. The top of pages are cut off.

**Why it happens:**
Using `position="fixed"` or `position="sticky"` on AppBar without adding padding to the body/main content area.

**How to avoid:**
Add `paddingTop` to the main content container equal to AppBar height (default 64px):

```tsx
import { AppBar, Toolbar, Box } from '@mui/material';

function App() {
  return (
    <>
      <AppBar position="fixed">
        <Toolbar />
      </AppBar>
      <Box
        component="main"
        sx={{
          p: 3,
          pt: 9, // 64px (AppBar height) + 16px (default padding)
        }}
      >
        <Routes>{/* routes */}</Routes>
      </Box>
    </>
  );
}
```

Or use MUI's `Box` with `sx={{ mt: 8 }}` (8 * 8px = 64px).

**Warning signs:**
- First content element clipped or hidden
- Hero sections cut off at top
- Scrollbar starts below the fold

**Phase to address:**
Phase 1: Navigation architecture setup — add content offset styling

---

### Pitfall 6: Performance — Navigation Re-renders on Every Route Change

**What goes wrong:**
Navigation component re-renders completely on every route change, causing unnecessary computations and potential UI flicker.

**Why it happens:**
Not memoizing navigation components or using context incorrectly that triggers broad re-renders.

**How to avoid:**
Use `React.memo` and stable references:

```tsx
import { memo } from 'react';

const PersistentNavigation = memo(function PersistentNavigation() {
  // navigation implementation
});

// In parent:
<PersistentNavigation key="persistent-nav" />
```

Also ensure auth selector doesn't cause unnecessary updates.

**Warning signs:**
- Navigation re-renders when unrelated state changes
- Slow transitions between routes
- Console shows excessive re-render warnings

**Phase to address:**
Phase 2: Performance optimization — if issues arise, add memoization

---

### Pitfall 7: Nested Routes Break Navigation Active State

**What goes wrong:**
Active state works for `/jobs` but not for `/jobs/123` (nested route). Parent nav item should be active when child route is viewed.

**Why it happens:**
Using exact path matching (`location.pathname === '/jobs')` instead of prefix matching.

**How to avoid:**
Use `startsWith` or path prefix matching:

```tsx
function isActive(path: string): boolean {
  const location = useLocation();
  return location.pathname === path || location.pathname.startsWith(path + '/');
}
```

**Warning signs:**
- /jobs/123 doesn't highlight /jobs link
- Bullet edit page doesn't highlight Bullets in nav
- Resume builder nested routes lose parent highlight

**Phase to address:**
Phase 1: Navigation architecture setup — implement prefix matching for nested routes

---

## Technical Debt Patterns (V1.2)

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcoded nav links | Faster initial implementation | Adding new routes requires updating nav in 2+ places | Never — use route config array |
| Skipping mobile nav | Skip complex responsive code | Poor UX on mobile, potential user drop-off | Never for production |
| Using index routes only | Simpler route structure | Can't represent parent-child relationships | Only when flat structure genuinely makes sense |

---

## Integration Gotchas (V1.2)

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| React Router v6 | Using `Switch` instead of `Routes` | Use `<Routes>` with `element` prop |
| MUI AppBar | Not importing from `@mui/material` | Ensure consistent MUI package usage |
| Auth state | Reading auth in nav without provider | AuthProvider must wrap App |
| Logout | Not redirecting after logout | Use `useNavigate()` to redirect to home |
| Protected routes | Nav appears before auth check completes | Add loading state while auth initializes |

---

## Performance Traps (V1.2)

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| No memoization | Nav re-renders on every page change | Use `React.memo` on nav component | At ~50+ route changes |
| Large nav item list | Slow rendering of nav items | Virtualize if >50 items | At 50+ navigation items |
| Icon loading | Icons delay nav render | Pre-load critical icons | On slow connections |

---

## Security Mistakes (V1.2)

| Mistake | Risk | Prevention |
|---------|------|------------|
| Client-side route guards only | Bypassed via direct URL access | Server-side validation |
| Exposing nav links to unauthorized | Information disclosure | Conditional rendering based on permissions |
| Storing auth in localStorage directly | XSS token theft | Use httpOnly cookies, secure storage |

---

## UX Pitfalls (V1.2)

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No logout in nav | Users can't sign out easily | Always include logout in authenticated nav |
| Missing user indicator | Unclear if logged in | Show user name/avatar in nav |
| No breadcrumb + nav combo | Hard to understand location | Use both breadcrumbs and persistent nav |
| Nav too tall | Less content visible | Keep nav under 64px height |
| Nav covers modal dialogs | Dialogs appear behind nav | Set appropriate z-index on modals |

---

## "Looks Done But Isn't" Checklist (V1.2)

- [ ] **Navigation:** AppBar placed at app root, not in page components
- [ ] **Active state:** Current route highlighted in navigation
- [ ] **Mobile:** Drawer navigation implemented for screens < 900px
- [ ] **Auth handling:** Nav hidden on login/register/landing pages
- [ ] **Content offset:** Body content has top padding to avoid AppBar overlap
- [ ] **Logout:** Functional logout that redirects to home
- [ ] **All routes linked:** Dashboard, Bullets, Jobs, Applications, Resume Builder all in nav
- [ ] **Nested routes:** Parent highlights active when child route is active

---

## Recovery Strategies (V1.2)

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Nav inside page | MEDIUM | Move AppBar to App.tsx, wrap Routes |
| Active state broken | LOW | Update isActive logic with prefix matching |
| Mobile broken | HIGH | Implement drawer, requires restructure |
| Auth showing nav | LOW | Add conditional auth check |
| Content hidden | LOW | Add mt: 8 to main Box |
| Nested routes broken | LOW | Change exact match to prefix match |

---

## Pitfall-to-Phase Mapping (V1.2)

How roadmap phases should address these pitfalls:

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Navigation not persistent | Phase 1: Navigation setup | Visit each route, nav visible on all |
| Active state not working | Phase 1: Navigation setup | Navigate to nested routes, parent should highlight |
| Mobile nav missing | Phase 1: Mobile drawer | Resize browser, drawer appears |
| Auth pages showing nav | Phase 1: Auth integration | Visit /login, no nav visible |
| Content hidden | Phase 1: Layout styling | Scroll to top of each page, content visible |
| Performance issues | Phase 2: Optimization | Re-render logs, no excessive updates |

---

## Sources

- MUI v7 AppBar documentation
- React Router v6 official documentation
- Common React navigation patterns from personal experience
- Current codebase analysis: Resume Hub App.tsx (showing AppBar only in Dashboard)

---

*Pitfalls research for: Persistent Navigation Bar in React/Vite/MUI app*
*Researched: 2026-02-26*
