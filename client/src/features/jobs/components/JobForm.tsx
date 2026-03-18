import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
} from '@mui/material';
import type { Job, CreateJobDto, UpdateJobDto, RemoteStatus } from '@/services/jobs';

const JobSchema = z.object({
  company: z.string().min(1, 'Company is required').max(200, 'Company must be under 200 characters'),
  title: z.string().min(1, 'Title is required').max(200, 'Title must be under 200 characters'),
  location: z.string().max(200).optional(),
  remoteStatus: z.enum(['REMOTE', 'HYBRID', 'ONSITE']).optional(),
  jobDescription: z.string().max(50000).optional(),
  jobUrl: z.string().url('Invalid URL format').max(2000).optional().or(z.literal('')),
  dateFound: z.string().min(1, 'Date found is required'),
});

type JobFormData = z.infer<typeof JobSchema>;

interface JobFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateJobDto | UpdateJobDto) => Promise<void>;
  job?: Job | null;
}

const REMOTE_OPTIONS: RemoteStatus[] = ['REMOTE', 'HYBRID', 'ONSITE'];

export default function JobForm({ open, onClose, onSubmit, job }: JobFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<JobFormData>({
    resolver: zodResolver(JobSchema),
    mode: 'onBlur',
    defaultValues: {
      company: '',
      title: '',
      location: '',
      remoteStatus: undefined,
      jobDescription: '',
      jobUrl: '',
      dateFound: new Date().toISOString().split('T')[0],
    },
  });

  useEffect(() => {
    if (open) {
      if (job) {
        reset({
          company: job.company,
          title: job.title,
          location: job.location || '',
          remoteStatus: job.remoteStatus,
          jobDescription: job.jobDescription || '',
          jobUrl: job.jobUrl || '',
          dateFound: job.dateFound || '',
        });
      } else {
        reset({
          company: '',
          title: '',
          location: '',
          remoteStatus: undefined,
          jobDescription: '',
          jobUrl: '',
          dateFound: new Date().toISOString().split('T')[0],
        });
      }
    }
  }, [job, open, reset]);

  const onFormSubmit = async (data: JobFormData) => {
    const submitData: CreateJobDto | UpdateJobDto = {
      company: data.company.trim(),
      title: data.title.trim(),
      ...(data.location?.trim() && { location: data.location.trim() }),
      ...(data.remoteStatus && { remoteStatus: data.remoteStatus }),
      ...(data.jobDescription?.trim() && { jobDescription: data.jobDescription.trim() }),
      ...(data.jobUrl?.trim() && { jobUrl: data.jobUrl.trim() }),
      ...(data.dateFound && { dateFound: data.dateFound }),
    };
    await onSubmit(submitData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{job ? 'Edit Job' : 'Add New Job'}</DialogTitle>
      <form onSubmit={handleSubmit(onFormSubmit)}>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Job Title"
              fullWidth
              required
              {...register('title')}
              error={!!errors.title}
              helperText={errors.title?.message}
              placeholder="e.g., Senior Software Engineer"
            />

            <TextField
              label="Company"
              fullWidth
              required
              {...register('company')}
              error={!!errors.company}
              helperText={errors.company?.message}
              placeholder="e.g., Acme Corp"
            />

            <TextField
              label="Location"
              fullWidth
              {...register('location')}
              placeholder="e.g., San Francisco, CA"
            />

            <FormControl fullWidth error={!!errors.remoteStatus}>
              <InputLabel>Remote Status</InputLabel>
              <Controller
                name="remoteStatus"
                control={control}
                render={({ field }) => (
                  <Select {...field} label="Remote Status" value={field.value || ''}>
                    <MenuItem value="">
                      <em>Not specified</em>
                    </MenuItem>
                    {REMOTE_OPTIONS.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <TextField
              label="Job URL"
              fullWidth
              {...register('jobUrl')}
              error={!!errors.jobUrl}
              helperText={errors.jobUrl?.message}
              placeholder="https://..."
            />

            <TextField
              label="Date Found"
              type="date"
              fullWidth
              {...register('dateFound')}
              error={!!errors.dateFound}
              helperText={errors.dateFound?.message}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Job Description"
              multiline
              rows={8}
              fullWidth
              {...register('jobDescription')}
              placeholder="Paste the full job description here..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : job ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
