import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { logout } from '@/features/auth/authSlice';
import { mobileUtilityEntries, navigationGroups, type NavigationDestination } from '@/components/navigation/navigationModel';
import { resolveActiveNavigation } from '@/components/navigation/routeMatching';

const sortedByOrder = <T extends { order: number }>(items: T[]): T[] => [...items].sort((a, b) => a.order - b.order);

const getDrawerGroupItems = (item: NavigationDestination): NavigationDestination[] =>
  item.children && item.children.length > 0 ? sortedByOrder(item.children) : [item];

export default function NavigationBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const { user, token } = useAppSelector((state) => state.auth);

  // Only render if authenticated
  if (!user || !token) {
    return null;
  }

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const activeNavigation = resolveActiveNavigation(location.pathname, navigationGroups);
  const isDesktopItemActive = (destination: NavigationDestination): boolean =>
    activeNavigation?.activeItemId === destination.id;
  const isDrawerDestinationActive = (destination: NavigationDestination): boolean =>
    activeNavigation?.activeChildId === destination.id ||
    (activeNavigation?.activeChildId === null && activeNavigation?.activeItemId === destination.id);

  const focusVisibleStyle = {
    '&.Mui-focusVisible': {
      outline: `${theme.palette.semantic.action.focusRing} solid 3px`,
      outlineOffset: 2,
    },
    '&.nav-focus-visible.Mui-focusVisible': {
      outline: `${theme.palette.semantic.action.focusRing} solid 3px`,
      outlineOffset: 2,
    },
  };

  const drawer = (
    <Box
      sx={{
        width: 250,
        pt: 2,
        bgcolor: 'semantic.surface.raised',
        color: 'semantic.text.strong',
      }}
    >
      <Typography variant="h6" sx={{ px: 2, pb: 2, color: 'semantic.text.strong', fontWeight: 700 }}>
        Resume Hub
      </Typography>
      {sortedByOrder(navigationGroups).map((group) => (
        <List key={group.id} sx={{ pt: 0, pb: 0.5 }}>
          <ListItem sx={{ px: 2, py: 0.75 }}>
            <Typography component="h2" variant="overline" sx={{ color: 'semantic.text.muted', fontWeight: 700 }}>
              {group.label}
            </Typography>
          </ListItem>
          {sortedByOrder(group.items).flatMap((item) =>
            getDrawerGroupItems(item).map((destination) => (
              <ListItem key={`${group.id}-${destination.id}`} disablePadding>
                <ListItemButton
                  onClick={() => handleNavigation(destination.path)}
                  selected={isDrawerDestinationActive(destination)}
                  className="nav-focus-visible"
                  focusVisibleClassName="nav-focus-visible"
                  aria-current={isDrawerDestinationActive(destination) ? 'page' : undefined}
                  sx={{
                    borderRadius: 1.5,
                    color: 'semantic.text.strong',
                    '& .MuiListItemText-primary': {
                      fontWeight: isDrawerDestinationActive(destination) ? 700 : 500,
                    },
                    '&:hover': {
                      backgroundColor: 'semantic.action.hover',
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'semantic.action.selected',
                      borderLeft: `3px solid ${theme.palette.semantic.action.primary}`,
                    },
                    '&.Mui-selected:hover': {
                      backgroundColor: 'semantic.action.selected',
                    },
                    '&.Mui-disabled': {
                      backgroundColor: 'semantic.action.disabledFill',
                      color: 'semantic.action.disabledText',
                      cursor: 'not-allowed',
                      pointerEvents: 'none',
                    },
                    ...focusVisibleStyle,
                  }}
                >
                  <ListItemText primary={destination.label} />
                  {isDrawerDestinationActive(destination) && (
                    <Box
                      component="span"
                      data-testid={`mobile-nav-indicator-${destination.path}`}
                      aria-hidden
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: 'semantic.action.primary',
                        ml: 1.25,
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            )),
          )}
        </List>
      ))}

      <Box
        data-testid="mobile-utility-footer"
        sx={{
          borderTop: `1px solid ${theme.palette.semantic.action.selected}`,
          mt: 1,
          pt: 1,
          px: 1,
          pb: 1,
        }}
      >
        <Typography variant="caption" sx={{ color: 'semantic.text.muted', px: 1 }}>
          {mobileUtilityEntries.find((entry) => entry.id === 'user-email')?.label}
        </Typography>
        <Typography variant="body2" sx={{ color: 'semantic.text.strong', px: 1, pb: 0.5 }}>
          {user.email}
        </Typography>
        <List disablePadding>
          <ListItem disablePadding>
            <ListItemButton
              onClick={handleLogout}
              className="nav-focus-visible"
              focusVisibleClassName="nav-focus-visible"
              sx={{
                borderRadius: 1.5,
                color: 'semantic.text.strong',
                '& .MuiListItemText-primary': {
                  fontWeight: 600,
                },
                '&:hover': {
                  backgroundColor: 'semantic.action.hover',
                },
                '&.Mui-disabled': {
                  backgroundColor: 'semantic.action.disabledFill',
                  color: 'semantic.action.disabledText',
                  cursor: 'not-allowed',
                  pointerEvents: 'none',
                },
                ...focusVisibleStyle,
              }}
            >
              <ListItemText primary={mobileUtilityEntries.find((entry) => entry.id === 'logout')?.label ?? 'Logout'} />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          backgroundColor: 'semantic.surface.raised',
          color: 'semantic.text.strong',
          boxShadow: 1,
          transition: 'box-shadow 300ms ease-in-out',
        }}
      >
        <Toolbar sx={{ minHeight: '48px !important', height: 48 }}>
          {isMobile && (
            <IconButton
              edge="start"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="nav-focus-visible"
              focusVisibleClassName="nav-focus-visible"
              sx={{
                mr: 2,
                color: 'semantic.text.strong',
                '&:hover': {
                  backgroundColor: 'semantic.action.hover',
                },
                '&.Mui-disabled': {
                  backgroundColor: 'semantic.action.disabledFill',
                  color: 'semantic.action.disabledText',
                  cursor: 'not-allowed',
                  pointerEvents: 'none',
                },
                ...focusVisibleStyle,
              }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography
            variant="h6"
            component="div"
            sx={{
              flexGrow: 0,
              mr: 4,
              color: 'semantic.text.strong',
              fontWeight: 600,
              display: { xs: 'none', sm: 'block' },
            }}
          >
            Resume Hub
          </Typography>

          {!isMobile && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', flexGrow: 1, alignItems: 'center', overflowX: 'auto' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {sortedByOrder(navigationGroups).map((group, groupIndex) => (
                  <Box key={group.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {groupIndex > 0 && (
                      <Box
                        aria-hidden
                        sx={{
                          width: 1,
                          height: 20,
                          backgroundColor: 'semantic.action.selected',
                          mx: 0.5,
                        }}
                      />
                    )}
                    {sortedByOrder(group.items).map((item) => (
                      <Button
                        key={item.id}
                        onClick={() => handleNavigation(item.path)}
                        className="nav-focus-visible"
                        focusVisibleClassName="nav-focus-visible"
                        aria-current={isDesktopItemActive(item) ? 'page' : undefined}
                        sx={{
                          color: isDesktopItemActive(item) ? 'semantic.action.primary' : 'semantic.text.strong',
                          fontWeight: isDesktopItemActive(item) ? 700 : 500,
                          textTransform: 'none',
                          borderRadius: 1.5,
                          position: 'relative',
                          minWidth: 'fit-content',
                          px: 1.25,
                          '&:hover': {
                            backgroundColor: 'semantic.action.hover',
                          },
                          '&.Mui-disabled': {
                            backgroundColor: 'semantic.action.disabledFill',
                            color: 'semantic.action.disabledText',
                            cursor: 'not-allowed',
                            pointerEvents: 'none',
                          },
                          ...focusVisibleStyle,
                        }}
                      >
                        {item.label}
                        {isDesktopItemActive(item) && (
                          <Box
                            component="span"
                            data-testid={`desktop-nav-indicator-${item.path}`}
                            aria-hidden
                            sx={{
                              position: 'absolute',
                              left: 8,
                              right: 8,
                              bottom: 3,
                              height: 2,
                              borderRadius: 1,
                              backgroundColor: 'semantic.action.primary',
                            }}
                          />
                        )}
                      </Button>
                    ))}
                  </Box>
                ))}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body2" sx={{ color: 'semantic.text.muted' }}>
                  {user.email}
                </Typography>
                <Button
                  onClick={handleLogout}
                  className="nav-focus-visible"
                  focusVisibleClassName="nav-focus-visible"
                  sx={{
                    color: 'semantic.text.strong',
                    fontWeight: 600,
                    textTransform: 'none',
                    '&:hover': {
                      backgroundColor: 'semantic.action.hover',
                    },
                    '&.Mui-disabled': {
                      backgroundColor: 'semantic.action.disabledFill',
                      color: 'semantic.action.disabledText',
                      cursor: 'not-allowed',
                      pointerEvents: 'none',
                    },
                    ...focusVisibleStyle,
                  }}
                >
                  Logout
                </Button>
              </Box>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 250,
            backgroundColor: theme.palette.semantic.surface.raised,
            color: theme.palette.semantic.text.strong,
          },
        }}
      >
        {drawer}
      </Drawer>

      {/* Spacer to prevent content overlap */}
      <Toolbar sx={{ minHeight: '48px !important', height: 48 }} />
    </>
  );
}
