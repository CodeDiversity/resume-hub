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
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { logout } from '../../features/auth/authSlice';

const navItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Bullets', path: '/bullets' },
  { label: 'Jobs', path: '/jobs' },
  { label: 'Applications', path: '/applications' },
  { label: 'Work History', path: '/work-history' },
  { label: 'Projects', path: '/projects' },
  { label: 'Education', path: '/education' },
  { label: 'Training', path: '/training' },
  { label: 'Skills', path: '/skills' },
  { label: 'Resume Builder', path: '/resumes/build' },
];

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

  const isActive = (path: string) => location.pathname.startsWith(path);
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
      <List>
        {navItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              onClick={() => handleNavigation(item.path)}
              selected={isActive(item.path)}
              className="nav-focus-visible"
              focusVisibleClassName="nav-focus-visible"
              aria-current={isActive(item.path) ? 'page' : undefined}
              sx={{
                borderRadius: 1.5,
                color: 'semantic.text.strong',
                '& .MuiListItemText-primary': {
                  fontWeight: isActive(item.path) ? 700 : 500,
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
              <ListItemText primary={item.label} />
              {isActive(item.path) && (
                <Box
                  component="span"
                  data-testid={`mobile-nav-indicator-${item.path}`}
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
        ))}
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
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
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
            <Box sx={{ display: 'flex', gap: 1, flexGrow: 1 }}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  className="nav-focus-visible"
                  focusVisibleClassName="nav-focus-visible"
                  aria-current={isActive(item.path) ? 'page' : undefined}
                  sx={{
                    color: isActive(item.path) ? 'semantic.action.primary' : 'semantic.text.strong',
                    fontWeight: isActive(item.path) ? 700 : 500,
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
                  {isActive(item.path) && (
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
          )}

          {!isMobile && (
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
