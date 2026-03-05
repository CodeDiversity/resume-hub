import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { setUser, logout } from '@/features/auth/authSlice';
import { type AuthUser } from '@/services/auth';
import { updateEmail, updatePassword, downloadData, deleteAccount, type User } from '@/services/settings';
import DeleteAccountDialog from '@/components/settings/DeleteAccountDialog';

interface EmailFormState {
  newEmail: string;
  currentPassword: string;
}

type EmailFormField = keyof EmailFormState;
type FormErrors = Partial<Record<EmailFormField, string>>;
type TouchedFields = Partial<Record<EmailFormField, boolean>>;

interface PasswordFormState {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
}

type PasswordFormField = keyof PasswordFormState;
type PasswordFormErrors = Partial<Record<PasswordFormField, string>>;
type PasswordTouchedFields = Partial<Record<PasswordFormField, boolean>>;

const emptyFormState: EmailFormState = {
  newEmail: '',
  currentPassword: '',
};

const emptyPasswordFormState: PasswordFormState = {
  currentPassword: '',
  newPassword: '',
  newPasswordConfirmation: '',
};

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authUser = useAppSelector((state) => state.auth.user);
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [formState, setFormState] = useState<EmailFormState>(emptyFormState);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [passwordSuccessMessage, setPasswordSuccessMessage] = useState<string | null>(null);

  // Password form state
  const [passwordFormState, setPasswordFormState] = useState<PasswordFormState>(emptyPasswordFormState);
  const [passwordFormErrors, setPasswordFormErrors] = useState<PasswordFormErrors>({});
  const [passwordTouched, setPasswordTouched] = useState<PasswordTouchedFields>({});

  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [discardType, setDiscardType] = useState<'email' | 'password'>('email');
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const bypassNextBlockedNavigation = useRef(false);

  const [downloading, setDownloading] = useState(false);

  const handleDownloadData = async () => {
    try {
      setDownloading(true);
      await downloadData();
      dispatch(showSnackbar({ message: 'Data export started', severity: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({
        message: err instanceof Error ? err.message : 'Failed to download data',
        severity: 'error'
      }));
    } finally {
      setDownloading(false);
    }
  };

  const handleDeleteAccount = async (password: string) => {
    try {
      await deleteAccount(password);
      bypassNextBlockedNavigation.current = true;
      dispatch(logout());
      navigate('/');
      dispatch(showSnackbar({ message: 'Account deleted successfully', severity: 'success' }));
    } catch (err) {
      // Re-throw to be handled by the dialog component's internal state
      throw err;
    }
  };

  const isDirty = formState.newEmail.trim() !== '' || formState.currentPassword.trim() !== '' ||
    passwordFormState.currentPassword.trim() !== '' ||
    passwordFormState.newPassword.trim() !== '' ||
    passwordFormState.newPasswordConfirmation.trim() !== '';

  const initialEmail = authUser?.email ?? '';

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty) {
        return;
      }

      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    if (!isDirty) {
      return;
    }

    const handleDocumentClick = (event: MouseEvent) => {
      if (bypassNextBlockedNavigation.current) {
        bypassNextBlockedNavigation.current = false;
        return;
      }

      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.shiftKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const anchorCandidate = target.closest('a[href]');
      if (!(anchorCandidate instanceof HTMLAnchorElement)) {
        return;
      }
      const anchor = anchorCandidate;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      if (anchor.target && anchor.target !== '_self') {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) {
        return;
      }

      if (window.location.pathname === nextUrl.pathname) {
        return;
      }

      event.preventDefault();
      setPendingNavigation(() => () => {
        bypassNextBlockedNavigation.current = true;
        anchor.click();
      });
      // Determine which form is dirty
      const emailDirty = formState.newEmail.trim() !== '' || formState.currentPassword.trim() !== '';
      setDiscardType(emailDirty ? 'email' : 'password');
      setDiscardDialogOpen(true);
    };

    document.addEventListener('click', handleDocumentClick, true);
    return () => document.removeEventListener('click', handleDocumentClick, true);
  }, [isDirty, formState, passwordFormState]);

  const validateField = (field: EmailFormField, value: string): string | null => {
    if (field === 'newEmail') {
      const trimmed = value.trim();
      if (!trimmed) {
        return 'New email is required';
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmed)) {
        return 'Please enter a valid email address';
      }
    }
    if (field === 'currentPassword') {
      const trimmed = value.trim();
      if (!trimmed) {
        return 'Current password is required';
      }
      if (trimmed.length < 8) {
        return 'Password must be at least 8 characters';
      }
    }
    return null;
  };

  const handleFieldChange = (field: EmailFormField, value: string) => {
    setSuccessMessage(null);
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleFieldBlur = (field: EmailFormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(field, formState[field]);
    setFormErrors((prev) => ({ ...prev, [field]: error ?? undefined }));
  };

  // Password validation
  const validatePasswordField = (field: PasswordFormField, value: string): string | null => {
    if (field === 'currentPassword') {
      const trimmed = value.trim();
      if (!trimmed) {
        return 'Current password is required';
      }
      if (trimmed.length < 8) {
        return 'Password must be at least 8 characters';
      }
    }
    if (field === 'newPassword') {
      const trimmed = value.trim();
      if (!trimmed) {
        return 'New password is required';
      }
      if (trimmed.length < 8) {
        return 'Password must be at least 8 characters';
      }
      // Check for at least one uppercase, lowercase, number, and special character
      const hasUpperCase = /[A-Z]/.test(trimmed);
      const hasLowerCase = /[a-z]/.test(trimmed);
      const hasNumber = /\d/.test(trimmed);
      const hasSpecialChar = /[@$!%*?&]/.test(trimmed);
      if (!hasUpperCase || !hasLowerCase || !hasNumber || !hasSpecialChar) {
        return 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)';
      }
    }
    if (field === 'newPasswordConfirmation') {
      const trimmed = value.trim();
      if (!trimmed) {
        return 'Please confirm your new password';
      }
      if (trimmed !== passwordFormState.newPassword) {
        return 'Passwords do not match';
      }
    }
    return null;
  };

  const handlePasswordFieldChange = (field: PasswordFormField, value: string) => {
    setPasswordSuccessMessage(null);
    setPasswordFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handlePasswordFieldBlur = (field: PasswordFormField) => {
    setPasswordTouched((prev) => ({ ...prev, [field]: true }));
    const error = validatePasswordField(field, passwordFormState[field]);
    setPasswordFormErrors((prev) => ({ ...prev, [field]: error ?? undefined }));
  };

  const handlePasswordSave = async () => {
    const allTouched: PasswordTouchedFields = {
      currentPassword: true,
      newPassword: true,
      newPasswordConfirmation: true,
    };
    setPasswordTouched(allTouched);

    // Validate all fields
    const errors: PasswordFormErrors = {
      currentPassword: validatePasswordField('currentPassword', passwordFormState.currentPassword) ?? undefined,
      newPassword: validatePasswordField('newPassword', passwordFormState.newPassword) ?? undefined,
      newPasswordConfirmation: validatePasswordField('newPasswordConfirmation', passwordFormState.newPasswordConfirmation) ?? undefined,
    };
    setPasswordFormErrors(errors);

    if (errors.currentPassword || errors.newPassword || errors.newPasswordConfirmation) {
      return;
    }

    try {
      setSavingPassword(true);
      await updatePassword({
        currentPassword: passwordFormState.currentPassword,
        newPassword: passwordFormState.newPassword,
        newPasswordConfirmation: passwordFormState.newPasswordConfirmation,
      });

      // Clear form and show success
      setPasswordFormState(emptyPasswordFormState);
      setPasswordTouched({});
      setPasswordFormErrors({});
      setPasswordSuccessMessage('Password updated successfully');
      dispatch(
        showSnackbar({
          message: 'Password updated successfully. Please log in with your new password.',
          severity: 'success',
        }),
      );

      // Dispatch logout and navigate to login
      dispatch(logout());
      navigate('/login');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update password';
      // Map field-level errors from backend
      if (message.toLowerCase().includes('current password')) {
        setPasswordFormErrors((prev) => ({ ...prev, currentPassword: message }));
      } else if (message.toLowerCase().includes('confirmation') || message.toLowerCase().includes('match')) {
        setPasswordFormErrors((prev) => ({ ...prev, newPasswordConfirmation: message }));
      } else if (message.toLowerCase().includes('uppercase') || message.toLowerCase().includes('lowercase') ||
                 message.toLowerCase().includes('number') || message.toLowerCase().includes('special')) {
        setPasswordFormErrors((prev) => ({ ...prev, newPassword: message }));
      } else {
        dispatch(
          showSnackbar({
            message,
            severity: 'error',
          }),
        );
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSave = async () => {
    const allTouched: TouchedFields = {
      newEmail: true,
      currentPassword: true,
    };
    setTouched(allTouched);

    const errors: FormErrors = {
      newEmail: validateField('newEmail', formState.newEmail) ?? undefined,
      currentPassword: validateField('currentPassword', formState.currentPassword) ?? undefined,
    };
    setFormErrors(errors);

    if (errors.newEmail || errors.currentPassword) {
      return;
    }

    try {
      setSaving(true);
      const updatedUser: User = await updateEmail({
        newEmail: formState.newEmail.trim(),
        currentPassword: formState.currentPassword,
      });

      // Update auth state with new email
      const authUserPayload: AuthUser = {
        id: updatedUser.id,
        email: updatedUser.email,
      };
      dispatch(setUser(authUserPayload));
      localStorage.setItem('auth_user', JSON.stringify(authUserPayload));

      setFormState(emptyFormState);
      setTouched({});
      setFormErrors({});
      setSuccessMessage('Email updated successfully');
      dispatch(
        showSnackbar({
          message: 'Email updated successfully',
          severity: 'success',
        }),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update email';
      // Extract field-level error from message patterns
      if (message.toLowerCase().includes('password')) {
        setFormErrors((prev) => ({ ...prev, currentPassword: message }));
      } else if (message.toLowerCase().includes('email')) {
        setFormErrors((prev) => ({ ...prev, newEmail: message }));
      } else {
        dispatch(
          showSnackbar({
            message,
            severity: 'error',
          }),
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    if (discardType === 'email') {
      setFormState(emptyFormState);
      setFormErrors({});
      setTouched({});
    } else {
      setPasswordFormState(emptyPasswordFormState);
      setPasswordFormErrors({});
      setPasswordTouched({});
    }
    setDiscardDialogOpen(false);

    pendingNavigation?.();
    setPendingNavigation(null);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3} sx={{ maxWidth: 600, mx: 'auto' }}>
        <Typography variant="h4" component="h1">
          Account Settings
        </Typography>

        {/* Email Change Card */}
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">Change Email</Typography>
              <Typography variant="body2" color="text.secondary">
                Current email: {initialEmail || 'Not set'}
              </Typography>

              {successMessage ? <Alert severity="success">{successMessage}</Alert> : null}

              <TextField
                label="New Email"
                value={formState.newEmail}
                onChange={(event) => handleFieldChange('newEmail', event.target.value)}
                onBlur={() => handleFieldBlur('newEmail')}
                error={Boolean(touched.newEmail && formErrors.newEmail)}
                helperText={touched.newEmail ? formErrors.newEmail : ''}
                fullWidth
                autoComplete="email"
              />

              <TextField
                label="Current Password"
                type="password"
                value={formState.currentPassword}
                onChange={(event) => handleFieldChange('currentPassword', event.target.value)}
                onBlur={() => handleFieldBlur('currentPassword')}
                error={Boolean(touched.currentPassword && formErrors.currentPassword)}
                helperText={touched.currentPassword ? formErrors.currentPassword : ''}
                fullWidth
                autoComplete="current-password"
              />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 1 }}>
                <Button
                  variant="contained"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Update Email'}
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Password Change Card */}
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">Change Password</Typography>
              <Typography variant="body2" color="text.secondary">
                Enter your current password and choose a new password.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                New password must contain at least 8 characters, an uppercase letter, lowercase letter, number, and special character (@$!%*?&).
              </Typography>

              {passwordSuccessMessage ? <Alert severity="success">{passwordSuccessMessage}</Alert> : null}

              <TextField
                label="Current Password"
                type="password"
                value={passwordFormState.currentPassword}
                onChange={(event) => handlePasswordFieldChange('currentPassword', event.target.value)}
                onBlur={() => handlePasswordFieldBlur('currentPassword')}
                error={Boolean(passwordTouched.currentPassword && passwordFormErrors.currentPassword)}
                helperText={passwordTouched.currentPassword ? passwordFormErrors.currentPassword : ''}
                fullWidth
                autoComplete="current-password"
              />

              <TextField
                label="New Password"
                type="password"
                value={passwordFormState.newPassword}
                onChange={(event) => handlePasswordFieldChange('newPassword', event.target.value)}
                onBlur={() => handlePasswordFieldBlur('newPassword')}
                error={Boolean(passwordTouched.newPassword && passwordFormErrors.newPassword)}
                helperText={passwordTouched.newPassword ? passwordFormErrors.newPassword : ''}
                fullWidth
                autoComplete="new-password"
              />

              <TextField
                label="Confirm New Password"
                type="password"
                value={passwordFormState.newPasswordConfirmation}
                onChange={(event) => handlePasswordFieldChange('newPasswordConfirmation', event.target.value)}
                onBlur={() => handlePasswordFieldBlur('newPasswordConfirmation')}
                error={Boolean(passwordTouched.newPasswordConfirmation && passwordFormErrors.newPasswordConfirmation)}
                helperText={passwordTouched.newPasswordConfirmation ? passwordFormErrors.newPasswordConfirmation : ''}
                fullWidth
                autoComplete="new-password"
              />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 1 }}>
                <Button
                  variant="contained"
                  onClick={handlePasswordSave}
                  disabled={savingPassword}
                >
                  {savingPassword ? 'Saving...' : 'Update Password'}
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Data Management Card */}
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">Data Management</Typography>
              <Typography variant="body2" color="text.secondary">
                Download a copy of your personal data in JSON format.
              </Typography>
              <Box>
                <Button 
                  variant="outlined" 
                  onClick={handleDownloadData}
                  disabled={downloading}
                >
                  {downloading ? 'Downloading...' : 'Download My Data (JSON)'}
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Danger Zone Card */}
        <Card sx={{ borderColor: 'error.main', border: 1 }}>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6" color="error.main">Danger Zone</Typography>
              <Typography variant="body2" color="text.secondary">
                Permanently delete your account and all associated data. This action cannot be undone.
              </Typography>
              <Box>
                <Button 
                  variant="contained" 
                  color="error"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  Delete Account
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Stack>

      <DeleteAccountDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteAccount}
      />

      <Dialog
        open={discardDialogOpen}
        onClose={() => setDiscardDialogOpen(false)}
        aria-labelledby="discard-settings-dialog-title"
      >
        <DialogTitle id="discard-settings-dialog-title">Discard unsaved changes?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {discardType === 'email'
              ? 'You have unsaved email changes. Discard them?'
              : 'You have unsaved password changes. Discard them?'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setPendingNavigation(null);
              setDiscardDialogOpen(false);
            }}
          >
            Keep editing
          </Button>
          <Button color="error" onClick={handleDiscardChanges}>
            Discard
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
