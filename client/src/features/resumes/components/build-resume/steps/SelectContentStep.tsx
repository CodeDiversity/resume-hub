import { Alert, Box, MenuItem, TextField, Typography } from '@mui/material';
import Button from '@mui/material/Button';
import WorkHistorySelector from '../../WorkHistorySelector';
import type { Job } from '../../../../../services/jobs';

interface SelectContentStepProps {
  selectedWorkHistoryBulletIds: string[];
  highlightedBulletId?: string | null;
  expandedWorkHistoryId?: string | null;
  selectedJobId?: string | null;
  jobs: Job[];
  onSelectedWorkHistoryBulletIdsChange: (ids: string[]) => void;
  onJobChange: (jobId: string | null) => void;
  onOpenCreateBullet: () => void;
  selectedBulletCount: number;
  selectedJobCount: number;
}

export default function SelectContentStep({
  selectedWorkHistoryBulletIds,
  highlightedBulletId,
  expandedWorkHistoryId,
  selectedJobId,
  jobs,
  onSelectedWorkHistoryBulletIdsChange,
  onJobChange,
  onOpenCreateBullet,
  selectedBulletCount,
  selectedJobCount,
}: SelectContentStepProps) {
  const hasSelections = selectedBulletCount > 0;

  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary })}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 0.75 }}>
        Select Content
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Pick the jobs you want to include, then choose which bullets to include under each job.
      </Typography>
      <Alert severity={hasSelections ? 'info' : 'warning'} sx={{ mb: 1.5 }}>
        {hasSelections
          ? `${selectedBulletCount} selected bullets across ${selectedJobCount} jobs.`
          : 'Select at least one bullet to continue with stronger resume evidence.'}
      </Alert>
      <Button variant="contained" onClick={onOpenCreateBullet} sx={{ mb: 2 }}>
        Add New Bullet
      </Button>

      <TextField
        select
        label="Target Job"
        value={selectedJobId ?? ''}
        onChange={(event) => onJobChange(event.target.value || null)}
        fullWidth
        sx={(theme) => ({
          mb: 2,
          '& .MuiOutlinedInput-root': {
            backgroundColor: theme.palette.semantic?.surface?.sunken ?? theme.palette.action.hover,
          },
        })}
      >
        <MenuItem value="">No specific job</MenuItem>
        {jobs.map((job) => (
          <MenuItem key={job.id} value={job.id}>
            {job.title} at {job.company}
          </MenuItem>
        ))}
      </TextField>

      <WorkHistorySelector
        selectedBulletIds={selectedWorkHistoryBulletIds}
        onSelectionChange={onSelectedWorkHistoryBulletIdsChange}
        highlightedBulletId={highlightedBulletId}
        expandedWorkHistoryId={expandedWorkHistoryId}
        sectionVisible
      />
    </Box>
  );
}
