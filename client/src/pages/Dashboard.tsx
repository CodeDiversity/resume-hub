import { Box, Typography, Button, AppBar, Toolbar } from '@mui/material';
import { useAppSelector } from '../app/hooks';
import { logout as logoutAction } from '../features/auth/authSlice';

export default function Dashboard() {
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    logoutAction();
    window.location.href = '/login';
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Resume Hub
          </Typography>
          <Typography variant="body2" sx={{ mr: 2 }}>
            {user?.email}
          </Typography>
          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome{user?.email ? `, ${user.email}` : ''}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Your dashboard is ready. More features coming soon.
        </Typography>
      </Box>
    </Box>
  );
}
