import { useState } from 'react';
import { Box, Paper, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

interface ErrorFallbackProps {
  onRetry: () => void;
}

const MAX_RETRIES = 3;

export default function ErrorFallback({ onRetry }: ErrorFallbackProps) {
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
    onRetry();
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  const handleReloadPage = () => {
    window.location.reload();
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        zIndex: 9999,
      }}
    >
      <Paper
        sx={{
          p: 4,
          textAlign: 'center',
          maxWidth: 400,
          mx: 2,
        }}
        elevation={3}
      >
        <Typography variant="h5" gutterBottom>
          Something went wrong
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          We encountered an unexpected error. Please try again.
        </Typography>

        {retryCount < MAX_RETRIES ? (
          <Button variant="contained" onClick={handleRetry}>
            Try Again
          </Button>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Maximum retry attempts reached
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
              <Button variant="outlined" onClick={handleReloadPage}>
                Reload Page
              </Button>
              <Button variant="outlined" onClick={handleGoToDashboard}>
                Go to Dashboard
              </Button>
            </Box>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
