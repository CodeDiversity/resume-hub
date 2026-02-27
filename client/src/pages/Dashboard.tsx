import { Box, Typography } from '@mui/material';
import { useAppSelector } from '../app/hooks';

export default function Dashboard() {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <Box sx={{ flexGrow: 1, p: 4 }}>
      <Typography variant="h4" gutterBottom>
        Welcome{user?.email ? `, ${user.email}` : ''}!
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Your dashboard is ready. More features coming soon.
      </Typography>
    </Box>
  );
}
