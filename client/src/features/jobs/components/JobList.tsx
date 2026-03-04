import { Box, Grid, Typography, Alert, Fab, Tooltip, Paper, Skeleton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import JobCard from '@/features/jobs/components/JobCard';
import type { Job } from '@/services/jobs';

interface JobListProps {
  jobs: Job[];
  loading: boolean;
  error: string | null;
  onEdit: (job: Job) => void;
  onDelete: (id: string) => void;
  onView: (id: string) => void;
  onAddNew: () => void;
}

export default function JobList({
  jobs,
  loading,
  error,
  onEdit,
  onDelete,
  onView,
  onAddNew,
}: JobListProps) {
  if (loading) {
    return (
      <Grid container spacing={3}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={n}>
            <Paper sx={{ p: 2 }}>
              <Skeleton variant="text" width="40%" height={24} animation="wave" />
              <Skeleton variant="text" width="70%" height={32} animation="wave" />
              <Skeleton variant="text" width="50%" sx={{ mt: 1 }} animation="wave" />
              <Skeleton variant="text" width="30%" sx={{ mt: 0.5 }} animation="wave" />
            </Paper>
          </Grid>
        ))}
      </Grid>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  if (jobs.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
        }}
      >
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No jobs captured yet
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Start tracking your job applications by adding your first job.
        </Typography>
        <Fab color="primary" onClick={onAddNew} variant="extended">
          <AddIcon sx={{ mr: 1 }} />
          Add Your First Job
        </Fab>
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative', pb: 8 }}>
      <Grid container spacing={3}>
        {jobs.map((job) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={job.id}>
            <JobCard job={job} onEdit={onEdit} onDelete={onDelete} onView={onView} />
          </Grid>
        ))}
      </Grid>

      <Tooltip title="Add new job">
        <Fab
          color="primary"
          onClick={onAddNew}
          sx={{
            position: 'fixed',
            bottom: 32,
            right: 32,
          }}
        >
          <AddIcon />
        </Fab>
      </Tooltip>
    </Box>
  );
}
