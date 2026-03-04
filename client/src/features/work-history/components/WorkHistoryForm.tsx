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
import type { WorkHistory, CreateWorkHistoryDto } from "@/services/workHistory";

interface WorkHistoryFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateWorkHistoryDto) => Promise<void>;
  editingWorkHistory?: WorkHistory | null;
  error?: string;
}

export default function WorkHistoryForm({
  open,
  onClose,
  onSubmit,
  editingWorkHistory,
  error,
}: WorkHistoryFormProps) {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [startDate, setStartDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [endDate, setEndDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (editingWorkHistory) {
      setTitle(editingWorkHistory.title);
      setCompany(editingWorkHistory.company);
      setStartDate(editingWorkHistory.startDate.split("T")[0]);
      setIsCurrent(!editingWorkHistory.endDate);
      setEndDate(
        editingWorkHistory.endDate
          ? editingWorkHistory.endDate.split("T")[0]
          : "",
      );
      setLocation(editingWorkHistory.location || "");
      setDescription(editingWorkHistory.description || "");
    } else {
      setTitle("");
      setCompany("");
      setStartDate("");
      setIsCurrent(false);
      setEndDate("");
      setLocation("");
      setDescription("");
    }
    setErrors({});
  }, [editingWorkHistory, open]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!title.trim()) {
      newErrors.title = "Job title is required";
    }
    if (!company.trim()) {
      newErrors.company = "Company is required";
    }
    if (!startDate) {
      newErrors.startDate = "Start date is required";
    }
    if (!isCurrent && !endDate) {
      newErrors.endDate =
        "End date is required unless you are currently working here";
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
        title: title.trim(),
        company: company.trim(),
        startDate: new Date(startDate).toISOString(),
        endDate: isCurrent
          ? null
          : endDate
            ? new Date(endDate).toISOString()
            : null,
        location: location.trim() || undefined,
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
    title.trim() && company.trim() && startDate && (isCurrent || endDate);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {editingWorkHistory ? "Edit Work History" : "Add Work History"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Job Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={!!errors.title}
              helperText={errors.title}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              error={!!errors.company}
              helperText={errors.company}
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
              label="Currently working here"
            />
            {!isCurrent && (
              <TextField
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                error={!!errors.endDate}
                helperText={errors.endDate}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            )}
            <TextField
              label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              fullWidth
              placeholder="e.g., San Francisco, CA"
            />
            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              multiline
              rows={3}
              placeholder="Brief description of your role and responsibilities"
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
            {submitting ? "Saving..." : editingWorkHistory ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
