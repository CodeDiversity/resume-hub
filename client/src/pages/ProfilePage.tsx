import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { getProfile, updateProfile, type Profile, type UpdateProfileDto } from '@/services/profile';

function SkeletonProfile() {
  return (
    <Box sx={{ p: 3 }}>
      <Card sx={{ maxWidth: 760, mx: 'auto' }}>
        <CardContent>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Skeleton variant="text" width={150} height={40} />
              <Skeleton variant="rectangular" width={80} height={36} />
            </Box>
            <Stack spacing={1.25}>
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="text" width="40%" height={24} />
              <Skeleton variant="text" width="50%" height={24} />
              <Skeleton variant="text" width="45%" height={24} />
              <Skeleton variant="text" width="70%" height={24} />
              <Skeleton variant="text" width="65%" height={24} />
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

interface ProfileFormState {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  linkedInUrl: string;
  portfolioUrl: string;
}

type ProfileFormField = keyof ProfileFormState;
type FormErrors = Partial<Record<ProfileFormField, string>>;
type TouchedFields = Partial<Record<ProfileFormField, boolean>>;

const emptyFormState: ProfileFormState = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  state: '',
  linkedInUrl: '',
  portfolioUrl: '',
};

function toFormState(profile: Profile): ProfileFormState {
  return {
    fullName: profile.fullName ?? '',
    email: profile.email,
    phone: profile.phone ?? '',
    city: profile.city ?? '',
    state: profile.state ?? '',
    linkedInUrl: profile.linkedInUrl ?? '',
    portfolioUrl: profile.portfolioUrl ?? '',
  };
}

function cleanOptionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function canonicalizeUrl(url: URL): string {
  const trimmedPath = url.pathname === '/' ? '' : url.pathname.replace(/\/+$/, '');
  return `${url.protocol}//${url.host}${trimmedPath}${url.search}${url.hash}`;
}

function normalizeUrlValue(rawValue: string, field: 'linkedInUrl' | 'portfolioUrl'): { normalized: string; error: string | null } {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { normalized: '', error: null };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        normalized: rawValue,
        error: field === 'linkedInUrl' ? 'Enter a valid LinkedIn URL' : 'Enter a valid portfolio URL',
      };
    }

    return { normalized: canonicalizeUrl(parsed), error: null };
  } catch {
    return {
      normalized: rawValue,
      error: field === 'linkedInUrl' ? 'Enter a valid LinkedIn URL' : 'Enter a valid portfolio URL',
    };
  }
}

function buildUpdatePayload(form: ProfileFormState): { payload: UpdateProfileDto; errors: FormErrors; normalizedUrls: Pick<ProfileFormState, 'linkedInUrl' | 'portfolioUrl'> } {
  const linkedInResult = normalizeUrlValue(form.linkedInUrl, 'linkedInUrl');
  const portfolioResult = normalizeUrlValue(form.portfolioUrl, 'portfolioUrl');
  const errors: FormErrors = {};

  if (linkedInResult.error) {
    errors.linkedInUrl = linkedInResult.error;
  }
  if (portfolioResult.error) {
    errors.portfolioUrl = portfolioResult.error;
  }

  const normalizedUrls = {
    linkedInUrl: linkedInResult.normalized,
    portfolioUrl: portfolioResult.normalized,
  };

  return {
    payload: {
      fullName: cleanOptionalText(form.fullName),
      phone: cleanOptionalText(form.phone),
      city: cleanOptionalText(form.city),
      state: cleanOptionalText(form.state),
      linkedInUrl: cleanOptionalText(linkedInResult.normalized),
      portfolioUrl: cleanOptionalText(portfolioResult.normalized),
    },
    errors,
    normalizedUrls,
  };
}

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [formState, setFormState] = useState<ProfileFormState>(emptyFormState);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  const bypassNextBlockedNavigation = useRef(false);

  const initialFormState = useMemo(() => (profile ? toFormState(profile) : emptyFormState), [profile]);
  const isDirty = editMode && JSON.stringify(formState) !== JSON.stringify(initialFormState);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getProfile();
      setProfile(result);
      if (result) {
        setFormState(toFormState(result));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
  }, []);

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

  const handleFieldChange = (field: ProfileFormField, value: string) => {
    setSaveSuccessMessage(null);
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleFieldBlur = (field: ProfileFormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    if (field !== 'linkedInUrl' && field !== 'portfolioUrl') {
      return;
    }

    const validation = normalizeUrlValue(formState[field], field);
    setFormErrors((prev) => ({
      ...prev,
      [field]: validation.error ?? undefined,
    }));

    if (!validation.error && validation.normalized !== formState[field]) {
      setFormState((prev) => ({ ...prev, [field]: validation.normalized }));
    }
  };

  const handleStartEditing = () => {
    setSaveSuccessMessage(null);
    setFormErrors({});
    setTouched({});
    setEditMode(true);
  };

  const handleCancel = () => {
    if (isDirty) {
      setPendingNavigation(null);
      setDiscardDialogOpen(true);
      return;
    }

    setFormErrors({});
    setTouched({});
    setEditMode(false);
  };

  const handleDiscardChanges = () => {
    if (!profile) {
      return;
    }

    setFormState(toFormState(profile));
    setFormErrors({});
    setTouched({});
    setDiscardDialogOpen(false);
    setEditMode(false);

    pendingNavigation?.();
    setPendingNavigation(null);
  };

  const handleSave = async () => {
    if (!profile) {
      return;
    }

    const allTouched: TouchedFields = {
      fullName: true,
      phone: true,
      city: true,
      state: true,
      linkedInUrl: true,
      portfolioUrl: true,
    };
    setTouched(allTouched);

    const { payload, errors, normalizedUrls } = buildUpdatePayload(formState);
    setFormState((prev) => ({
      ...prev,
      linkedInUrl: normalizedUrls.linkedInUrl,
      portfolioUrl: normalizedUrls.portfolioUrl,
    }));
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      setSaving(true);
      const updated = await updateProfile(payload);
      setProfile(updated);
      setFormState(toFormState(updated));
      setEditMode(false);
      setSaveSuccessMessage('Profile saved successfully');
      dispatch(
        showSnackbar({
          message: 'Profile updated successfully',
          severity: 'success',
        }),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update profile';
      dispatch(
        showSnackbar({
          message,
          severity: 'error',
        }),
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <SkeletonProfile />;
  }

  if (error) {
    return (
      <Box sx={{ p: 3, maxWidth: 760, mx: 'auto' }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadProfile()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  if (!profile) {
    return (
      <Box sx={{ p: 3, maxWidth: 760, mx: 'auto' }}>
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" onClick={() => void loadProfile()}>
              Retry
            </Button>
          }
        >
          Profile not found
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Card sx={{ maxWidth: 760, mx: 'auto' }}>
        <CardContent>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h4" component="h1">
                Profile
              </Typography>
              {!editMode ? (
                <Button variant="contained" onClick={handleStartEditing}>
                  Edit
                </Button>
              ) : null}
            </Box>

            {saveSuccessMessage ? <Alert severity="success">{saveSuccessMessage}</Alert> : null}

            {!editMode ? (
              <Stack spacing={1.25}>
                <Typography variant="h6">{formState.fullName || 'No name set'}</Typography>
                <Typography color="text.secondary">{formState.email}</Typography>
                <Typography>{formState.phone || 'No phone set'}</Typography>
                <Typography>
                  {[formState.city, formState.state].filter(Boolean).join(', ') || 'No location set'}
                </Typography>
                <Typography>{formState.linkedInUrl || 'No LinkedIn URL set'}</Typography>
                <Typography>{formState.portfolioUrl || 'No portfolio URL set'}</Typography>
              </Stack>
            ) : (
              <Stack spacing={2}>
                <TextField
                  label="Full Name"
                  value={formState.fullName}
                  onChange={(event) => handleFieldChange('fullName', event.target.value)}
                  onBlur={() => handleFieldBlur('fullName')}
                  fullWidth
                />
                <TextField label="Email" value={formState.email} fullWidth disabled />
                <TextField
                  label="Phone"
                  value={formState.phone}
                  onChange={(event) => handleFieldChange('phone', event.target.value)}
                  onBlur={() => handleFieldBlur('phone')}
                  fullWidth
                />
                <Stack direction="row" spacing={2}>
                  <TextField
                    label="City"
                    value={formState.city}
                    onChange={(event) => handleFieldChange('city', event.target.value)}
                    onBlur={() => handleFieldBlur('city')}
                    fullWidth
                  />
                  <TextField
                    label="State"
                    value={formState.state}
                    onChange={(event) => handleFieldChange('state', event.target.value)}
                    onBlur={() => handleFieldBlur('state')}
                    sx={{ width: 140 }}
                  />
                </Stack>
                <TextField
                  label="LinkedIn URL"
                  value={formState.linkedInUrl}
                  onChange={(event) => handleFieldChange('linkedInUrl', event.target.value)}
                  onBlur={() => handleFieldBlur('linkedInUrl')}
                  error={Boolean(touched.linkedInUrl && formErrors.linkedInUrl)}
                  helperText={touched.linkedInUrl ? formErrors.linkedInUrl : ''}
                  fullWidth
                />
                <TextField
                  label="Portfolio URL"
                  value={formState.portfolioUrl}
                  onChange={(event) => handleFieldChange('portfolioUrl', event.target.value)}
                  onBlur={() => handleFieldBlur('portfolioUrl')}
                  error={Boolean(touched.portfolioUrl && formErrors.portfolioUrl)}
                  helperText={touched.portfolioUrl ? formErrors.portfolioUrl : ''}
                  fullWidth
                />

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 1 }}>
                  <Button variant="outlined" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button variant="contained" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save'}
                  </Button>
                </Box>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Dialog
        open={discardDialogOpen}
        onClose={() => setDiscardDialogOpen(false)}
        aria-labelledby="discard-profile-dialog-title"
      >
        <DialogTitle id="discard-profile-dialog-title">Discard unsaved profile changes?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You have unsaved profile edits. Discard them and exit edit mode?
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
