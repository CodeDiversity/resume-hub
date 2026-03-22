import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Popover,
  Snackbar,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  useGetResumesQuery,
  useTogglePublicVisibilityMutation,
  useDeleteResumeMutation,
  useCreateResumeMutation,
} from '@/features/resumes/resumesApi';
import { useGetApplicationsQuery } from '@/features/applications/applicationsApi';
import { useGetInterviewsQuery } from '@/features/interviews/interviewsApi';
import { useGetJobsQuery } from '@/features/jobs/jobsApi';
import { useDashboardMetrics } from '@/features/dashboard/hooks/useDashboardMetrics';
import { useRecentActivity } from '@/features/dashboard/hooks/useRecentActivity';
import { useUpcomingInterviews } from '@/features/dashboard/hooks/useUpcomingInterviews';
import { showSnackbar } from '@/features/ui/uiSlice';
import { ApplicationOverview } from '@/features/dashboard/components/ApplicationOverview';
import { QuickStats } from '@/features/dashboard/components/QuickStats';
import { RecentActivityFeed } from '@/features/dashboard/components/RecentActivityFeed';
import { UpcomingInterviews } from '@/features/dashboard/components/UpcomingInterviews';
import type { Resume } from '@/services/resumes';

dayjs.extend(relativeTime);

interface ShareToastState {
  open: boolean;
  url: string;
  resumeName: string;
}

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  // Load applications, interviews, resumes, and jobs in parallel
  const { data: applications = [], isLoading: appsLoading, isError: appsError } = useGetApplicationsQuery();
  const { data: interviews = [], isLoading: interviewsLoading, isError: interviewsError } = useGetInterviewsQuery();
  const { data: resumes = [], isLoading: resumesLoading, isError: resumesError } = useGetResumesQuery();
  const { data: jobs = [] } = useGetJobsQuery();

  const [togglePublicVisibility, { isLoading: isToggling }] = useTogglePublicVisibilityMutation();
  const [deleteResume] = useDeleteResumeMutation();
  const [createResume] = useCreateResumeMutation();
  const [pendingResumeId, setPendingResumeId] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState<ShareToastState>({
    open: false,
    url: '',
    resumeName: '',
  });

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState<Resume | null>(null);
  const [deleteCooldown, setDeleteCooldown] = useState(0);
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Undo snackbar state
  const [undoSnackbarOpen, setUndoSnackbarOpen] = useState(false);
  const [deletedResumeData, setDeletedResumeData] = useState<Resume | null>(null);

  // Usage popover state
  const [usageAnchorEl, setUsageAnchorEl] = useState<HTMLElement | null>(null);
  const [usageResumeId, setUsageResumeId] = useState<string | null>(null);

  // Compute linked applications for each resume
  const resumeApplicationsMap = useMemo(() => {
    const map: Record<string, typeof applications> = {};
    applications.forEach((app) => {
      if (app.resumeId) {
        if (!map[app.resumeId]) {
          map[app.resumeId] = [];
        }
        map[app.resumeId].push(app);
      }
    });
    return map;
  }, [applications]);

  // Compute job map
  const jobMap = useMemo(() => {
    const map: Record<string, typeof jobs[0]> = {};
    jobs.forEach((job) => {
      map[job.id] = job;
    });
    return map;
  }, [jobs]);

  // Dashboard metrics hooks
  const { distribution, stats: quickStats } = useDashboardMetrics(applications);
  const { activityItems } = useRecentActivity(applications, interviews);
  const { upcomingInterviews } = useUpcomingInterviews(applications, interviews);

  // Loading and error states
  const isLoading = appsLoading || interviewsLoading || resumesLoading;
  const isError = appsError || interviewsError || resumesError;

  // Delete cooldown timer
  useEffect(() => {
    if (deleteDialogOpen && deleteCooldown > 0) {
      cooldownRef.current = setInterval(() => {
        setDeleteCooldown((prev) => {
          if (prev <= 1) {
            if (cooldownRef.current) clearInterval(cooldownRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
  }, [deleteDialogOpen, deleteCooldown]);

  const handleOpenDeleteDialog = (resume: Resume) => {
    setResumeToDelete(resume);
    setDeleteDialogOpen(true);
    setDeleteCooldown(1);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setResumeToDelete(null);
    setDeleteCooldown(0);
    if (cooldownRef.current) clearInterval(cooldownRef.current);
  };

  const handleConfirmDelete = async () => {
    if (!resumeToDelete || deleteCooldown > 0) return;

    try {
      // Store data for undo
      setDeletedResumeData({
        ...resumeToDelete,
        createdAt: resumeToDelete.createdAt,
        updatedAt: resumeToDelete.updatedAt,
      });

      await deleteResume(resumeToDelete.id).unwrap();
      dispatch(showSnackbar({ message: 'Resume deleted', severity: 'success' }));
      handleCloseDeleteDialog();
      setUndoSnackbarOpen(true);
    } catch {
      dispatch(showSnackbar({ message: 'Failed to delete resume', severity: 'error' }));
    }
  };

  const handleUndoDelete = async () => {
    if (!deletedResumeData) return;

    try {
      await createResume({
        name: deletedResumeData.name,
        jobId: deletedResumeData.jobId || undefined,
        selectedBullets: deletedResumeData.selectedBullets,
        sections: deletedResumeData.sections,
        templateId: deletedResumeData.templateId,
        themeColor: deletedResumeData.themeColor,
        fontFamily: deletedResumeData.fontFamily,
      }).unwrap();
      dispatch(showSnackbar({ message: 'Resume restored', severity: 'success' }));
      setDeletedResumeData(null);
    } catch {
      dispatch(showSnackbar({ message: 'Failed to restore resume', severity: 'error' }));
    }
  };

  const handleUsageClick = (event: React.MouseEvent<HTMLElement>, resumeId: string) => {
    setUsageAnchorEl(event.currentTarget);
    setUsageResumeId(resumeId);
  };

  const handleUsageClose = () => {
    setUsageAnchorEl(null);
    setUsageResumeId(null);
  };

  const handleJobClick = (jobId: string) => {
    navigate(`/jobs?id=${jobId}`);
  };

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

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5">
              Resume Management
            </Typography>
            {resumes.length > 0 && (
              <Button
                variant="contained"
                onClick={() => navigate('/resumes/build')}
                sx={{ ml: 2 }}
              >
                + Build New
              </Button>
            )}
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Manage your resumes and control which ones are publicly shareable.
          </Typography>

          {resumes.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
              <Stack spacing={2} alignItems="center">
                <Typography variant="h6" color="text.secondary">
                  No resumes yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Create your first resume to start tracking your job applications.
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate('/resumes/build')}
                >
                  Build Your First Resume
                </Button>
              </Stack>
            </Paper>
          ) : (
            <Paper variant="outlined">
              <List disablePadding>
                {resumes.map((resume) => {
                  const rowBusy = isToggling && pendingResumeId === resume.id;
                  const linkedApps = resumeApplicationsMap[resume.id] || [];
                  const linkedJob = resume.jobId ? jobMap[resume.jobId] : null;

                  return (
                    <ListItem
                      key={resume.id}
                      divider
                      secondaryAction={(
                        <Stack direction="row" spacing={1} alignItems="center">
                          <IconButton
                            edge="end"
                            aria-label="Edit"
                            onClick={() => navigate(`/resumes/build?resume=${resume.id}`)}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            edge="end"
                            aria-label="Delete"
                            onClick={() => handleOpenDeleteDialog(resume)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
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
                        primary={
                          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Typography variant="body1">{resume.name}</Typography>
                            {linkedJob && (
                              <Chip
                                label={`Targeting ${linkedJob.company}`}
                                size="small"
                                onClick={() => handleJobClick(linkedJob.id)}
                                clickable
                                sx={{ cursor: 'pointer' }}
                              />
                            )}
                            {linkedApps.length > 0 && (
                              <Chip
                                label={`Used in ${linkedApps.length} app${linkedApps.length > 1 ? 's' : ''}`}
                                size="small"
                                color="primary"
                                variant="outlined"
                                onClick={(e) => handleUsageClick(e as React.MouseEvent<HTMLElement>, resume.id)}
                                clickable
                              />
                            )}
                          </Stack>
                        }
                        secondary={
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                            <Typography variant="body2" color="text.secondary">
                              Last modified {dayjs(resume.updatedAt).fromNow()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {resume.isPublic ? 'Public' : 'Private'}
                            </Typography>
                          </Stack>
                        }
                        secondaryTypographyProps={{ component: 'div' }}
                      />
                    </ListItem>
                  );
                })}
              </List>
            </Paper>
          )}
        </>
      )}

      {/* Cover Letter Templates Section */}
      <Divider sx={{ my: 4 }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">
          Cover Letter Templates
        </Typography>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={() => navigate('/cover-letter-templates')}
        >
          Manage Templates
        </Button>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Create and manage reusable cover letter templates for your job applications.
      </Typography>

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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Delete Resume</DialogTitle>
        <DialogContent>
          {resumeToDelete && (() => {
            const linkedApps = resumeApplicationsMap[resumeToDelete.id] || [];
            const hasCriticalApp = linkedApps.some(
              (app) => app.stage === 'INTERVIEW' || app.stage === 'OFFER'
            );
            const otherJobMap: Record<string, typeof jobs[0]> = {};
            linkedApps.forEach((app) => {
              if (app.jobId && !otherJobMap[app.jobId]) {
                otherJobMap[app.jobId] = jobMap[app.jobId];
              }
            });
            const linkedCompanies = Object.values(otherJobMap)
              .filter(Boolean)
              .map((job) => job.company);

            return (
              <Stack spacing={2}>
                <Typography>
                  Are you sure you want to delete "{resumeToDelete.name}"?
                </Typography>
                {linkedApps.length > 0 && (
                  <>
                    {hasCriticalApp && (
                      <Alert severity="warning">
                        This resume is linked to an application in an active interview or offer stage.
                      </Alert>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      This resume is used in {linkedApps.length} application{linkedApps.length > 1 ? 's' : ''}:
                    </Typography>
                    <Typography variant="body2">
                      {linkedCompanies.slice(0, 3).join(', ')}
                      {linkedCompanies.length > 3 && ` and ${linkedCompanies.length - 3} others`}
                    </Typography>
                  </>
                )}
              </Stack>
            );
          })()}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancel</Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            disabled={deleteCooldown > 0}
            variant="contained"
          >
            {deleteCooldown > 0 ? `Delete (${deleteCooldown}s)` : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Usage Popover */}
      <Popover
        open={Boolean(usageAnchorEl)}
        anchorEl={usageAnchorEl}
        onClose={handleUsageClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <Box sx={{ p: 2, maxWidth: 300 }}>
          <Typography variant="subtitle2" gutterBottom>
            Used in applications:
          </Typography>
          {usageResumeId && (() => {
            const linkedApps = resumeApplicationsMap[usageResumeId] || [];
            const jobMapForApps: Record<string, typeof jobs[0]> = {};
            linkedApps.forEach((app) => {
              if (app.jobId) jobMapForApps[app.jobId] = jobMap[app.jobId];
            });
            const companies = Object.values(jobMapForApps).filter(Boolean).map((job) => job.company);
            return (
              <Stack spacing={1}>
                {companies.map((company, idx) => (
                  <Typography key={idx} variant="body2">
                    {company}
                  </Typography>
                ))}
              </Stack>
            );
          })()}
        </Box>
      </Popover>

      {/* Undo Snackbar */}
      <Snackbar
        open={undoSnackbarOpen}
        autoHideDuration={5000}
        onClose={() => setUndoSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          severity="info"
          onClose={() => setUndoSnackbarOpen(false)}
          action={
            <Button color="inherit" size="small" onClick={handleUndoDelete}>
              Undo
            </Button>
          }
        >
          Resume Deleted
        </Alert>
      </Snackbar>
    </Box>
  );
}
