import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  Snackbar,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  useGetResumesQuery,
  useTogglePublicVisibilityMutation,
} from '@/features/resumes/resumesApi';
import { showSnackbar } from '@/features/ui/uiSlice';

interface ShareToastState {
  open: boolean;
  url: string;
  resumeName: string;
}

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { data: resumes = [], isLoading, isError } = useGetResumesQuery();
  const [togglePublicVisibility, { isLoading: isToggling }] = useTogglePublicVisibilityMutation();
  const [pendingResumeId, setPendingResumeId] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState<ShareToastState>({
    open: false,
    url: '',
    resumeName: '',
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareToast.url);
      dispatch(showSnackbar({ message: 'Public link copied to clipboard', severity: 'success' }));
      setShareToast((prev) => ({ ...prev, open: false }));
    } catch {
      dispatch(showSnackbar({ message: 'Failed to copy link', severity: 'error' }));
    }
  };

  const handleToggleVisibility = async (id: string, nextIsPublic: boolean) => {
    setPendingResumeId(id);
    try {
      const updatedResume = await togglePublicVisibility({ id, isPublic: nextIsPublic }).unwrap();

      if (nextIsPublic) {
        if (!updatedResume.publicSlug) {
          dispatch(showSnackbar({ message: 'Resume is public, but no share link is available yet', severity: 'warning' }));
          return;
        }

        setShareToast({
          open: true,
          url: `${window.location.origin}/public/resumes/${updatedResume.publicSlug}`,
          resumeName: updatedResume.name,
        });
        return;
      }

      dispatch(showSnackbar({ message: `"${updatedResume.name}" is now private`, severity: 'success' }));
    } catch {
      dispatch(showSnackbar({ message: 'Failed to update resume visibility', severity: 'error' }));
    } finally {
      setPendingResumeId(null);
    }
  };

  return (
    <Box sx={{ flexGrow: 1, p: 4 }}>
      <Typography variant="h4" gutterBottom>
        Welcome{user?.email ? `, ${user.email}` : ''}!
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Manage your resumes and control which ones are publicly shareable.
      </Typography>

      {isLoading ? (
        <Stack direction="row" spacing={1} alignItems="center">
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">
            Loading resumes...
          </Typography>
        </Stack>
      ) : null}

      {isError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load resumes.
        </Alert>
      ) : null}

      {!isLoading && !isError ? (
        <Paper variant="outlined">
          <List disablePadding>
            {resumes.length === 0 ? (
              <ListItem>
                <ListItemText
                  primary="No resumes yet"
                  secondary="Create a resume to enable public sharing."
                />
              </ListItem>
            ) : (
              resumes.map((resume) => {
                const rowBusy = isToggling && pendingResumeId === resume.id;

                return (
                  <ListItem
                    key={resume.id}
                    divider
                    secondaryAction={(
                      <Stack direction="row" spacing={1} alignItems="center">
                        {rowBusy ? <CircularProgress size={18} /> : null}
                        <Switch
                          checked={Boolean(resume.isPublic)}
                          disabled={rowBusy}
                          onChange={(_, checked) => {
                            void handleToggleVisibility(resume.id, checked);
                          }}
                          inputProps={{
                            'aria-label': `Toggle ${resume.name} public visibility`,
                          }}
                        />
                      </Stack>
                    )}
                  >
                    <ListItemText
                      primary={resume.name}
                      secondary={resume.isPublic ? 'Public sharing enabled' : 'Private'}
                    />
                  </ListItem>
                );
              })
            )}
          </List>
        </Paper>
      ) : null}

      <Snackbar
        open={shareToast.open}
        autoHideDuration={7000}
        onClose={() => {
          setShareToast((prev) => ({ ...prev, open: false }));
        }}
      >
        <Alert
          severity="success"
          onClose={() => {
            setShareToast((prev) => ({ ...prev, open: false }));
          }}
          action={(
            <Button color="inherit" size="small" onClick={() => void handleCopyLink()}>
              Copy Link
            </Button>
          )}
        >
          {`"${shareToast.resumeName}" is public and ready to share.`}
        </Alert>
      </Snackbar>
    </Box>
  );
}
