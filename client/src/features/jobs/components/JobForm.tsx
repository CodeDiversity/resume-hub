import { useState, useEffect } from 'react';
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
import type { Job, CreateJobDto, UpdateJobDto, RemoteStatus } from '../../../services/jobs';

interface JobFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateJobDto | UpdateJobDto) => Promise<void>;
  job?: Job | null;
}

const REMOTE_OPTIONS: RemoteStatus[] = ['REMOTE', 'HYBRID', 'ONSITE'];

export default function JobForm({ open, onClose, onSubmit, job }: JobFormProps) {
  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [remoteStatus, setRemoteStatus] = useState<RemoteStatus | ''>('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [dateFound, setDateFound] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [titleError, setTitleError] = useState('');
  const [companyError, setCompanyError] = useState('');

  const validateTitle = (value: string): string => {
    if (!value.trim()) return 'Title is required';
    return '';
  };

  const validateCompany = (value: string): string => {
    if (!value.trim()) return 'Company is required';
    return '';
  };

  const handleTitleBlur = () => {
    setTitleError(validateTitle(title));
  };

  const handleCompanyBlur = () => {
    setCompanyError(validateCompany(company));
  };

  useEffect(() => {
    if (job) {
      setCompany(job.company);
      setTitle(job.title);
      setLocation(job.location || '');
      setRemoteStatus(job.remoteStatus || '');
      setJobDescription(job.jobDescription || '');
      setJobUrl(job.jobUrl || '');
      setDateFound(job.dateFound || '');
    } else {
      setCompany('');
      setTitle('');
      setLocation('');
      setRemoteStatus('');
      setJobDescription('');
      setJobUrl('');
      setDateFound(new Date().toISOString().split('T')[0]);
    }
  }, [job, open]);

  const handleSubmit = async () => {
    const titleValidation = validateTitle(title);
    const companyValidation = validateCompany(company);
    setTitleError(titleValidation);
    setCompanyError(companyValidation);

    if (titleValidation || companyValidation) {
      return;
    }

    setSubmitting(true);
    try {
      const data: CreateJobDto | UpdateJobDto = {
        company: company.trim(),
        title: title.trim(),
        ...(location.trim() && { location: location.trim() }),
        ...(remoteStatus && { remoteStatus }),
        ...(jobDescription.trim() && { jobDescription: jobDescription.trim() }),
        ...(jobUrl.trim() && { jobUrl: jobUrl.trim() }),
        ...(dateFound && { dateFound }),
      };
      await onSubmit(data);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{job ? 'Edit Job' : 'Add New Job'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField
            label="Job Title"
            fullWidth
            required
            value={title}
            onChange={(e) => { setTitle(e.target.value); if (titleError) setTitleError(''); }}
            onBlur={handleTitleBlur}
            error={!!titleError}
            helperText={titleError}
            placeholder="e.g., Senior Software Engineer"
          />

          <TextField
            label="Company"
            fullWidth
            required
            value={company}
            onChange={(e) => { setCompany(e.target.value); if (companyError) setCompanyError(''); }}
            onBlur={handleCompanyBlur}
            error={!!companyError}
            helperText={companyError}
            placeholder="e.g., Acme Corp"
          />

          <TextField
            label="Location"
            fullWidth
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., San Francisco, CA"
          />

          <FormControl fullWidth>
            <InputLabel>Remote Status</InputLabel>
            <Select
              value={remoteStatus}
              label="Remote Status"
              onChange={(e) => setRemoteStatus(e.target.value as RemoteStatus)}
            >
              <MenuItem value="">
                <em>Not specified</em>
              </MenuItem>
              {REMOTE_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Job URL"
            fullWidth
            value={jobUrl}
            onChange={(e) => setJobUrl(e.target.value)}
            placeholder="https://..."
          />

          <TextField
            label="Date Found"
            type="date"
            fullWidth
            value={dateFound}
            onChange={(e) => setDateFound(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            label="Job Description"
            multiline
            rows={8}
            fullWidth
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description here..."
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!company.trim() || !title.trim() || submitting}
        >
          {submitting ? 'Saving...' : job ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
