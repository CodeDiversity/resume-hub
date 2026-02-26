import { Box, Typography, Button, Stack } from '@mui/material';

interface WelcomeStepProps {
  onNext: () => void;
  onSkip: () => void;
}

export default function WelcomeStep({ onNext, onSkip }: WelcomeStepProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 400,
        textAlign: 'center',
        p: 4,
      }}
    >
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
        Welcome to Resume Hub
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mb: 4 }}>
        Let's get you set up to build your professional resume. In just a few minutes,
        you'll create your first bullet point and add your work experience. This will
        help you hit the ground running when applying to jobs.
      </Typography>

      <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
        <Button variant="text" onClick={onSkip} color="inherit">
          Skip for now
        </Button>
        <Button variant="contained" onClick={onNext} size="large">
          Get Started
        </Button>
      </Stack>
    </Box>
  );
}
