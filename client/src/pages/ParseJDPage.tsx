import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Paper, Button, CircularProgress } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useGetJobQuery } from '../features/jobs/jobsApi';
import { useJDParser } from '../hooks/useJDParser';
import JDParser from '../components/parser/JDParser';

export default function ParseJDPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: job, isLoading: jobLoading, error: jobError } = useGetJobQuery(id || '', { skip: !id });
  const { analysis, loading: analysisLoading, error: analysisError, analyze, reset } = useJDParser();

  useEffect(() => {
    reset();
  }, [id, reset]);

  const handleAnalyze = async () => {
    if (id) {
      await analyze(id);
    }
  };

  if (jobLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (jobError || !job) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Typography color="error">Job not found or error loading job.</Typography>
          <Button onClick={() => navigate('/jobs')} sx={{ mt: 2 }}>
            Back to Jobs
          </Button>
        </Paper>
      </Container>
    );
  }

  const hasJobDescription = !!(job.jobDescription && job.jobDescription.trim().length > 0);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(`/jobs/${id}`)}
        sx={{ mb: 2 }}
      >
        Back to Job Details
      </Button>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            {job.title}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {job.company} - {job.location}
          </Typography>
        </Box>

        <JDParser
          analysis={analysis}
          loading={analysisLoading}
          error={analysisError}
          onAnalyze={handleAnalyze}
          hasJobDescription={hasJobDescription}
        />
      </Paper>
    </Container>
  );
}
