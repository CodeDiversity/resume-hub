import { Box, Typography } from '@mui/material'

function App() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold' }}>
        Client Ready
      </Typography>
    </Box>
  )
}

export default App
