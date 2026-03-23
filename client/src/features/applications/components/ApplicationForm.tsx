import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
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
  Typography,
} from '@mui/material';
import { useGetJobsQuery } from '@/features/jobs/jobsApi';
import { useGetResumesQuery } from '@/features/resumes/resumesApi';
import { useGetCoverLetterTemplatesQuery } from '@/features/coverLetters/coverLetterTemplatesApi';
import type {
  CreateApplicationDto,
  UpdateApplicationDto,
  Application,
} from '@/services/applications';
import { ApplicationSchema } from '@shared/forms/application-tracking.schema';

type ApplicationFormData = z.infer<typeof ApplicationSchema>;

interface ApplicationFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateApplicationDto | UpdateApplicationDto) => void;
  application?: Application;
}

const STAGES = [
  'APPLIED',
  'INTERVIEW',
  'OFFER',
  'REJECTED',
  'GHOSTED',
] as const;

export function ApplicationForm({
  open,
  onClose,
  onSubmit,
  application,
}: ApplicationFormProps) {
  if (!open) {
    return null;
  }

  const formKey = application?.id ?? 'new';

  return (
    <ApplicationFormDialog
      key={formKey}
      onClose={onClose}
      onSubmit={onSubmit}
      application={application}
    />
  );
}

interface ApplicationFormDialogProps {
  onClose: () => void;
  onSubmit: (data: CreateApplicationDto | UpdateApplicationDto) => void;
  application?: Application;
}

function ApplicationFormDialog({
  onClose,
  onSubmit,
  application,
}: ApplicationFormDialogProps) {
  const { data: jobs = [] } = useGetJobsQuery();
  const { data: resumes = [] } = useGetResumesQuery();
  const { data: coverLetterTemplates = [] } = useGetCoverLetterTemplatesQuery();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(ApplicationSchema),
    mode: 'onBlur',
    defaultValues: {
      jobId: '',
      resumeId: '',
      coverLetterId: '',
      stage: 'APPLIED',
      notes: '',
      appliedDate: new Date().toISOString().split('T')[0],
    },
  });

  const watchedJobId = useWatch({ control, name: 'jobId' });
  const watchedResumeId = useWatch({ control, name: 'resumeId' });
  const watchedCoverLetterId = useWatch({ control, name: 'coverLetterId' });
  const watchedStage = useWatch({ control, name: 'stage' });

  useEffect(() => {
    if (application) {
      reset({
        jobId: application.jobId,
        resumeId: application.resumeId || '',
        coverLetterId: application.coverLetterId || '',
        stage: application.stage,
        notes: application.notes || '',
        appliedDate: application.appliedDate.split('T')[0],
      });
    } else {
      reset({
        jobId: '',
        resumeId: '',
        stage: 'APPLIED',
        notes: '',
        appliedDate: new Date().toISOString().split('T')[0],
      });
    }
  }, [application, reset]);

  const onFormSubmit = (data: ApplicationFormData) => {
    const submitData: CreateApplicationDto | UpdateApplicationDto = {
      jobId: data.jobId,
      resumeId: data.resumeId || undefined,
      coverLetterId: data.coverLetterId || undefined,
      stage: data.stage,
      notes: data.notes || undefined,
      appliedDate: data.appliedDate,
    };
    onSubmit(submitData);
    onClose();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {application ? 'Edit Application' : 'Add Application'}
      </DialogTitle>
      <form onSubmit={handleSubmit(onFormSubmit)}>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl fullWidth required error={!!errors.jobId}>
              <InputLabel>Job</InputLabel>
              <Select
                {...register('jobId')}
                value={watchedJobId}
                label="Job"
                defaultValue=""
              >
                {jobs.map((job) => (
                  <MenuItem key={job.id} value={job.id}>
                    {job.title} at {job.company}
                  </MenuItem>
                ))}
              </Select>
              {errors.jobId && (
                <Typography color="error" variant="caption">
                  {errors.jobId.message}
                </Typography>
              )}
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Resume (optional)</InputLabel>
              <Select
                {...register('resumeId')}
                value={watchedResumeId}
                label="Resume (optional)"
                defaultValue=""
              >
                <MenuItem value="">No specific resume</MenuItem>
                {resumes.map((resume) => (
                  <MenuItem key={resume.id} value={resume.id}>
                    {resume.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Cover Letter (optional)</InputLabel>
              <Select
                {...register('coverLetterId')}
                value={watchedCoverLetterId}
                label="Cover Letter (optional)"
                defaultValue=""
              >
                <MenuItem value="">No cover letter</MenuItem>
                {coverLetterTemplates.map((template) => (
                  <MenuItem key={template.id} value={template.id}>
                    {template.category}: {template.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required error={!!errors.stage}>
              <InputLabel>Stage</InputLabel>
              <Select
                {...register('stage')}
                value={watchedStage}
                label="Stage"
                defaultValue="APPLIED"
              >
                {STAGES.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s.charAt(0) + s.slice(1).toLowerCase()}
                  </MenuItem>
                ))}
              </Select>
              {errors.stage && (
                <Typography color="error" variant="caption">
                  {errors.stage.message}
                </Typography>
              )}
            </FormControl>

            <TextField
              label="Applied Date"
              type="date"
              {...register('appliedDate')}
              InputLabelProps={{ shrink: true }}
              fullWidth
              required
              error={!!errors.appliedDate}
              helperText={errors.appliedDate?.message}
            />

            <TextField
              label="Notes"
              multiline
              rows={4}
              {...register('notes')}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {application ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
