import { Box, Typography, Button, AppBar, Toolbar } from '@mui/material';
import { useAuth } from '../hooks/useAuth';

export default function Dashboard() {
  const { user, logout } = useAuth();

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
          <Button color="inherit" onClick={logout}>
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
