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
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { type Dayjs } from 'dayjs';
import {
  InterviewTypes,
  type Interview,
  type InterviewType,
  type CreateInterviewDto,
  type UpdateInterviewDto,
} from '@/features/interviews/types';

const InterviewSchema = z.object({
  applicationId: z.string().min(1, 'Application is required'),
  type: z.enum(['PHONE', 'VIDEO', 'ONSITE', 'TECHNICAL', 'BEHAVIORAL', 'PANEL'], {
    errorMap: () => ({ message: 'Interview type is required' }),
  }),
  interviewer: z.string().min(1, 'Interviewer name is required'),
  interviewerEmail: z.string().email('Invalid email format').optional().or(z.literal('')),
  scheduledDate: z.string().min(1, 'Scheduled date is required'),
  outcome: z.enum(['PENDING', 'PASSED', 'FAILED', 'WITHDRAWN']).optional(),
  notes: z.string().optional(),
});

type InterviewFormData = z.infer<typeof InterviewSchema>;

interface InterviewFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateInterviewDto | UpdateInterviewDto) => void;
  interview?: Interview;
  applicationId: string;
}

const INTERVIEW_TYPES = [
  InterviewTypes.PHONE,
  InterviewTypes.VIDEO,
  InterviewTypes.ONSITE,
  InterviewTypes.TECHNICAL,
  InterviewTypes.BEHAVIORAL,
  InterviewTypes.PANEL,
] as const;

const INTERVIEW_TYPE_LABELS: Record<InterviewType, string> = {
  [InterviewTypes.PHONE]: 'Phone',
  [InterviewTypes.VIDEO]: 'Video',
  [InterviewTypes.ONSITE]: 'On-site',
  [InterviewTypes.TECHNICAL]: 'Technical',
  [InterviewTypes.BEHAVIORAL]: 'Behavioral',
  [InterviewTypes.PANEL]: 'Panel',
};

const OUTCOMES = [
  'PENDING',
  'PASSED',
  'FAILED',
  'WITHDRAWN',
] as const;

export function InterviewForm({
  open,
  onClose,
  onSubmit,
  interview,
  applicationId,
}: InterviewFormProps) {
  if (!open) {
    return null;
  }

  const formKey = interview?.id ?? 'new';

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <InterviewFormDialog
        key={formKey}
        onClose={onClose}
        onSubmit={onSubmit}
        interview={interview}
        applicationId={applicationId}
      />
    </LocalizationProvider>
  );
}

interface InterviewFormDialogProps {
  onClose: () => void;
  onSubmit: (data: CreateInterviewDto | UpdateInterviewDto) => void;
  interview?: Interview;
  applicationId: string;
}

function InterviewFormDialog({
  onClose,
  onSubmit,
  interview,
  applicationId,
}: InterviewFormDialogProps) {
  const isEditMode = !!interview;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<InterviewFormData>({
    resolver: zodResolver(InterviewSchema),
    mode: 'onBlur',
    defaultValues: {
      applicationId: applicationId || '',
      type: InterviewTypes.PHONE,
      interviewer: '',
      interviewerEmail: '',
      scheduledDate: '',
      outcome: 'PENDING',
      notes: '',
    },
  });

  const scheduledDateValue = useWatch({
    control,
    name: 'scheduledDate',
    defaultValue: '',
  });

  useEffect(() => {
    if (interview) {
      reset({
        applicationId: interview.applicationId,
        type: interview.type,
        interviewer: interview.interviewer,
        interviewerEmail: interview.interviewerEmail || '',
        scheduledDate: interview.scheduledDate,
        outcome: interview.outcome || 'PENDING',
        notes: interview.notes || '',
      });
    } else {
      reset({
        applicationId: applicationId || '',
        type: InterviewTypes.PHONE,
        interviewer: '',
        interviewerEmail: '',
        scheduledDate: '',
        outcome: 'PENDING',
        notes: '',
      });
    }
  }, [interview, reset, applicationId]);

  const handleDateChange = (newValue: Dayjs | null) => {
    setValue('scheduledDate', newValue?.toISOString() || '');
  };

  const onFormSubmit = (data: InterviewFormData) => {
    const submitData = isEditMode
      ? {
          type: data.type,
          interviewer: data.interviewer,
          interviewerEmail: data.interviewerEmail || undefined,
          scheduledDate: data.scheduledDate,
          outcome: data.outcome,
          notes: data.notes || undefined,
        }
      : {
          type: data.type,
          interviewer: data.interviewer,
          interviewerEmail: data.interviewerEmail || undefined,
          scheduledDate: data.scheduledDate,
          notes: data.notes || undefined,
        };

    onSubmit(submitData);
    onClose();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {interview ? 'Edit Interview' : 'Add Interview'}
      </DialogTitle>
      <form onSubmit={handleSubmit(onFormSubmit)}>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl fullWidth required error={!!errors.type}>
              <InputLabel>Interview Type</InputLabel>
              <Select
                {...register('type')}
                label="Interview Type"
                defaultValue={InterviewTypes.PHONE}
              >
                {INTERVIEW_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>
                    {INTERVIEW_TYPE_LABELS[t]}
                  </MenuItem>
                ))}
              </Select>
              {errors.type && (
                <Typography color="error" variant="caption">
                  {errors.type.message}
                </Typography>
              )}
            </FormControl>

            <TextField
              label="Interviewer Name"
              {...register('interviewer')}
              fullWidth
              required
              error={!!errors.interviewer}
              helperText={errors.interviewer?.message}
            />

            <TextField
              label="Interviewer Email (optional)"
              type="email"
              {...register('interviewerEmail')}
              fullWidth
              error={!!errors.interviewerEmail}
              helperText={errors.interviewerEmail?.message}
            />

            <FormControl fullWidth required error={!!errors.scheduledDate}>
              <DateTimePicker
                label="Scheduled Date & Time"
                value={scheduledDateValue ? dayjs(scheduledDateValue) : null}
                onChange={handleDateChange}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    required: true,
                    error: !!errors.scheduledDate,
                    helperText: errors.scheduledDate?.message,
                  },
                }}
              />
            </FormControl>

            {isEditMode && (
              <FormControl fullWidth>
                <InputLabel>Outcome</InputLabel>
                <Select
                  {...register('outcome')}
                  label="Outcome"
                  defaultValue="PENDING"
                >
                  {OUTCOMES.map((o) => (
                    <MenuItem key={o} value={o}>
                      {o.charAt(0) + o.slice(1).toLowerCase()}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <TextField
              label="Notes (optional)"
              multiline
              rows={3}
              {...register('notes')}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {interview ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
