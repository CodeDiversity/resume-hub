import { Box, Typography } from '@mui/material';
import RegisterForm from '../features/auth/components/RegisterForm';

export default function Register() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 3 }}>
        Resume Hub
      </Typography>
      <RegisterForm />
    </Box>
  );
}
