---
wave: 1
depends_on: []
files_modified:
  - client/src/App.tsx
  - client/src/pages/Dashboard.tsx
autonomous: true
---

---
phase: 12
plan: 01
type: implementation
must_haves:
  truths:
    - Navigation bar appears on all authenticated pages and persists during navigation
    - All 5 navigation links displayed on desktop (Dashboard, Bullets, Jobs, Applications, Resume Builder)
    - Current page link has active state with color change to primary.main
    - Navigation bar displays authenticated user's email
    - Logout button signs out user and redirects to login
    - Mobile shows hamburger icon that opens drawer
    - Drawer closes when user clicks a link
    - Content below nav bar has proper 48px spacing (no overlap)
  artifacts:
    - client/src/components/navigation/NavigationBar.tsx
    - client/src/App.tsx (modified with NavigationBar integration)
    - client/src/pages/Dashboard.tsx (local AppBar removed)
    - client/src/pages/BulletLibraryPage.tsx (48px spacing)
    - client/src/pages/AddBulletPage.tsx (48px spacing)
    - client/src/pages/EditBulletPage.tsx (48px spacing)
    - client/src/pages/JobsPage.tsx (48px spacing)
    - client/src/pages/JobDetailPage.tsx (48px spacing)
    - client/src/pages/ParseJDPage.tsx (48px spacing)
    - client/src/pages/ApplicationsPage.tsx (48px spacing)
    - client/src/pages/BuildResumePage.tsx (48px spacing)
    - client/src/pages/OnboardingPage.tsx (48px spacing)
  key_links:
    - NavigationBar component connects to Redux auth state for user email
    - NavigationBar uses useLocation for active route detection
    - NavigationBar integrated outside Routes in App.tsx for persistence
    - All authenticated pages wrapped with 48px top padding via AuthenticatedLayout
---

# Phase 12: Persistent Navigation Bar

## Goal

Users see a persistent navigation bar on all authenticated pages with links to all main sections, active state highlighting, mobile-responsive drawer, and user account menu.

## Requirements

- NAV-05: User sees persistent navigation bar on all authenticated pages
- NAV-06: Navigation bar shows links to Dashboard, Bullets, Jobs, Applications, Resume Builder
- NAV-07: Navigation bar highlights the current page (active state)
- NAV-08: User can click nav links to navigate between pages
- NAV-09: Navigation bar displays user email from auth state
- NAV-10: User can click logout to sign out
- NAV-11: On mobile, navigation shows hamburger icon that opens drawer
- NAV-12: Drawer closes when user clicks a link
- NAV-13: Content below nav bar has proper spacing (no overlap)

## Context

- Locked decisions: Fixed position at top, 48px height, white background with shadow, text logo "Resume Hub", color change only for active state, 300ms animation
- Claude discretion: Active/inactive colors, hover behavior, drawer slide direction, overlay presence, user info format

## Implementation Notes

- Dashboard currently has a local AppBar at `/client/src/pages/Dashboard.tsx` that needs to be removed
- App.tsx structure: NavigationBar must be placed outside `<Routes>` for persistence
- Use `location.pathname.startsWith(path)` for active state matching (supports nested routes)
- All authenticated pages need `pt: '48px'` or `mt: '48px'` to prevent content overlap with fixed AppBar

## Tasks

<task type='auto'>
<files>client/src/components/navigation/NavigationBar.tsx</files>
<action>Create a reusable NavigationBar component with:
- MUI AppBar with fixed position, 48px height, white background, subtle shadow
- Logo "Resume Hub" text on left side
- Navigation links: Dashboard (/dashboard), Bullets (/bullets), Jobs (/jobs), Applications (/applications), Resume Builder (/resumes/build)
- Active state: Color change to primary.main, fontWeight 600
- Inactive state: text.primary color, fontWeight 400
- Hover state: subtle background color change
- User email display from Redux auth state
- Logout button that dispatches logout action and navigates to /login
- Mobile drawer: hamburger icon on screens < md breakpoint, temporary drawer with nav items + logout, closes on link click, 300ms animation
- Use useMediaQuery for mobile detection, useLocation for active route detection</action>
<verify>NavigationBar component renders without errors and displays logo, nav links, user email, logout button. Mobile hamburger appears on narrow viewport.</verify>
<done>NavigationBar component exists at client/src/components/navigation/NavigationBar.tsx with all required features</done>
</task>

<task type='auto'>
<files>client/src/App.tsx</files>
<action>Integrate NavigationBar into App.tsx:
1. Import NavigationBar component
2. Add NavigationBar outside `<Routes>` element (before or after, but outside the Routes)
3. Only render NavigationBar when authenticated (check user and token from Redux)
4. Create an AuthenticatedLayout wrapper: function AuthenticatedLayout({ children }: { children: React.ReactNode }) { return <Box sx={{ pt: '48px' }}>{children}</Box>; }
5. Wrap all protected routes in AuthenticatedLayout</action>
<verify>NavigationBar appears on all authenticated pages. Content has 48px top spacing. NavigationBar hidden on login page.</verify>
<done>App.tsx contains NavigationBar integrated outside Routes with AuthenticatedLayout wrapping protected routes</done>
</task>

<task type='auto'>
<files>client/src/pages/Dashboard.tsx</files>
<action>Remove Dashboard's local AppBar:
1. Remove the AppBar, Toolbar, Typography, and Button imports related to the local nav
2. Remove the AppBar JSX from the component
3. Remove the handleLogout function (now handled by NavigationBar)
4. Keep user display in the welcome message if desired</action>
<verify>Dashboard no longer has duplicate AppBar. Uses shared NavigationBar instead.</verify>
<done>Dashboard.tsx has local AppBar removed, relies on shared NavigationBar component</done>
</task>

<task type='auto'>
<files>client/src/pages/BulletLibraryPage.tsx, client/src/pages/AddBulletPage.tsx, client/src/pages/EditBulletPage.tsx, client/src/pages/JobsPage.tsx, client/src/pages/JobDetailPage.tsx, client/src/pages/ParseJDPage.tsx, client/src/pages/ApplicationsPage.tsx, client/src/pages/BuildResumePage.tsx, client/src/pages/OnboardingPage.tsx</files>
<action>Add content spacing to other authenticated pages:
Ensure all authenticated pages have proper top spacing (48px) to avoid overlap with the fixed NavigationBar. Each page's root Box should have `pt: '48px'` or wrap content in `<Box sx={{ pt: '48px' }}>`.</action>
<verify>All authenticated pages have 48px top spacing. Content is not hidden behind navigation bar.</verify>
<done>All authenticated pages have 48px top spacing to prevent overlap with fixed NavigationBar</done>
</task>

## Verification Criteria

1. **Persistence:** Navigation bar appears on all authenticated pages and persists during navigation
2. **Links visible:** All 5 navigation links are displayed on desktop
3. **Active state:** Current page link has different color (primary.main)
4. **Navigation works:** Clicking any nav link navigates to that page
5. **User email:** Navigation bar displays the authenticated user's email
6. **Logout works:** Clicking logout signs out user and redirects to login
7. **Mobile drawer:** On narrow viewport, hamburger icon appears and opens drawer when tapped
8. **Drawer closes:** Tapping a link in mobile drawer closes drawer and navigates
9. **No overlap:** Content is not hidden behind the navigation bar (48px top spacing exists)

## Must-Haves

- NavigationBar component created at `client/src/components/navigation/NavigationBar.tsx`
- NavigationBar integrated into App.tsx outside Routes
- Dashboard's local AppBar removed
- All authenticated pages have 48px top spacing
- All 9 requirements (NAV-05 through NAV-13) are satisfied
