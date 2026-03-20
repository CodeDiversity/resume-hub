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
  Link,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useLoginMutation } from '@/features/auth/authApi';
import { getOnboardingCompleted } from '@/hooks/useOnboarding';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { LoginSchema } from '@shared/forms/auth.schema';
import type { LoginDto } from '@shared/forms/auth.schema';

export default function LoginForm() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [login, { isLoading, error }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginDto>({
    resolver: zodResolver(LoginSchema),
    mode: 'all',
  });

  const onSubmit = async (data: LoginDto) => {
    try {
      await login(data).unwrap();
      dispatch(showSnackbar({ message: 'Login successful!', severity: 'success' }));
      // Check onboarding status and redirect accordingly
      const storedUser = localStorage.getItem('auth_user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        const completed = getOnboardingCompleted(user.id);
        navigate(completed ? '/dashboard' : '/onboarding');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      dispatch(showSnackbar({
        message: err instanceof Error ? err.message : 'Login failed',
        severity: 'error'
      }));
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
      <Typography variant="h5" component="h1" gutterBottom>
        Sign In
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {(error as Error)?.message || 'Login failed'}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <TextField
          label="Email"
          type="email"
          fullWidth
          required
          {...register('email')}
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
          {...register('password')}
          error={!!errors.password}
          helperText={errors.password?.message}
          margin="normal"
          autoComplete="current-password"
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={isLoading}
          sx={{ mt: 3, mb: 2 }}
        >
          {isLoading ? <CircularProgress size={24} /> : 'Sign In'}
        </Button>

        <Button
          fullWidth
          variant="text"
          onClick={() => navigate('/register')}
        >
          Don't have an account? Sign Up
        </Button>

        <Box sx={{ mt: 1, textAlign: 'center' }}>
          <Link
            component="button"
            variant="body2"
            onClick={() => navigate('/forgot-password')}
            sx={{ cursor: 'pointer' }}
          >
            Forgot Password?
          </Link>
        </Box>
      </Box>
    </Paper>
  );
}
