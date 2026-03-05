import { Box, MenuItem, TextField, Typography, Stack, Button } from "@mui/material";
import type { Job } from "@/services/jobs";

interface PersonalInfoStepProps {
  name: string;
  selectedJobId?: string | null;
  jobs: Job[];
  onNameChange: (name: string) => void;
  onJobChange: (jobId: string | null) => void;
  onOpenCreateBullet: () => void;
}

export default function PersonalInfoStep({
  name,
  selectedJobId,
  jobs,
  onNameChange,
  onJobChange,
  onOpenCreateBullet,
}: PersonalInfoStepProps) {
  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary })}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 0.75 }}>
        Personal Info
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Give your resume a name and select a target job if you're tailoring it.
      </Typography>

      <Stack spacing={3}>
        <TextField
          label="Resume Name"
          placeholder="e.g. Senior Frontend Engineer - Google"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          fullWidth
          required
        />

        <TextField
          select
          label="Target Job (Optional)"
          value={selectedJobId ?? ""}
          onChange={(event) => onJobChange(event.target.value || null)}
          fullWidth
          helperText="Select a job to get tailoring insights."
        >
          <MenuItem value="">No specific job</MenuItem>
          {jobs.map((job) => (
            <MenuItem key={job.id} value={job.id}>
              {job.title} at {job.company}
            </MenuItem>
          ))}
        </TextField>

        <Box>
          <Button variant="contained" onClick={onOpenCreateBullet}>
            Add New Bullet
          </Button>
          <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
            You can add custom bullets to your profile at any time.
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}
