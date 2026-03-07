import { useParams, useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Paper, Button, CircularProgress, Alert } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import { useGetJobQuery } from '@/features/jobs/jobsApi';
import JobAnalysisView from '@/features/jobs/components/JobAnalysisView';

/**
 * Canonical analysis page for saved jobs.
 *
 * This is the single source of truth for the job analysis view.
 * All entry points (job detail tabs, parse page redirects) should navigate here.
 */
export default function JobAnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: job, isLoading, error } = useGetJobQuery(id || '', { skip: !id });

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error || !job) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Alert severity="error">
            {(error as Error)?.message || 'Job not found'}
          </Alert>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/jobs')}
            sx={{ mt: 2 }}
          >
            Back to Jobs
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/jobs/${id}`)}
          variant="text"
        >
          Back to Job Details
        </Button>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <AnalyticsIcon color="primary" sx={{ fontSize: 32 }} />
          <Box>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 600 }}>
              {job.title}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {job.company} - {job.location}
            </Typography>
          </Box>
        </Box>

        <JobAnalysisView job={job} />
      </Paper>
    </Container>
  );
}
