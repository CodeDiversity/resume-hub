# Phase 12: Persistent Navigation Bar - Research

**Researched:** 2026-02-26
**Domain:** React navigation, MUI components, responsive design
**Confidence:** HIGH

## Summary

This phase implements a persistent navigation bar using MUI's AppBar and Drawer components. The existing codebase already uses MUI v7, React Router v7, and Redux Toolkit. The key implementation involves creating a layout wrapper that renders the navigation outside the Routes, ensuring it persists across all authenticated pages. The Dashboard currently has a basic AppBar that needs to be extracted into a shared component.

**Primary recommendation:** Create a reusable NavigationBar component with AppBar + Toolbar + Drawer (mobile), place it in App.tsx outside Routes for persistence, use React Router's useLocation for active state detection.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Active state indication: Color change only (not underline or bold)
- Mobile animation duration: 300ms (normal)
- Position: Fixed at top (not sticky)
- Height: 48px (compact)
- Background: White with subtle shadow
- Logo: Text logo "Resume Hub" on the left side

### Claude's Discretion
- Active link color selection (blue vs dark gray)
- Inactive link color
- Hover state behavior
- Mobile drawer slide direction
- Mobile overlay presence and opacity
- Mobile drawer close behavior
- User info display format (email only, avatar, dropdown)
- Logout button placement

### Deferred Ideas (OUT OF SCOPE)
None - discussion stayed within phase scope

</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| NAV-05 | User sees persistent navigation bar on all authenticated pages | MUI AppBar at app root level outside Routes |
| NAV-06 | Navigation bar shows links to Dashboard, Bullets, Jobs, Applications, Resume Builder | React Router NavLink components with routes: /dashboard, /bullets, /jobs, /applications, /resumes/build |
| NAV-07 | Navigation bar highlights the current page (active state) | useLocation hook with startsWith() matching for nested routes |
| NAV-08 | User can click nav links to navigate between pages | React Router Link components in AppBar Toolbar |
| NAV-09 | Navigation bar displays user email from auth state | Redux useAppSelector(state => state.auth.user?.email) |
| NAV-10 | User can click logout to sign out | useAppDispatch + logout action + window.location.href redirect |
| NAV-11 | On mobile, navigation shows hamburger icon that opens drawer | MUI Drawer with useMediaQuery('down/md') breakpoint |
| NAV-12 | Drawer closes when user clicks a link | onClick handler closes drawer state |
| NAV-13 | Content below nav bar has proper spacing (no overlap) | Box with mt: 8 (64px) on authenticated pages or wrap Outlet in layout |

</phase_requirements>

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material | ^7.3.8 | AppBar, Drawer, Toolbar, Button, IconButton | Primary UI framework, already installed |
| react-router-dom | ^7.13.0 | useLocation, Link, NavLink | Routing, already installed |
| @mui/icons-material | ^7.3.8 | MenuIcon, DashboardIcon, etc. | Icons, already installed |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/material/useMediaQuery | Built-in | Responsive breakpoint detection | Mobile drawer trigger |
| react-redux | ^9.2.0 | useAppSelector, useAppDispatch | Access auth state |

**Installation:**
No new packages needed - all dependencies already installed.

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   └── navigation/
│       ├── NavigationBar.tsx    # Main nav component
│       ├── MobileDrawer.tsx      # Mobile drawer component (optional, can be inline)
│       └── NavigationBar.test.tsx
```

### Pattern 1: Layout Wrapper Pattern (App-Level Navigation)
**What:** Place NavigationBar outside Routes in App.tsx so it persists across route changes.

**When to use:** When navigation should remain visible on all authenticated pages.

**Example:**
```typescript
// App.tsx - Simplified structure
import NavigationBar from './components/navigation/NavigationBar';

function App() {
  const { user, token } = useAppSelector(state => state.auth);
  const isAuthenticated = !!user && !!token;

  return (
    <>
      {isAuthenticated && <NavigationBar />}
      <Routes>
        {/* ... all routes ... */}
      </Routes>
    </>
  );
}
```

### Pattern 2: Active Route Detection
**What:** Use React Router's useLocation hook to determine active nav link.

**When to use:** When highlighting current page in navigation.

**Example:**
```typescript
// In NavigationBar.tsx
import { useLocation, Link as RouterLink } from 'react-router-dom';

const location = useLocation();
const isActive = (path: string) => location.pathname.startsWith(path);
```

### Pattern 3: Responsive Drawer with useMediaQuery
**What:** Use MUI's useMediaQuery hook to detect mobile viewport.

**When to use:** When drawer should only appear on mobile screens.

**Example:**
```typescript
// In NavigationBar.tsx
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

const theme = useTheme();
const isMobile = useMediaQuery(theme.breakpoints.down('md'));
```

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Responsive breakpoints | Custom media queries | MUI useMediaQuery + theme.breakpoints | Already built into MUI, consistent with codebase |
| Active route detection | Manual location matching | React Router's useLocation + startsWith() | Reliable, handles nested routes |
| Drawer backdrop | Custom overlay | MUI Drawer with Modal | Built-in animation, accessibility, click-outside-to-close |
| Navigation persistence | Copy AppBar to each page | Layout wrapper outside Routes | Single source of truth |

---

## Common Pitfalls

### Pitfall 1: Navigation Inside Routes
**What goes wrong:** AppBar re-renders and loses state on route changes, causes flicker.

**Why it happens:** Placing Navigation inside Routes means it's remounted on each page change.

**How to avoid:** Place NavigationBar component outside the `<Routes>` element in App.tsx.

**Warning signs:** Flickering on navigation, animation restarts on each click.

### Pitfall 2: Incorrect Active State Matching
**What goes wrong:** /jobs/123 shows "Jobs" as active but so does /dashboard when using exact matching.

**Why it happens:** Using exact path matching instead of startsWith for nested routes.

**How to avoid:** Use `location.pathname.startsWith('/jobs')` not `location.pathname === '/jobs'`.

### Pitfall 3: Missing Content Offset
**What goes wrong:** Fixed AppBar covers page content.

**Why it happens:** No top margin on main content area.

**How to avoid:** Add `mt: 8` (64px) to authenticated page containers OR wrap Outlet in a Box with pt: 8.

### Pitfall 4: Hardcoded Logout Call
**What goes wrong:** In Dashboard.tsx, logoutAction() is called directly instead of being dispatched.

**Why it happens:** Not using useAppDispatch hook.

**How to avoid:** Always use `const dispatch = useAppDispatch(); dispatch(logoutAction())`.

---

## Code Examples

### NavigationBar Component Structure
```typescript
// src/components/navigation/NavigationBar.tsx
import { AppBar, Toolbar, Typography, Button, IconButton, Drawer, List, ListItem, ListItemButton, ListItemText, Box, useMediaQuery, useTheme } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { logout } from '../../features/auth/authSlice';
import { useState } from 'react';

const navItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Bullets', path: '/bullets' },
  { label: 'Jobs', path: '/jobs' },
  { label: 'Applications', path: '/applications' },
  { label: 'Resume Builder', path: '/resumes/build' },
];

export default function NavigationBar() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector(state => state.auth);

  const isActive = (path: string) => location.pathname.startsWith(path);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center' }}>
      <Typography variant="h6" sx={{ my: 2 }}>Resume Hub</Typography>
      <List>
        {navItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              component={Link}
              to={item.path}
              selected={isActive(item.path)}
              sx={{ textAlign: 'center' }}
            >
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
        <ListItem disablePadding>
          <ListItemButton onClick={handleLogout} sx={{ textAlign: 'center' }}>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="fixed" sx={{ height: 48, boxShadow: 1, bgcolor: 'background.paper' }}>
        <Toolbar sx={{ height: 48 }}>
          {isMobile && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" component={Link} to="/dashboard" sx={{ textDecoration: 'none', color: 'inherit', flexGrow: isMobile ? 1 : 0, mr: 4 }}>
            Resume Hub
          </Typography>
          {!isMobile && (
            <>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  sx={{
                    color: isActive(item.path) ? 'primary.main' : 'text.primary',
                    fontWeight: isActive(item.path) ? 600 : 400,
                  }}
                >
                  {item.label}
                </Button>
              ))}
              <Box sx={{ flexGrow: 1 }} />
              <Typography variant="body2" sx={{ mr: 2 }}>
                {user?.email}
              </Typography>
              <Button color="inherit" onClick={handleLogout}>
                Logout
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 250 },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
}
```

### App.tsx Integration
```typescript
// App.tsx - Add NavigationBar outside Routes
import NavigationBar from './components/navigation/NavigationBar';
import { useAppSelector } from './app/hooks';

function App() {
  const { user, token } = useAppSelector(state => state.auth);
  const isAuthenticated = !!user && !!token;

  return (
    <>
      {isAuthenticated && <NavigationBar />}
      <Routes>
        {/* ... all routes ... */}
      </Routes>
    </>
  );
}
```

### Content Offset (Two Options)

**Option 1: Wrap authenticated routes in a layout**
```typescript
// In App.tsx - create a layout wrapper
function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return <Box sx={{ pt: '48px' }}>{children}</Box>;
}
```

**Option 2: Each page adds its own top spacing**
```typescript
// In each authenticated page
<Box sx={{ p: 3, pt: '56px' }}> {/* 48px nav + 8px spacing */}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Sticky position | Fixed position | MUI v5+ | More predictable, doesn't scroll with content |
| Custom responsive logic | useMediaQuery hook | MUI v5+ | Theme-consistent breakpoints |
| Custom drawer | MUI Drawer component | Always | Built-in animation, backdrop, accessibility |

**Deprecated/outdated:**
- `withRouter` HOC: Replaced by hooks (useLocation, useNavigate)
- `matchPath` for simple matching: useLocation.startsWith() is simpler for nav highlighting

---

## Open Questions

1. **Color choices for active/inactive states**
   - What we know: MUI primary color is #1976d2 (blue), text.primary is dark gray
   - What's unclear: User preference for active color
   - Recommendation: Use primary.main for active, text.primary for inactive

2. **User info display format**
   - What we know: AuthUser has id and email fields
   - What's unclear: Avatar vs email-only display
   - Recommendation: Start with email-only, avatar can be added in future phase

3. **Logout redirect method**
   - What we know: Currently uses window.location.href in Dashboard
   - What's unclear: Best practice - useNavigate vs window.location.href
   - Recommendation: Use useNavigate for SPA consistency

---

## Sources

### Primary (HIGH confidence)
- MUI v7 AppBar documentation - https://mui.com/material-ui/react-app-bar/
- MUI v7 Drawer documentation - https://mui.com/material-ui/react-drawer/
- React Router v7 useLocation hook - https://reactrouter.com/en/main/hooks/use-location

### Secondary (MEDIUM confidence)
- MUI useMediaQuery pattern - Built-in to MUI, consistent with project setup

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All dependencies already installed, MUI/RR/Redux standard in project
- Architecture: HIGH - Layout wrapper pattern is well-established, matches STATE.md roadmap
- Pitfalls: HIGH - Based on common React/MUI patterns and existing code review

**Research date:** 2026-02-26
**Valid until:** 2026-03-26 (30 days - stable technology)
