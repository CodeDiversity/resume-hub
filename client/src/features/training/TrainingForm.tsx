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
import { TrainingSchema, type TrainingDto } from "@shared/forms/resume.schema";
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
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isValid, isSubmitting },
  } = useForm<TrainingDto>({
    resolver: zodResolver(TrainingSchema),
    mode: "all",
    defaultValues: {
      courseName: "",
      provider: "",
      startDate: "",
      endDate: undefined,
      isCurrent: false,
      credential: "",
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
      if (editingTraining) {
        reset({
          courseName: editingTraining.courseName,
          provider: editingTraining.provider,
          startDate: editingTraining.startDate.split("T")[0],
          isCurrent: !editingTraining.endDate,
          endDate: editingTraining.endDate
            ? editingTraining.endDate.split("T")[0]
            : undefined,
          credential: editingTraining.credential || "",
          description: editingTraining.description || "",
        });
      } else {
        reset({
          courseName: "",
          provider: "",
          startDate: "",
          endDate: undefined,
          isCurrent: false,
          credential: "",
          description: "",
        });
      }
    }
  }, [editingTraining, open, reset]);

  const onSubmitForm = async (data: TrainingDto) => {
    try {
      await onSubmit({
        courseName: data.courseName.trim(),
        provider: data.provider.trim(),
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.isCurrent
          ? null
          : data.endDate
            ? new Date(data.endDate).toISOString()
            : null,
        credential: data.credential?.trim() || undefined,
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
          {editingTraining ? "Edit Training" : "Add Training"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Course Name"
              {...register("courseName")}
              error={!!errors.courseName}
              helperText={errors.courseName?.message}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Provider"
              {...register("provider")}
              error={!!errors.provider}
              helperText={
                errors.provider?.message || "e.g., Udemy, Coursera, AWS, etc."
              }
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
              label="Currently taking this course"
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
              label="Credential / Certificate"
              {...register("credential")}
              fullWidth
              placeholder="e.g., AWS Solutions Architect, Google Data Analytics"
            />
            <TextField
              label="Description"
              {...register("description")}
              fullWidth
              multiline
              rows={3}
              placeholder="Additional details about this training"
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
            {isSubmitting ? "Saving..." : editingTraining ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
