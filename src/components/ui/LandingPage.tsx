'use client'

import { Box, Container, Typography, useTheme } from '@mui/material'
import EmailForm from '@/components/forms/email-form'

export default function LandingPage() {
  const theme = useTheme()

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Value Proposition Section */}
      <Container maxWidth="md" sx={{ pt: 16, pb: 8, textAlign: 'center' }}>
        <Typography
          variant="h1"
          sx={{
            color: 'white',
            mb: 3,
            textShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          Land more interviews with resumes that match the job
        </Typography>
        <Typography
          variant="h5"
          sx={{
            color: 'rgba(255,255,255,0.9)',
            mb: 6,
            fontWeight: 400,
            maxWidth: 600,
            mx: 'auto',
          }}
        >
          Stop sending the same generic resume to every application.
          Tailor your experience to each role and watch your response rate soar.
        </Typography>
      </Container>

      {/* Form Section */}
      <Box
        sx={{
          flex: 1,
          bgcolor: 'background.paper',
          borderRadius: '32px 32px 0 0',
          pt: 8,
          pb: 12,
        }}
      >
        <Container maxWidth="sm">
          <EmailForm />
        </Container>
      </Box>
    </Box>
  )
}
