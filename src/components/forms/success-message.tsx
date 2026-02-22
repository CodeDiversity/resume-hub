'use client'

import { Box, Typography, Button, Fade } from '@mui/material'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'

export default function SuccessMessage() {
  return (
    <Fade in>
      <Box
        sx={{
          bgcolor: 'background.default',
          p: 5,
          borderRadius: 3,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          textAlign: 'center',
        }}
      >
        <CheckCircleOutlineIcon
          sx={{
            fontSize: 80,
            color: 'success.main',
            mb: 3,
          }}
        />

        <Typography variant="h3" sx={{ mb: 2 }}>
          You are on the list!
        </Typography>

        <Typography
          variant="body1"
          sx={{ mb: 4, color: 'text.secondary', maxWidth: 400, mx: 'auto' }}
        >
          We will reach out in 1-2 weeks with personalized tips to help you
          land more interviews. In the meantime, start tailoring your resume
          for each application!
        </Typography>

        <Box
          sx={{
            p: 3,
            bgcolor: 'primary.50',
            borderRadius: 2,
            mb: 4,
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
            Join our community
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Connect with other job seekers and get support
          </Typography>
          <Button
            variant="outlined"
            endIcon={<OpenInNewIcon />}
            href="https://discord.gg/resumehub"
            target="_blank"
            rel="noopener noreferrer"
          >
            Join Discord Community
          </Button>
        </Box>
      </Box>
    </Fade>
  )
}
