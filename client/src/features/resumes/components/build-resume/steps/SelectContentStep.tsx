import { Box, MenuItem, TextField, Typography } from '@mui/material';
import WorkHistorySelector from '../../WorkHistorySelector';
import type { Job } from '../../../../../services/jobs';

interface SelectContentStepProps {
  selectedWorkHistoryBulletIds: string[];
  selectedJobId?: string | null;
  jobs: Job[];
  onSelectedWorkHistoryBulletIdsChange: (ids: string[]) => void;
  onJobChange: (jobId: string | null) => void;
  selectedBulletCount: number;
  selectedJobCount: number;
}

export default function SelectContentStep({
  selectedWorkHistoryBulletIds,
  selectedJobId,
  jobs,
  onSelectedWorkHistoryBulletIdsChange,
  onJobChange,
  selectedBulletCount,
  selectedJobCount,
}: SelectContentStepProps) {
  return (
    <Box>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
        Select Content
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Pick the jobs you want to include, then choose which bullets to include under each job.
      </Typography>
      <Typography variant="body2" sx={{ mb: 2, fontWeight: 600 }}>
        {selectedBulletCount} selected bullets across {selectedJobCount} jobs.
      </Typography>

      <TextField
        select
        label="Target Job"
        value={selectedJobId ?? ''}
        onChange={(event) => onJobChange(event.target.value || null)}
        fullWidth
        sx={{ mb: 2 }}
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
        sectionVisible
      />
    </Box>
  );
}
