import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Alert, Snackbar, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import JobList from '../components/jobs/JobList';
import JobForm from '../components/jobs/JobForm';
import { useJobs, useCreateJob, useUpdateJob, useDeleteJob } from '../hooks/useJobs';
import type { Job, CreateJobDto, UpdateJobDto } from '../services/jobs';

export default function JobsPage() {
  const navigate = useNavigate();
  const { jobs, loading, error, refetch } = useJobs();
  const { create, loading: creating } = useCreateJob();
  const { update, loading: updating } = useUpdateJob();
  const { remove, loading: deleting } = useDeleteJob();

  const [formOpen, setFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const handleAddNew = () => {
    setEditingJob(null);
    setFormOpen(true);
  };

  const handleEdit = (job: Job) => {
    setEditingJob(job);
    setFormOpen(true);
  };

  const handleView = (id: string) => {
    navigate(`/jobs/${id}`);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;

    const success = await remove(id);
    if (success) {
      setSnackbar({ open: true, message: 'Job deleted successfully', severity: 'success' });
      refetch();
    } else {
      setSnackbar({ open: true, message: 'Failed to delete job', severity: 'error' });
    }
  };

  const handleSubmit = async (data: CreateJobDto | UpdateJobDto) => {
    if (editingJob) {
      const job = await update(editingJob.id, data);
      if (job) {
        setSnackbar({ open: true, message: 'Job updated successfully', severity: 'success' });
        refetch();
      } else {
        setSnackbar({ open: true, message: 'Failed to update job', severity: 'error' });
      }
    } else {
      const job = await create(data as CreateJobDto);
      if (job) {
        setSnackbar({ open: true, message: 'Job created successfully', severity: 'success' });
        refetch();
      } else {
        setSnackbar({ open: true, message: 'Failed to create job', severity: 'error' });
      }
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/dashboard')}
          variant="text"
        >
          Back
        </Button>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Jobs
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <JobList
        jobs={jobs}
        loading={loading}
        error={null}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        onAddNew={handleAddNew}
      />

      <JobForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        job={editingJob}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
