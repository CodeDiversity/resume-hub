import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Chip,
  Paper,
  Divider,
  CircularProgress,
  Alert,
  IconButton,
  Stack,
  Tabs,
  Tab,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import WorkIcon from '@mui/icons-material/Work';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import DescriptionIcon from '@mui/icons-material/Description';
import JobForm from '../features/jobs/components/JobForm';
import JobAnalysisView from '../features/jobs/components/JobAnalysisView';
import { useGetJobQuery, useUpdateJobMutation, useDeleteJobMutation } from '../features/jobs/jobsApi';
import type { UpdateJobDto } from '../services/jobs';
import { BreadcrumbsNav, type BreadcrumbItem } from '../components/common/BreadcrumbsNav';

const remoteStatusColors: Record<string, 'success' | 'warning' | 'default'> = {
  REMOTE: 'success',
  HYBRID: 'warning',
  ONSITE: 'default',
};

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: job, isLoading: loading, error } = useGetJobQuery(id || '', { skip: !id });
  const [updateJobApi] = useUpdateJobMutation();
  const [deleteJobApi] = useDeleteJobMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState(0);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleDelete = async () => {
    if (!job || !window.confirm('Are you sure you want to delete this job?')) return;

    setDeleteLoading(true);
    try {
      await deleteJobApi(job.id).unwrap();
      navigate('/jobs');
    } catch {
      // Error handling
    }
    setDeleteLoading(false);
  };

  const handleSubmit = async (data: UpdateJobDto) => {
    if (!job) return;
    try {
      await updateJobApi({ id: job.id, data }).unwrap();
      setFormOpen(false);
    } catch {
      // Error handling
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !job) {
    return (
      <Box sx={{ p: 3, maxWidth: 900, mx: 'auto' }}>
        <Alert severity="error">
          {(error as Error)?.message || 'Job not found'}
        </Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/jobs')} sx={{ mt: 2 }}>
          Back to Jobs
        </Button>
      </Box>
    );
  }

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Jobs', to: '/jobs' },
    { label: loading ? 'Loading...' : job?.title || 'Job Details' },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 900, mx: 'auto' }}>
      <BreadcrumbsNav items={breadcrumbs} loading={loading} />

      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/jobs')}
          variant="text"
        >
          Back
        </Button>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 0.5 }}>
              {job.title}
            </Typography>
            <Typography variant="h5" color="primary" sx={{ fontWeight: 500 }}>
              {job.company}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            {job.jobUrl && (
              <IconButton
                onClick={() => window.open(job.jobUrl, '_blank')}
                color="primary"
                title="Open job posting"
              >
                <OpenInNewIcon />
              </IconButton>
            )}
            <IconButton onClick={() => setFormOpen(true)} title="Edit job">
              <EditIcon />
            </IconButton>
            <IconButton
              onClick={handleDelete}
              color="error"
              title="Delete job"
              disabled={deleteLoading}
            >
              {deleteLoading ? <CircularProgress size={20} /> : <DeleteIcon />}
            </IconButton>
          </Stack>
        </Box>

        <Stack direction="row" spacing={2} sx={{ mb: 3, flexWrap: 'wrap', gap: 1 }}>
          {job.remoteStatus && (
            <Chip
              label={job.remoteStatus}
              color={remoteStatusColors[job.remoteStatus] || 'default'}
              icon={<WorkIcon />}
            />
          )}
          {job.location && (
            <Chip
              label={job.location}
              icon={<LocationOnIcon />}
              variant="outlined"
            />
          )}
          {job.dateFound && (
            <Chip
              label={`Found: ${formatDate(job.dateFound)}`}
              icon={<CalendarTodayIcon />}
              variant="outlined"
            />
          )}
        </Stack>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs value={currentTab} onChange={(_, v) => setCurrentTab(v)} aria-label="job detail tabs">
            <Tab icon={<DescriptionIcon />} iconPosition="start" label="Job Description" />
            <Tab icon={<AnalyticsIcon />} iconPosition="start" label="Analysis" />
          </Tabs>
        </Box>

        {currentTab === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Job Description
            </Typography>
            {job.jobDescription ? (
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'inherit',
                  lineHeight: 1.6,
                  bgcolor: 'grey.50',
                }}
              >
                {job.jobDescription}
              </Paper>
            ) : (
              <Typography color="text.secondary">
                No job description provided.
              </Typography>
            )}
          </Box>
        )}

        {currentTab === 1 && (
          <JobAnalysisView job={job} />
        )}

        <Divider sx={{ my: 3 }} />

        {job.jobDescription && (
          <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<AnalyticsIcon />}
              onClick={() => navigate(`/jobs/${job.id}/parse`)}
            >
              Parse JD Keywords
            </Button>
            <Button
              variant="contained"
              startIcon={<DescriptionIcon />}
              onClick={() => navigate(`/resumes/build?job=${job.id}`)}
            >
              Build Resume
            </Button>
          </Box>
        )}

        <Typography variant="caption" color="text.secondary">
          Job added on {formatDate(job.createdAt)}
          {job.updatedAt !== job.createdAt && ` • Last updated ${formatDate(job.updatedAt)}`}
        </Typography>
      </Paper>

      <JobForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        job={job}
      />
    </Box>
  );
}
