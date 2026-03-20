import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ProfileSchema, type ProfileDto } from '@shared/forms/profile.schema';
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

const emptyFormValues: ProfileDto = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  state: '',
  linkedInUrl: '',
  portfolioUrl: '',
};

function toFormValues(profile: Profile): ProfileDto {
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

function normalizeOptionalUrl(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }

  return trimmed.startsWith('http://') || trimmed.startsWith('https://')
    ? trimmed
    : `https://${trimmed}`;
}

function buildUpdatePayload(form: ProfileDto): UpdateProfileDto {
  return {
    fullName: cleanOptionalText(form.fullName),
    phone: cleanOptionalText(form.phone ?? ''),
    city: cleanOptionalText(form.city ?? ''),
    state: cleanOptionalText(form.state ?? ''),
    linkedInUrl: normalizeOptionalUrl(form.linkedInUrl ?? ''),
    portfolioUrl: normalizeOptionalUrl(form.portfolioUrl ?? ''),
  };
}

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  const bypassNextBlockedNavigation = useRef(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty: formIsDirty },
  } = useForm<ProfileDto>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: emptyFormValues,
    mode: 'onBlur',
  });

  const formValues = watch();
  const initialFormValues = useMemo(() => (profile ? toFormValues(profile) : emptyFormValues), [profile]);
  const isDirty = editMode && JSON.stringify(formValues) !== JSON.stringify(initialFormValues);

  useEffect(() => {
    if (isDirty && saveStatus === 'saved') {
      setSaveStatus('idle');
    }
  }, [isDirty, saveStatus]);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getProfile();
      setProfile(result);
      if (result) {
        reset(toFormValues(result));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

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

  const handleStartEditing = () => {
    setSaveSuccessMessage(null);
    if (profile) {
      reset(toFormValues(profile));
    }
    setEditMode(true);
  };

  const handleCancel = () => {
    if (isDirty || formIsDirty) {
      setPendingNavigation(null);
      setDiscardDialogOpen(true);
      return;
    }

    setEditMode(false);
  };

  const handleDiscardChanges = () => {
    if (!profile) {
      return;
    }

    reset(toFormValues(profile));
    setDiscardDialogOpen(false);
    setEditMode(false);

    pendingNavigation?.();
    setPendingNavigation(null);
  };

  const onSubmit = async (data: ProfileDto) => {
    if (!profile) {
      return;
    }

    try {
      setSaving(true);
      setSaveStatus('saving');
      const payload = buildUpdatePayload(data);
      const updated = await updateProfile(payload);
      setProfile(updated);
      reset(toFormValues(updated));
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
              <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={4}>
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
                          <Controller
                            name="fullName"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                label="Full Name"
                                placeholder="e.g. John Doe"
                                error={!!errors.fullName}
                                helperText={errors.fullName?.message}
                                fullWidth
                              />
                            )}
                          />
                          <Controller
                            name="email"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                label="Email Address"
                                placeholder="e.g. john@example.com"
                                fullWidth
                                disabled
                                helperText="Email cannot be changed"
                              />
                            )}
                          />
                          <Controller
                            name="phone"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                label="Phone Number"
                                placeholder="e.g. +1 555-0123"
                                error={!!errors.phone}
                                helperText={errors.phone?.message}
                                fullWidth
                              />
                            )}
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
                            <Controller
                              name="city"
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  label="City"
                                  placeholder="e.g. San Francisco"
                                  error={!!errors.city}
                                  helperText={errors.city?.message}
                                  fullWidth
                                />
                              )}
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 4 }}>
                            <Controller
                              name="state"
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  label="State"
                                  placeholder="e.g. CA"
                                  error={!!errors.state}
                                  helperText={errors.state?.message}
                                  fullWidth
                                />
                              )}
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
                          <Controller
                            name="linkedInUrl"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                label="LinkedIn URL"
                                placeholder="https://linkedin.com/in/username"
                                error={!!errors.linkedInUrl}
                                helperText={errors.linkedInUrl?.message}
                                fullWidth
                              />
                            )}
                          />
                          <Controller
                            name="portfolioUrl"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                label="Portfolio URL"
                                placeholder="https://yourportfolio.com"
                                error={!!errors.portfolioUrl}
                                helperText={errors.portfolioUrl?.message}
                                fullWidth
                              />
                            )}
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
                    type="submit"
                    variant="contained"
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
