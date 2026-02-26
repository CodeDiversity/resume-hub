import { useState, useEffect } from "react";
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
} from "@mui/material";
import { useGetJobsQuery } from "../../../features/jobs/jobsApi";
import { useGetResumesQuery } from "../../../features/resumes/resumesApi";
import type {
  CreateApplicationDto,
  UpdateApplicationDto,
  Application,
} from "../../../services/applications";

interface ApplicationFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateApplicationDto | UpdateApplicationDto) => void;
  application?: Application;
}

const STAGES = [
  "APPLIED",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "GHOSTED",
] as const;

export function ApplicationForm({
  open,
  onClose,
  onSubmit,
  application,
}: ApplicationFormProps) {
  const { data: jobs = [] } = useGetJobsQuery();
  const { data: resumes = [] } = useGetResumesQuery();
  const [jobId, setJobId] = useState("");
  const [resumeId, setResumeId] = useState("");
  const [stage, setStage] = useState<string>("APPLIED");
  const [notes, setNotes] = useState("");
  const [appliedDate, setAppliedDate] = useState("");
  const [errors, setErrors] = useState<{
    jobId?: string;
    appliedDate?: string;
  }>({});

  useEffect(() => {
    // Clear errors when form opens
    setErrors({});

    if (application) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setJobId(application.jobId);
      setResumeId(application.resumeId || "");
      setStage(application.stage);
      setNotes(application.notes || "");
      setAppliedDate(application.appliedDate.split("T")[0]);
    } else {
      setJobId("");
      setResumeId("");
      setStage("APPLIED");
      setNotes("");
      setAppliedDate(new Date().toISOString().split("T")[0]);
    }
  }, [application, open]);

  const validate = (): boolean => {
    const newErrors: typeof errors = {};
    if (!jobId.trim()) {
      newErrors.jobId = 'Job is required';
    }
    if (!appliedDate.trim()) {
      newErrors.appliedDate = 'Applied date is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const data = application
      ? {
          jobId,
          resumeId: resumeId || undefined,
          stage: stage as Application["stage"],
          notes,
          appliedDate,
        }
      : {
          jobId,
          resumeId: resumeId || undefined,
          stage: stage as Application["stage"],
          notes,
          appliedDate,
        };

    onSubmit(data);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {application ? "Edit Application" : "Add Application"}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <FormControl fullWidth required error={!!errors.jobId}>
              <InputLabel>Job</InputLabel>
              <Select
                value={jobId}
                label="Job"
                onChange={(e) => setJobId(e.target.value)}
              >
                {jobs.map((job) => (
                  <MenuItem key={job.id} value={job.id}>
                    {job.title} at {job.company}
                  </MenuItem>
                ))}
              </Select>
              {errors.jobId && <Typography color="error" variant="caption">{errors.jobId}</Typography>}
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Resume (optional)</InputLabel>
              <Select
                value={resumeId}
                label="Resume (optional)"
                onChange={(e) => setResumeId(e.target.value)}
              >
                <MenuItem value="">No specific resume</MenuItem>
                {resumes.map((resume) => (
                  <MenuItem key={resume.id} value={resume.id}>
                    {resume.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel>Stage</InputLabel>
              <Select
                value={stage}
                label="Stage"
                onChange={(e) => setStage(e.target.value)}
              >
                {STAGES.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s.charAt(0) + s.slice(1).toLowerCase()}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Applied Date"
              type="date"
              value={appliedDate}
              onChange={(e) => setAppliedDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
              required
              error={!!errors.appliedDate}
              helperText={errors.appliedDate || ''}
            />

            <TextField
              label="Notes"
              multiline
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {application ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
