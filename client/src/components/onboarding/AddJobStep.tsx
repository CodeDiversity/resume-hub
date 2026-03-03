import { useState } from "react";
import { Box, Typography, Alert } from "@mui/material";
import JobForm from "../../features/jobs/components/JobForm";
import { createJob } from "../../services/jobs";
import type { CreateJobDto, UpdateJobDto } from "../../services/jobs";

interface AddJobStepProps {
  onComplete: () => void;
  onSkip: () => void;
}

export default function AddJobStep({ onComplete, onSkip }: AddJobStepProps) {
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: CreateJobDto | UpdateJobDto) => {
    try {
      setError(null);
      await createJob(data as CreateJobDto);
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create job");
    }
  };

  const handleClose = () => {
    // Treat close as completing
    onComplete();
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography
        variant="h5"
        component="h2"
        gutterBottom
        sx={{ fontWeight: 600, mb: 1 }}
      >
        Add Your First Job
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mb: 3, maxWidth: 600 }}
      >
        Track your work experience to build a comprehensive resume. Add your
        current or most recent job to get started.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <JobForm open={true} onClose={handleClose} onSubmit={handleSubmit} />

      <Box sx={{ mt: 2, textAlign: "center" }}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
          onClick={onSkip}
        >
          Skip this step
        </Typography>
      </Box>
    </Box>
  );
}
