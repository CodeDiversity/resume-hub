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
import { useForgotPasswordMutation } from '@/features/auth/authApi';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { ForgotPasswordSchema } from '@shared/forms/auth.schema';
import type { ForgotPasswordDto } from '@shared/forms/auth.schema';

export default function ForgotPasswordForm() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [forgotPassword, { isLoading, error }] = useForgotPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordDto>({
    resolver: zodResolver(ForgotPasswordSchema),
    mode: 'all',
  });

  const onSubmit = async (data: ForgotPasswordDto) => {
    try {
      await forgotPassword(data).unwrap();
      dispatch(showSnackbar({
        message: 'If an account exists, you will receive a password reset email',
        severity: 'success',
      }));
    } catch (err) {
      dispatch(showSnackbar({
        message: err instanceof Error ? err.message : 'Something went wrong',
        severity: 'error',
      }));
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
      <Typography variant="h5" component="h1" gutterBottom>
        Forgot Password
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Enter your email address and we will send you a link to reset your password.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {(error as Error)?.message || 'Something went wrong'}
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

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={isLoading}
          sx={{ mt: 3, mb: 2 }}
        >
          {isLoading ? <CircularProgress size={24} /> : 'Send Reset Link'}
        </Button>

        <Button
          fullWidth
          variant="text"
          onClick={() => navigate('/login')}
        >
          Back to Sign In
        </Button>
      </Box>
    </Paper>
  );
}
