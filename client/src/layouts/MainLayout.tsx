import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import ProtectedRoute from '@/features/auth/components/ProtectedRoute';

const MainLayout = () => {
  return (
    <ProtectedRoute>
      <Box sx={{ pt: '48px' }}>
        <Outlet />
      </Box>
    </ProtectedRoute>
  );
};

export default MainLayout;
