import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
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
import { useGetApplicationsQuery } from '@/features/applications/applicationsApi';
import { useGetInterviewsQuery } from '@/features/interviews/interviewsApi';
import { useDashboardMetrics } from '@/features/dashboard/hooks/useDashboardMetrics';
import { useRecentActivity } from '@/features/dashboard/hooks/useRecentActivity';
import { useUpcomingInterviews } from '@/features/dashboard/hooks/useUpcomingInterviews';
import { showSnackbar } from '@/features/ui/uiSlice';
import { ApplicationOverview } from '@/features/dashboard/components/ApplicationOverview';
import { QuickStats } from '@/features/dashboard/components/QuickStats';
import { RecentActivityFeed } from '@/features/dashboard/components/RecentActivityFeed';
import { UpcomingInterviews } from '@/features/dashboard/components/UpcomingInterviews';

interface ShareToastState {
  open: boolean;
  url: string;
  resumeName: string;
}

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  // Load applications, interviews, and resumes in parallel
  const { data: applications = [], isLoading: appsLoading, isError: appsError } = useGetApplicationsQuery();
  const { data: interviews = [], isLoading: interviewsLoading, isError: interviewsError } = useGetInterviewsQuery();
  const { data: resumes = [], isLoading: resumesLoading, isError: resumesError } = useGetResumesQuery();

  const [togglePublicVisibility, { isLoading: isToggling }] = useTogglePublicVisibilityMutation();
  const [pendingResumeId, setPendingResumeId] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState<ShareToastState>({
    open: false,
    url: '',
    resumeName: '',
  });

  // Dashboard metrics hooks
  const { distribution, stats: quickStats } = useDashboardMetrics(applications);
  const { activityItems } = useRecentActivity(applications, interviews);
  const { upcomingInterviews } = useUpcomingInterviews(applications, interviews);

  // Loading and error states
  const isLoading = appsLoading || interviewsLoading || resumesLoading;
  const isError = appsError || interviewsError || resumesError;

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

  const handleActivityItemClick = (applicationId: string) => {
    navigate(`/applications?id=${applicationId}`);
  };

  return (
    <Box sx={{ flexGrow: 1, p: 4 }}>
      {/* Hero / Welcome */}
      <Typography variant="h4" gutterBottom>
        Welcome{user?.email ? `, ${user.email}` : ''}!
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Track your job search progress and manage your resumes.
      </Typography>

      {/* Loading state */}
      {isLoading ? (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">
            Loading dashboard...
          </Typography>
        </Stack>
      ) : null}

      {/* Error state */}
      {isError ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load dashboard data. Please try again.
        </Alert>
      ) : null}

      {/* Metrics Section - leads the page */}
      {!isLoading && !isError && (
        <>
          {/* Quick Stats */}
          <Box sx={{ mb: 3 }}>
            <QuickStats stats={quickStats} />
          </Box>

          {/* Application Overview and Upcoming Interviews side by side */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
              gap: 3,
              mb: 3,
            }}
          >
            <ApplicationOverview stageSummaries={distribution.stages} />
            <UpcomingInterviews
              upcomingInterviews={upcomingInterviews}
              onItemClick={handleActivityItemClick}
            />
          </Box>

          {/* Recent Activity */}
          <Box sx={{ mb: 4 }}>
            <RecentActivityFeed
              activityItems={activityItems}
              onItemClick={handleActivityItemClick}
            />
          </Box>

          {/* Resume Management Section - below metrics */}
          <Divider sx={{ my: 4 }} />

          <Typography variant="h5" gutterBottom>
            Resume Management
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Manage your resumes and control which ones are publicly shareable.
          </Typography>

          {resumes.length === 0 ? (
            <Paper variant="outlined">
              <List disablePadding>
                <ListItem>
                  <ListItemText
                    primary="No resumes yet"
                    secondary="Create a resume to enable public sharing."
                  />
                </ListItem>
              </List>
            </Paper>
          ) : (
            <Paper variant="outlined">
              <List disablePadding>
                {resumes.map((resume) => {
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
                })}
              </List>
            </Paper>
          )}
        </>
      )}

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
