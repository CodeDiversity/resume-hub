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
  Grid,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  CheckCircle as SavedIcon,
  Edit as EditIcon,
  ErrorOutline as UnsavedIcon,
} from '@mui/icons-material';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { getProfile, updateProfile, type Profile, type UpdateProfileDto } from '@/services/profile';
import ProfileReadOnlyView from '@/pages/ProfileReadOnlyView';

function SkeletonProfile() {
  return (
    <Box sx={{ p: 3 }}>
      <Card sx={{ maxWidth: 860, mx: 'auto' }}>
        <CardContent>
          <Stack spacing={3}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Skeleton variant="text" width={150} height={40} />
              <Skeleton variant="rectangular" width={80} height={36} />
            </Box>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, md: 7 }}>
                <Stack spacing={2}>
                  <Skeleton variant="text" width="40%" height={32} />
                  <Skeleton variant="rectangular" height={60} />
                  <Skeleton variant="rectangular" height={60} />
                  <Skeleton variant="rectangular" height={60} />
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 5 }}>
                <Stack spacing={3}>
                  <Stack spacing={2}>
                    <Skeleton variant="text" width="40%" height={32} />
                    <Skeleton variant="rectangular" height={60} />
                  </Stack>
                  <Stack spacing={2}>
                    <Skeleton variant="text" width="40%" height={32} />
                    <Skeleton variant="rectangular" height={60} />
                    <Skeleton variant="rectangular" height={60} />
                  </Stack>
                </Stack>
              </Grid>
            </Grid>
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
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  const bypassNextBlockedNavigation = useRef(false);

  const initialFormState = useMemo(() => (profile ? toFormState(profile) : emptyFormState), [profile]);
  const isDirty = editMode && JSON.stringify(formState) !== JSON.stringify(initialFormState);

  useEffect(() => {
    if (isDirty && saveStatus === 'saved') {
      setSaveStatus('idle');
    }
  }, [isDirty, saveStatus]);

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
    setSaveStatus('idle');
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
      setSaveStatus('saving');
      const updated = await updateProfile(payload);
      setProfile(updated);
      setFormState(toFormState(updated));
      setEditMode(false);
      setSaveStatus('saved');
      setSaveSuccessMessage('Profile saved successfully');
      dispatch(
        showSnackbar({
          message: 'Profile updated successfully',
          severity: 'success',
        }),
      );
      
      setTimeout(() => {
        setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev));
      }, 3000);
    } catch (err) {
      setSaveStatus('idle');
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
      <Box sx={{ p: 3, maxWidth: 860, mx: 'auto' }}>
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
      <Box sx={{ p: 3, maxWidth: 860, mx: 'auto' }}>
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
      <Card sx={{ maxWidth: 860, mx: 'auto' }}>
        <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
          <Stack spacing={5}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'flex-start' }, gap: { xs: 2, sm: 0 } }}>
              <Box>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 800, letterSpacing: -0.5, color: 'text.primary' }}>
                  Profile
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {!editMode
                    ? "Manage your personal and professional information"
                    : "Edit your personal and professional details"}
                </Typography>

                {/* Status Indicator */}
                <Box sx={{ minHeight: 24, mt: 1.5 }}>
                  {saveStatus === 'saving' && (
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'primary.main' }}>
                      <CircularProgress size={14} color="inherit" thickness={6} aria-label="Saving profile" />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Saving profile...
                      </Typography>
                    </Stack>
                  )}
                  {saveStatus === 'saved' && (
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'success.main' }}>
                      <SavedIcon sx={{ fontSize: 16 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Changes saved
                      </Typography>
                    </Stack>
                  )}
                  {saveStatus === 'idle' && isDirty && (
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'warning.main' }}>
                      <UnsavedIcon sx={{ fontSize: 16 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Unsaved changes
                      </Typography>
                    </Stack>
                  )}
                </Box>
              </Box>
              {!editMode ? (
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={handleStartEditing}
                  sx={{
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    boxShadow: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                    alignSelf: { xs: 'stretch', sm: 'flex-start' },
                    textAlign: 'center'
                  }}
                >
                  Edit Profile
                </Button>
              ) : null}
            </Box>

            {saveSuccessMessage ? <Alert severity="success" sx={{ mb: 1 }}>{saveSuccessMessage}</Alert> : null}

            {!editMode ? (
              <ProfileReadOnlyView profile={profile} />
            ) : (
              <Stack spacing={4}>
                <Grid container spacing={{ xs: 3, md: 6 }}>
                  <Grid size={{ xs: 12, md: 7 }}>
                    <Stack spacing={4}>
                      <Box component="section">
                        <Typography
                          id="profile-identity-heading"
                          variant="subtitle2"
                          component="h2"
                          sx={{ fontWeight: 700, mb: 3, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1.5, fontSize: '0.7rem' }}
                        >
                          Identity
                        </Typography>
                        <Stack spacing={3}>
                          <TextField
                            label="Full Name"
                            placeholder="e.g. John Doe"
                            value={formState.fullName}
                            onChange={(event) => handleFieldChange('fullName', event.target.value)}
                            onBlur={() => handleFieldBlur('fullName')}
                            fullWidth
                          />
                          <TextField
                            label="Email Address"
                            placeholder="e.g. john@example.com"
                            value={formState.email}
                            fullWidth
                            disabled
                            helperText="Email cannot be changed"
                          />
                          <TextField
                            label="Phone Number"
                            placeholder="e.g. +1 555-0123"
                            value={formState.phone}
                            onChange={(event) => handleFieldChange('phone', event.target.value)}
                            onBlur={() => handleFieldBlur('phone')}
                            fullWidth
                          />
                        </Stack>
                      </Box>
                    </Stack>
                  </Grid>

                  <Grid size={{ xs: 12, md: 5 }}>
                    <Stack spacing={5}>
                      <Box component="section">
                        <Typography
                          id="profile-location-heading"
                          variant="subtitle2"
                          component="h2"
                          sx={{ fontWeight: 700, mb: 3, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1.5, fontSize: '0.7rem' }}
                        >
                          Location
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid size={{ xs: 12, sm: 8 }}>
                            <TextField
                              label="City"
                              placeholder="e.g. San Francisco"
                              value={formState.city}
                              onChange={(event) => handleFieldChange('city', event.target.value)}
                              onBlur={() => handleFieldBlur('city')}
                              fullWidth
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 4 }}>
                            <TextField
                              label="State"
                              placeholder="e.g. CA"
                              value={formState.state}
                              onChange={(event) => handleFieldChange('state', event.target.value)}
                              onBlur={() => handleFieldBlur('state')}
                              fullWidth
                            />
                          </Grid>
                        </Grid>
                      </Box>

                      <Box component="section">
                        <Typography
                          id="profile-links-heading"
                          variant="subtitle2"
                          component="h2"
                          sx={{ fontWeight: 700, mb: 3, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1.5, fontSize: '0.7rem' }}
                        >
                          Professional Links
                        </Typography>
                        <Stack spacing={3}>
                          <TextField
                            label="LinkedIn URL"
                            placeholder="https://linkedin.com/in/username"
                            value={formState.linkedInUrl}
                            onChange={(event) => handleFieldChange('linkedInUrl', event.target.value)}
                            onBlur={() => handleFieldBlur('linkedInUrl')}
                            error={Boolean(touched.linkedInUrl && formErrors.linkedInUrl)}
                            helperText={touched.linkedInUrl ? formErrors.linkedInUrl : ''}
                            fullWidth
                          />
                          <TextField
                            label="Portfolio URL"
                            placeholder="https://yourportfolio.com"
                            value={formState.portfolioUrl}
                            onChange={(event) => handleFieldChange('portfolioUrl', event.target.value)}
                            onBlur={() => handleFieldBlur('portfolioUrl')}
                            error={Boolean(touched.portfolioUrl && formErrors.portfolioUrl)}
                            helperText={touched.portfolioUrl ? formErrors.portfolioUrl : ''}
                            fullWidth
                          />
                        </Stack>
                      </Box>
                    </Stack>
                  </Grid>
                </Grid>

                <Box sx={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: { xs: 1.5, sm: 2 },
                  pt: 2,
                  borderTop: 1,
                  borderColor: 'divider',
                  flexDirection: { xs: 'column-reverse', sm: 'row' }
                }}>
                  <Button
                    variant="outlined"
                    onClick={handleCancel}
                    disabled={saving}
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 3,
                      width: { xs: '100%', sm: 'auto' }
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={saving}
                    sx={{
                      borderRadius: 2,
                      px: { xs: 3, sm: 4 },
                      textTransform: 'none',
                      fontWeight: 600,
                      width: { xs: '100%', sm: 'auto' }
                    }}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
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
        <DialogActions sx={{ p: 2.5, pt: 1.5 }}>
          <Button
            onClick={() => {
              setPendingNavigation(null);
              setDiscardDialogOpen(false);
            }}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Keep editing
          </Button>
          <Button color="error" variant="contained" onClick={handleDiscardChanges} sx={{ borderRadius: 2 }}>
            Discard
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
