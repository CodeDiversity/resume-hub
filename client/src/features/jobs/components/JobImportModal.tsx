import { useState } from 'react';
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
  CircularProgress,
  Typography,
  Alert,
} from '@mui/material';
import { extractJobFields, type ExtractJobResponse } from '@/features/jobs/services/jobImport';
import { ConfidenceBadge } from '@/features/jobs/components/ConfidenceBadge';
import { useAiEnabled } from '@/features/feature-flags/useFeatureFlag';
import type { CreateJobDto, RemoteStatus } from '@/services/jobs';

const ImportJobSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  company: z.string().min(1, 'Company is required'),
  location: z.string().optional(),
  remoteStatus: z.enum(['REMOTE', 'HYBRID', 'ONSITE']).optional(),
});

type ImportJobFormData = z.infer<typeof ImportJobSchema>;

interface JobImportModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (jobData: CreateJobDto, originalText: string) => void;
}

type Step = 'input' | 'review';

const REMOTE_OPTIONS: RemoteStatus[] = ['REMOTE', 'HYBRID', 'ONSITE'];

export function JobImportModal({ open, onClose, onSave }: JobImportModalProps) {
  const [step, setStep] = useState<Step>('input');
  const [rawText, setRawText] = useState('');
  const [extractedData, setExtractedData] = useState<ExtractJobResponse | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState('');
  const aiEnabled = useAiEnabled();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ImportJobFormData>({
    resolver: zodResolver(ImportJobSchema),
    mode: 'onBlur',
  });

  const handleExtract = async () => {
    if (!rawText.trim()) {
      setError('Please paste a job description');
      return;
    }
    if (rawText.trim().length < 10) {
      setError('Job description must be at least 10 characters');
      return;
    }

    setIsExtracting(true);
    setError('');

    try {
      const result = await extractJobFields(rawText, aiEnabled);
      setExtractedData(result);

      // Pre-populate form with extracted values
      reset({
        title: result.title.confidence !== 'LOW' ? result.title.value : '',
        company: result.company.confidence !== 'LOW' ? result.company.value : '',
        location: result.location.confidence !== 'LOW' ? result.location.value : '',
        remoteStatus: result.remoteStatus.confidence !== 'LOW'
          ? (result.remoteStatus.value as RemoteStatus)
          : undefined,
      });

      setStep('review');
    } catch {
      setError('Failed to extract fields. Please try again.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleBack = () => {
    setStep('input');
    setExtractedData(null);
  };

  const handleClose = () => {
    setStep('input');
    setRawText('');
    setExtractedData(null);
    setError('');
    reset();
    onClose();
  };

  const onFormSubmit = (data: ImportJobFormData) => {
    if (!extractedData) return;

    const keywords = extractedData.keywords.map((kw) => ({
      text: kw.text,
      category: kw.category,
      startIndex: kw.startIndex,
      length: kw.length,
      canonicalId: kw.canonicalId,
    }));

    const jobData: CreateJobDto = {
      title: data.title.trim(),
      company: data.company.trim(),
      ...(data.location?.trim() && { location: data.location.trim() }),
      ...(data.remoteStatus && { remoteStatus: data.remoteStatus }),
      jobDescription: rawText,
      keywords,
    };

    onSave(jobData, rawText);
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>Import Job from Description</DialogTitle>

      {step === 'input' ? (
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Job Description"
              multiline
              rows={12}
              fullWidth
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste the full job description here..."
              disabled={isExtracting}
            />

            {error && (
              <Alert severity="error">{error}</Alert>
            )}

            <Typography variant="body2" color="text.secondary">
              Paste a job description and click Extract to automatically fill in the job details.
            </Typography>
          </Box>
        </DialogContent>
      ) : (
        <DialogContent>
          <form id="import-job-form" onSubmit={handleSubmit(onFormSubmit)}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              {/* Title Field */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  label="Job Title"
                  fullWidth
                  required
                  {...register('title')}
                  error={!!errors.title}
                  helperText={errors.title?.message}
                />
                {extractedData && (
                  <ConfidenceBadge confidence={extractedData.title.confidence} />
                )}
              </Box>

              {/* Company Field */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  label="Company"
                  fullWidth
                  required
                  {...register('company')}
                  error={!!errors.company}
                  helperText={errors.company?.message}
                />
                {extractedData && (
                  <ConfidenceBadge confidence={extractedData.company.confidence} />
                )}
              </Box>

              {/* Location Field */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  label="Location"
                  fullWidth
                  {...register('location')}
                  placeholder="e.g., San Francisco, CA"
                />
                {extractedData && (
                  <ConfidenceBadge confidence={extractedData.location.confidence} />
                )}
              </Box>

              {/* Remote Status Field */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FormControl fullWidth>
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
                {extractedData && (
                  <ConfidenceBadge confidence={extractedData.remoteStatus.confidence} />
                )}
              </Box>

              {/* Original Text for Reference */}
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Original Job Description:
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'grey.100',
                    borderRadius: 1,
                    maxHeight: 150,
                    overflow: 'auto',
                  }}
                >
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {rawText}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </form>
        </DialogContent>
      )}

      <DialogActions>
        {step === 'input' ? (
          <>
            <Button onClick={handleClose}>Cancel</Button>
            <Button
              onClick={handleExtract}
              variant="contained"
              disabled={isExtracting || !rawText.trim()}
            >
              {isExtracting ? <CircularProgress size={24} /> : 'Extract'}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={handleBack}>Back</Button>
            <Button onClick={handleClose}>Cancel</Button>
            <Button
              type="submit"
              form="import-job-form"
              variant="contained"
            >
              Save Job
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}
