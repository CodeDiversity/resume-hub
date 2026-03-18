import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Alert, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import JobList from '@/features/jobs/components/JobList';
import JobForm from '@/features/jobs/components/JobForm';
import { JobImportModal } from '@/features/jobs/components/JobImportModal';
import { useGetJobsQuery, useCreateJobMutation, useUpdateJobMutation, useDeleteJobMutation } from '@/features/jobs/jobsApi';
import type { Job, CreateJobDto, UpdateJobDto } from '@/services/jobs';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';

export default function JobsPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: jobs = [], isLoading: loading, error } = useGetJobsQuery();
  const [createJob] = useCreateJobMutation();
  const [updateJob] = useUpdateJobMutation();
  const [deleteJob] = useDeleteJobMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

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

    try {
      await deleteJob(id).unwrap();
      dispatch(showSnackbar({ message: 'Job deleted successfully', severity: 'success' }));
    } catch {
      dispatch(showSnackbar({ message: 'Failed to delete job', severity: 'error' }));
    }
  };

  const handleSubmit = async (data: CreateJobDto | UpdateJobDto) => {
    try {
      if (editingJob) {
        await updateJob({ id: editingJob.id, data }).unwrap();
        dispatch(showSnackbar({ message: 'Job updated successfully', severity: 'success' }));
      } else {
        await createJob(data as CreateJobDto).unwrap();
        dispatch(showSnackbar({ message: 'Job created successfully', severity: 'success' }));
      }
      setFormOpen(false);
      setEditingJob(null); // Clear editing job after save
    } catch {
      dispatch(showSnackbar({ message: editingJob ? 'Failed to update job' : 'Failed to create job', severity: 'error' }));
    }
  };

  const handleImport = async (jobData: CreateJobDto) => {
    try {
      const savedJob = await createJob(jobData).unwrap();
      dispatch(showSnackbar({ message: 'Job imported successfully', severity: 'success' }));
      setImportModalOpen(false);

      // Pre-fill JobForm with imported job data
      const today = new Date().toISOString().split('T')[0];
      const importedWithDefaults: Job = {
        ...savedJob,
        dateFound: today,
        jobUrl: '', // User can fill this in the form
      };
      setEditingJob(importedWithDefaults);
      setFormOpen(true);
    } catch {
      dispatch(showSnackbar({ message: 'Failed to import job', severity: 'error' }));
    }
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
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600, flexGrow: 1 }}>
          Jobs
        </Typography>
        <Button
          startIcon={<ContentPasteIcon />}
          onClick={() => setImportModalOpen(true)}
          variant="outlined"
        >
          Import from Description
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {(error as Error)?.message || 'Failed to load jobs'}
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
        onClose={() => {
          setFormOpen(false);
          setEditingJob(null);
        }}
        onSubmit={handleSubmit}
        job={editingJob}
      />

      <JobImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onSave={handleImport}
      />
    </Box>
  );
}
