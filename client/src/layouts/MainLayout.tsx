import { Box } from '@mui/material'
import { Outlet } from 'react-router-dom'
import ProtectedRoute from '@/features/auth/components/ProtectedRoute'
import LegalFooter from '@/features/legal/components/LegalFooter'

const MainLayout = () => {
  return (
    <ProtectedRoute>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'background.default',
        }}
      >
        <Box component="main" sx={{ flex: 1, pt: '48px' }}>
          <Outlet />
        </Box>
        <LegalFooter />
      </Box>
    </ProtectedRoute>
  )
}

export default MainLayout
