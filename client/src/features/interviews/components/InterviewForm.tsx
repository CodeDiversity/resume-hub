import { useState } from "react";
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
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { type Dayjs } from "dayjs";
import {
  InterviewTypes,
  type Interview,
  type InterviewType,
  type InterviewOutcome,
  type CreateInterviewDto,
  type UpdateInterviewDto,
} from "@/features/interviews/types";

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
  [InterviewTypes.PHONE]: "Phone",
  [InterviewTypes.VIDEO]: "Video",
  [InterviewTypes.ONSITE]: "On-site",
  [InterviewTypes.TECHNICAL]: "Technical",
  [InterviewTypes.BEHAVIORAL]: "Behavioral",
  [InterviewTypes.PANEL]: "Panel",
};

const OUTCOMES = [
  "PENDING",
  "PASSED",
  "FAILED",
  "WITHDRAWN",
] as const;

export function InterviewForm({
  open,
  onClose,
  onSubmit,
  interview,
}: InterviewFormProps) {
  if (!open) {
    return null;
  }

  const formKey = interview?.id ?? "new";

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <InterviewFormDialog
        key={formKey}
        onClose={onClose}
        onSubmit={onSubmit}
        interview={interview}
      />
    </LocalizationProvider>
  );
}

interface InterviewFormDialogProps {
  onClose: () => void;
  onSubmit: (data: CreateInterviewDto | UpdateInterviewDto) => void;
  interview?: Interview;
}

function InterviewFormDialog({
  onClose,
  onSubmit,
  interview,
}: InterviewFormDialogProps) {
  const isEditMode = !!interview;

  const [type, setType] = useState<InterviewType>(
    () => interview?.type ?? InterviewTypes.PHONE
  );
  const [interviewer, setInterviewer] = useState<string>(
    () => interview?.interviewer ?? ""
  );
  const [interviewerEmail, setInterviewerEmail] = useState<string>(
    () => interview?.interviewerEmail ?? ""
  );
  const [scheduledDate, setScheduledDate] = useState<Dayjs | null>(
    () => (interview?.scheduledDate ? dayjs(interview.scheduledDate) : null)
  );
  const [notes, setNotes] = useState<string>(
    () => interview?.notes ?? ""
  );
  const [outcome, setOutcome] = useState<InterviewOutcome>(
    () => interview?.outcome ?? "PENDING"
  );

  const [errors, setErrors] = useState<{
    interviewer?: string;
    scheduledDate?: string;
    type?: string;
  }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!interviewer.trim()) {
      newErrors.interviewer = "Interviewer is required";
    }
    if (!scheduledDate) {
      newErrors.scheduledDate = "Scheduled date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const data = isEditMode
      ? {
          type,
          interviewer,
          interviewerEmail: interviewerEmail || undefined,
          scheduledDate: scheduledDate?.toISOString() ?? "",
          outcome,
          notes: notes || undefined,
        }
      : {
          type,
          interviewer,
          interviewerEmail: interviewerEmail || undefined,
          scheduledDate: scheduledDate?.toISOString() ?? "",
          notes: notes || undefined,
        };

    onSubmit(data);
    onClose();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {interview ? "Edit Interview" : "Add Interview"}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <FormControl fullWidth required error={!!errors.type}>
              <InputLabel>Interview Type</InputLabel>
              <Select
                value={type}
                label="Interview Type"
                onChange={(e) => setType(e.target.value as InterviewType)}
              >
                {INTERVIEW_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>
                    {INTERVIEW_TYPE_LABELS[t]}
                  </MenuItem>
                ))}
              </Select>
              {errors.type && (
                <Typography color="error" variant="caption">
                  {errors.type}
                </Typography>
              )}
            </FormControl>

            <TextField
              label="Interviewer Name"
              value={interviewer}
              onChange={(e) => setInterviewer(e.target.value)}
              fullWidth
              required
              error={!!errors.interviewer}
              helperText={errors.interviewer || ""}
            />

            <TextField
              label="Interviewer Email (optional)"
              type="email"
              value={interviewerEmail}
              onChange={(e) => setInterviewerEmail(e.target.value)}
              fullWidth
            />

            <FormControl fullWidth required error={!!errors.scheduledDate}>
              <DateTimePicker
                label="Scheduled Date & Time"
                value={scheduledDate}
                onChange={(newValue) => setScheduledDate(newValue)}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    required: true,
                    error: !!errors.scheduledDate,
                    helperText: errors.scheduledDate || "",
                  },
                }}
              />
            </FormControl>

            {isEditMode && (
              <FormControl fullWidth>
                <InputLabel>Outcome</InputLabel>
                <Select
                  value={outcome}
                  label="Outcome"
                  onChange={(e) => setOutcome(e.target.value as InterviewOutcome)}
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
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {interview ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
