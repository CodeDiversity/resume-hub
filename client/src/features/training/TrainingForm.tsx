import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  FormControlLabel,
  Checkbox,
  FormHelperText,
} from "@mui/material";
import type { Training, CreateTrainingDto } from "@/services/training";

interface TrainingFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTrainingDto) => Promise<void>;
  editingTraining?: Training | null;
  error?: string;
}

export default function TrainingForm({
  open,
  onClose,
  onSubmit,
  editingTraining,
  error,
}: TrainingFormProps) {
  const [courseName, setCourseName] = useState("");
  const [provider, setProvider] = useState("");
  const [startDate, setStartDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [endDate, setEndDate] = useState("");
  const [credential, setCredential] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (editingTraining) {
      setCourseName(editingTraining.courseName);
      setProvider(editingTraining.provider);
      setStartDate(editingTraining.startDate.split("T")[0]);
      setIsCurrent(!editingTraining.endDate);
      setEndDate(
        editingTraining.endDate ? editingTraining.endDate.split("T")[0] : "",
      );
      setCredential(editingTraining.credential || "");
      setDescription(editingTraining.description || "");
    } else {
      setCourseName("");
      setProvider("");
      setStartDate("");
      setIsCurrent(false);
      setEndDate("");
      setCredential("");
      setDescription("");
    }
    setErrors({});
  }, [editingTraining, open]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!courseName.trim()) {
      newErrors.courseName = "Course name is required";
    }
    if (!provider.trim()) {
      newErrors.provider = "Provider is required";
    }
    if (!startDate) {
      newErrors.startDate = "Start date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        courseName: courseName.trim(),
        provider: provider.trim(),
        startDate: new Date(startDate).toISOString(),
        endDate: isCurrent
          ? null
          : endDate
            ? new Date(endDate).toISOString()
            : null,
        credential: credential.trim() || undefined,
        description: description.trim() || undefined,
      });
      onClose();
    } catch {
      // Error is handled by parent component
    } finally {
      setSubmitting(false);
    }
  };

  const isValid =
    courseName.trim() && provider.trim() && startDate && (isCurrent || endDate);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {editingTraining ? "Edit Training" : "Add Training"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Course Name"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              error={!!errors.courseName}
              helperText={errors.courseName}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              error={!!errors.provider}
              helperText={errors.provider || "e.g., Udemy, Coursera, AWS, etc."}
              required
              fullWidth
            />
            <TextField
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              error={!!errors.startDate}
              helperText={errors.startDate}
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={isCurrent}
                  onChange={(e) => setIsCurrent(e.target.checked)}
                />
              }
              label="Currently taking this course"
            />
            {!isCurrent && (
              <TextField
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            )}
            <TextField
              label="Credential / Certificate"
              value={credential}
              onChange={(e) => setCredential(e.target.value)}
              fullWidth
              placeholder="e.g., AWS Solutions Architect, Google Data Analytics"
            />
            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              multiline
              rows={3}
              placeholder="Additional details about this training"
            />
            {error && <FormHelperText error>{error}</FormHelperText>}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting || !isValid}
          >
            {submitting ? "Saving..." : editingTraining ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
