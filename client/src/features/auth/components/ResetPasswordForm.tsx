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
import { useParams } from 'react-router-dom';
import { useResetPasswordMutation } from '@/features/auth/authApi';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { ResetPasswordSchema } from '@shared/forms/auth.schema';
import type { ResetPasswordDto } from '@shared/forms/auth.schema';

export default function ResetPasswordForm() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [resetPassword, { isLoading, error }] = useResetPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordDto>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: { token: token || '' },
    mode: 'all',
  });

  const onSubmit = async (data: ResetPasswordDto) => {
    try {
      await resetPassword({ token: data.token, newPassword: data.newPassword, confirmPassword: data.confirmPassword }).unwrap();
      dispatch(showSnackbar({ message: 'Password reset successful!', severity: 'success' }));
      navigate('/login');
    } catch (err) {
      dispatch(showSnackbar({
        message: err instanceof Error ? err.message : 'Failed to reset password',
        severity: 'error',
      }));
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
      <Typography variant="h5" component="h1" gutterBottom>
        Reset Password
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Enter your new password below.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {(error as Error)?.message || 'Failed to reset password'}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <TextField
          label="New Password"
          type="password"
          fullWidth
          required
          {...register('newPassword')}
          error={!!errors.newPassword}
          helperText={errors.newPassword?.message || 'Minimum 6 characters'}
          margin="normal"
          autoComplete="new-password"
        />

        <TextField
          label="Confirm Password"
          type="password"
          fullWidth
          required
          {...register('confirmPassword')}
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
          {isLoading ? <CircularProgress size={24} /> : 'Reset Password'}
        </Button>
      </Box>
    </Paper>
  );
}
