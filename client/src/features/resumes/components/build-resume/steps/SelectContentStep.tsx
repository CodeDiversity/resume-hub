import { Box, Grid, MenuItem, Paper, TextField, Typography } from '@mui/material';

import BulletSelector from '../../BulletSelector';
import WorkHistorySelector from '../../WorkHistorySelector';
import type { Bullet } from '../../../../../services/bullets';
import type { Job } from '../../../../../services/jobs';

interface SelectContentStepProps {
  bullets: Bullet[];
  bulletsLoading: boolean;
  selectedBulletIds: string[];
  selectedWorkHistoryBulletIds: string[];
  selectedJobId?: string | null;
  jobs: Job[];
  onSelectedBulletIdsChange: (ids: string[]) => void;
  onSelectedWorkHistoryBulletIdsChange: (ids: string[]) => void;
  onJobChange: (jobId: string | null) => void;
  selectedBulletCount: number;
  selectedJobCount: number;
}

export default function SelectContentStep({
  bullets,
  bulletsLoading,
  selectedBulletIds,
  selectedWorkHistoryBulletIds,
  selectedJobId,
  jobs,
  onSelectedBulletIdsChange,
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
        Choose bullets and targeted work history evidence before organizing sections.
      </Typography>
      <Typography variant="body2" sx={{ mb: 2, fontWeight: 600 }}>
        {selectedBulletCount} bullets selected across {selectedJobCount} work history jobs.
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

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper variant="outlined" sx={{ p: 1 }}>
            <WorkHistorySelector
              selectedBulletIds={selectedWorkHistoryBulletIds}
              onSelectionChange={onSelectedWorkHistoryBulletIdsChange}
              sectionVisible
            />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper variant="outlined" sx={{ p: 1 }}>
            {bulletsLoading ? (
              <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                Loading bullets...
              </Typography>
            ) : (
              <BulletSelector
                bullets={bullets}
                selectedIds={selectedBulletIds}
                onSelectionChange={onSelectedBulletIdsChange}
                jobId={selectedJobId ?? undefined}
              />
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
