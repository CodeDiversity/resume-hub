import { Box } from '@mui/material'
import { Outlet } from 'react-router-dom'
import LegalFooter from '@/features/legal/components/LegalFooter'

const PublicLayout = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
      }}
    >
      <Box component="main" sx={{ flex: 1, width: '100%' }}>
        <Outlet />
      </Box>
      <LegalFooter />
    </Box>
  )
}

export default PublicLayout
