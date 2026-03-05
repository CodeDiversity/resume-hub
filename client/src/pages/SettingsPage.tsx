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
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { setUser } from '@/features/auth/authSlice';
import { type AuthUser } from '@/services/auth';
import { updateEmail, type User } from '@/services/settings';

interface EmailFormState {
  newEmail: string;
  currentPassword: string;
}

type EmailFormField = keyof EmailFormState;
type FormErrors = Partial<Record<EmailFormField, string>>;
type TouchedFields = Partial<Record<EmailFormField, boolean>>;

const emptyFormState: EmailFormState = {
  newEmail: '',
  currentPassword: '',
};

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((state) => state.auth.user);
  const [saving, setSaving] = useState(false);
  const [formState, setFormState] = useState<EmailFormState>(emptyFormState);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  const bypassNextBlockedNavigation = useRef(false);

  const isDirty = formState.newEmail.trim() !== '' || formState.currentPassword.trim() !== '';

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
      setDiscardDialogOpen(true);
    };

    document.addEventListener('click', handleDocumentClick, true);
    return () => document.removeEventListener('click', handleDocumentClick, true);
  }, [isDirty]);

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
    setFormState(emptyFormState);
    setFormErrors({});
    setTouched({});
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

        {/* Password Change Card - Placeholder */}
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">Change Password</Typography>
              <Typography variant="body2" color="text.secondary">
                Password change functionality coming soon.
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Stack>

      <Dialog
        open={discardDialogOpen}
        onClose={() => setDiscardDialogOpen(false)}
        aria-labelledby="discard-settings-dialog-title"
      >
        <DialogTitle id="discard-settings-dialog-title">Discard unsaved changes?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You have unsaved email changes. Discard them?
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
