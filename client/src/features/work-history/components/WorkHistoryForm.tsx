import { useEffect } from "react";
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
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WorkHistorySchema, type WorkHistoryDto } from "@shared/forms/resume.schema";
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
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isValid, isSubmitting },
  } = useForm<WorkHistoryDto>({
    resolver: zodResolver(WorkHistorySchema),
    mode: "all",
    defaultValues: {
      company: "",
      title: "",
      startDate: "",
      endDate: undefined,
      isCurrent: false,
      location: "",
      description: "",
    },
  });

  const isCurrent = useWatch({
    control,
    name: "isCurrent",
    defaultValue: false,
  });

  useEffect(() => {
    if (open) {
      if (editingWorkHistory) {
        reset({
          company: editingWorkHistory.company,
          title: editingWorkHistory.title,
          startDate: editingWorkHistory.startDate.split("T")[0],
          isCurrent: !editingWorkHistory.endDate,
          endDate: editingWorkHistory.endDate
            ? editingWorkHistory.endDate.split("T")[0]
            : undefined,
          location: editingWorkHistory.location || "",
          description: editingWorkHistory.description || "",
        });
      } else {
        reset({
          company: "",
          title: "",
          startDate: "",
          endDate: undefined,
          isCurrent: false,
          location: "",
          description: "",
        });
      }
    }
  }, [editingWorkHistory, open, reset]);

  const onSubmitForm = async (data: WorkHistoryDto) => {
    try {
      await onSubmit({
        title: data.title.trim(),
        company: data.company.trim(),
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.isCurrent
          ? null
          : data.endDate
            ? new Date(data.endDate).toISOString()
            : null,
        location: data.location?.trim() || undefined,
        description: data.description?.trim() || undefined,
      });
      onClose();
    } catch {
      // Error is handled by parent component
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit(onSubmitForm)}>
        <DialogTitle>
          {editingWorkHistory ? "Edit Work History" : "Add Work History"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Job Title"
              {...register("title")}
              error={!!errors.title}
              helperText={errors.title?.message}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Company"
              {...register("company")}
              error={!!errors.company}
              helperText={errors.company?.message}
              required
              fullWidth
            />
            <TextField
              label="Start Date"
              type="date"
              {...register("startDate")}
              error={!!errors.startDate}
              helperText={errors.startDate?.message}
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={isCurrent}
                  onChange={(e) => setValue("isCurrent", e.target.checked)}
                />
              }
              label="Currently working here"
            />
            {!isCurrent && (
              <TextField
                label="End Date"
                type="date"
                {...register("endDate")}
                error={!!errors.endDate}
                helperText={errors.endDate?.message}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            )}
            <TextField
              label="Location"
              {...register("location")}
              fullWidth
              placeholder="e.g., San Francisco, CA"
            />
            <TextField
              label="Description"
              {...register("description")}
              fullWidth
              multiline
              rows={3}
              placeholder="Brief description of your role and responsibilities"
            />
            {error && <FormHelperText error>{error}</FormHelperText>}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || !isValid}
          >
            {isSubmitting ? "Saving..." : editingWorkHistory ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
