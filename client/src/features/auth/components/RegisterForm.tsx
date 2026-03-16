import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  CircularProgress,
  Paper,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useRegisterMutation } from '@/features/auth/authApi';
import { getOnboardingCompleted } from '@/hooks/useOnboarding';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { RegisterSchema } from '@/features/auth/schemas/auth.schema';
import type { RegisterDto } from '@/features/auth/schemas/auth.schema';

export default function RegisterForm() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [register, { isLoading, error }] = useRegisterMutation();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterDto>({
    resolver: zodResolver(RegisterSchema),
    mode: 'onBlur',
  });

  const onSubmit = async (data: RegisterDto) => {
    try {
      await register(data).unwrap();
      dispatch(showSnackbar({ message: 'Registration successful!', severity: 'success' }));
      // New users always go to onboarding after registration
      const storedUser = localStorage.getItem('auth_user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        const completed = getOnboardingCompleted(user.id);
        navigate(completed ? '/dashboard' : '/onboarding');
      } else {
        navigate('/onboarding');
      }
    } catch (err) {
      dispatch(showSnackbar({
        message: err instanceof Error ? err.message : 'Registration failed',
        severity: 'error'
      }));
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
      <Typography variant="h5" component="h1" gutterBottom>
        Create Account
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {(error as Error)?.message || 'Registration failed'}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <TextField
          label="Email"
          type="email"
          fullWidth
          required
          {...registerField('email')}
          error={!!errors.email}
          helperText={errors.email?.message}
          margin="normal"
          autoComplete="email"
        />

        <TextField
          label="Password"
          type="password"
          fullWidth
          required
          {...registerField('password')}
          error={!!errors.password}
          helperText={errors.password?.message || 'Minimum 6 characters'}
          margin="normal"
          autoComplete="new-password"
        />

        <TextField
          label="Confirm Password"
          type="password"
          fullWidth
          required
          {...registerField('confirmPassword')}
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword?.message}
          margin="normal"
          autoComplete="new-password"
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={isLoading}
          sx={{ mt: 3, mb: 2 }}
        >
          {isLoading ? <CircularProgress size={24} /> : 'Create Account'}
        </Button>

        <Button
          fullWidth
          variant="text"
          onClick={() => navigate('/login')}
        >
          Already have an account? Sign In
        </Button>
      </Box>
    </Paper>
  );
}
