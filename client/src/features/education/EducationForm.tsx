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
  Autocomplete,
} from "@mui/material";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EducationSchema, type EducationDto } from "@shared/forms/resume.schema";
import type { Education, CreateEducationDto } from "@/services/education";

interface EducationFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateEducationDto) => Promise<void>;
  editingEducation?: Education | null;
  error?: string;
}

const DEGREE_OPTIONS = [
  "High School Diploma",
  "Associate of Arts",
  "Associate of Science",
  "Bachelor of Arts",
  "Bachelor of Science",
  "Bachelor of Fine Arts",
  "Master of Arts",
  "Master of Science",
  "Master of Business Administration",
  "Doctor of Philosophy",
  "Doctor of Medicine",
  "Juris Doctor",
];

export default function EducationForm({
  open,
  onClose,
  onSubmit,
  editingEducation,
  error,
}: EducationFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isValid, isSubmitting },
  } = useForm<EducationDto>({
    resolver: zodResolver(EducationSchema),
    mode: "all",
    defaultValues: {
      institution: "",
      degree: "",
      fieldOfStudy: "",
      startDate: "",
      endDate: undefined,
      isCurrent: false,
      gpa: undefined,
      honors: "",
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
      if (editingEducation) {
        reset({
          institution: editingEducation.institution,
          degree: editingEducation.degree,
          fieldOfStudy: editingEducation.fieldOfStudy,
          startDate: editingEducation.startDate.split("T")[0],
          isCurrent: !editingEducation.endDate,
          endDate: editingEducation.endDate
            ? editingEducation.endDate.split("T")[0]
            : undefined,
          gpa: editingEducation.gpa,
          honors: editingEducation.honors || "",
          description: editingEducation.description || "",
        });
      } else {
        reset({
          institution: "",
          degree: "",
          fieldOfStudy: "",
          startDate: "",
          endDate: undefined,
          isCurrent: false,
          gpa: undefined,
          honors: "",
          description: "",
        });
      }
    }
  }, [editingEducation, open, reset]);

  const onSubmitForm = async (data: EducationDto) => {
    try {
      await onSubmit({
        institution: data.institution.trim(),
        degree: data.degree,
        fieldOfStudy: data.fieldOfStudy.trim(),
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.isCurrent
          ? null
          : data.endDate
            ? new Date(data.endDate).toISOString()
            : null,
        gpa: data.gpa,
        honors: data.honors?.trim() || undefined,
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
          {editingEducation ? "Edit Education" : "Add Education"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Institution"
              {...register("institution")}
              error={!!errors.institution}
              helperText={errors.institution?.message}
              required
              fullWidth
              autoFocus
            />
            <Controller
              name="degree"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  freeSolo
                  options={DEGREE_OPTIONS}
                  value={field.value || ""}
                  onChange={(_, newValue) => field.onChange(newValue || "")}
                  onInputChange={(_, newInputValue) =>
                    field.onChange(newInputValue)
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Degree"
                      error={!!errors.degree}
                      helperText={
                        errors.degree?.message || "Select or type a degree"
                      }
                      required
                    />
                  )}
                />
              )}
            />
            <TextField
              label="Field of Study"
              {...register("fieldOfStudy")}
              error={!!errors.fieldOfStudy}
              helperText={errors.fieldOfStudy?.message}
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
              label="Currently studying here"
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
              label="GPA (0-4.0)"
              type="number"
              {...register("gpa", {
                setValueAs: (v) => (v === "" ? undefined : parseFloat(v)),
              })}
              error={!!errors.gpa}
              helperText={errors.gpa?.message || "Optional - e.g., 3.8"}
              fullWidth
              inputProps={{ min: 0, max: 4.0, step: 0.01 }}
            />
            <TextField
              label="Honors"
              {...register("honors")}
              fullWidth
              placeholder="e.g., Magna Cum Laude, Dean's List"
            />
            <TextField
              label="Description"
              {...register("description")}
              fullWidth
              multiline
              rows={3}
              placeholder="Additional details about your education"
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
            {isSubmitting ? "Saving..." : editingEducation ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
