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
  IconButton,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProjectSchema, type ProjectDto } from "@shared/forms/resume.schema";
import type { Project, CreateProjectDto } from "@/services/projects";

interface ProjectFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateProjectDto) => Promise<void>;
  editingProject?: Project | null;
  error?: string;
}

export default function ProjectForm({
  open,
  onClose,
  onSubmit,
  editingProject,
  error,
}: ProjectFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isValid, isSubmitting },
  } = useForm<ProjectDto>({
    resolver: zodResolver(ProjectSchema),
    mode: "all",
    defaultValues: {
      name: "",
      description: "",
      startDate: "",
      endDate: undefined,
      isCurrent: false,
      url: "",
      highlights: [""],
    },
  });

  const isCurrent = useWatch({
    control,
    name: "isCurrent",
    defaultValue: false,
  });
  const highlights = useWatch({
    control,
    name: "highlights",
    defaultValue: [""],
  });

  useEffect(() => {
    if (open) {
      if (editingProject) {
        reset({
          name: editingProject.name,
          description: editingProject.description || "",
          startDate: editingProject.startDate.split("T")[0],
          isCurrent: !editingProject.endDate,
          endDate: editingProject.endDate
            ? editingProject.endDate.split("T")[0]
            : undefined,
          url: editingProject.url || "",
          highlights:
            editingProject.highlights && editingProject.highlights.length > 0
              ? editingProject.highlights
              : [""],
        });
      } else {
        reset({
          name: "",
          description: "",
          startDate: "",
          endDate: undefined,
          isCurrent: false,
          url: "",
          highlights: [""],
        });
      }
    }
  }, [editingProject, open, reset]);

  const handleAddHighlight = () => {
    const current = (highlights ?? []).length > 0 ? (highlights ?? []) : [""];
    setValue("highlights", [...current, ""]);
  };

  const handleRemoveHighlight = (index: number) => {
    const newHighlights = (highlights ?? []).filter((_, i) => i !== index);
    setValue("highlights", newHighlights.length > 0 ? newHighlights : [""]);
  };

  const handleHighlightChange = (index: number, value: string) => {
    const newHighlights = [...(highlights ?? [])];
    newHighlights[index] = value;
    setValue("highlights", newHighlights);
  };

  const onSubmitForm = async (data: ProjectDto) => {
    try {
      await onSubmit({
        name: data.name.trim(),
        description: data.description?.trim() || undefined,
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.isCurrent
          ? null
          : data.endDate
            ? new Date(data.endDate).toISOString()
            : null,
        url: data.url?.trim() || undefined,
        highlights:
          data.highlights && data.highlights.filter((h) => h && h.trim()).length > 0
            ? data.highlights.filter((h) => h && h.trim())
            : undefined,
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
          {editingProject ? "Edit Project" : "Add Project"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Project Name"
              {...register("name")}
              error={!!errors.name}
              helperText={errors.name?.message}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Description"
              {...register("description")}
              fullWidth
              multiline
              rows={3}
              placeholder="Brief description of the project"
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
              label="Currently working on this project"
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
              label="Project URL"
              {...register("url")}
              error={!!errors.url}
              helperText={
                errors.url?.message || "e.g., https://github.com/username/project"
              }
              fullWidth
              placeholder="https://"
            />
            <Box>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={1}
              >
                <Typography variant="subtitle2">Highlights</Typography>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleAddHighlight}
                >
                  Add Highlight
                </Button>
              </Box>
              {((highlights ?? []).length > 0 ? (highlights ?? []) : [""]).map((highlight, index) => (
                <Box
                  key={index}
                  display="flex"
                  alignItems="center"
                  gap={1}
                  mb={1}
                >
                  <TextField
                    value={highlight || ""}
                    onChange={(e) =>
                      handleHighlightChange(index, e.target.value)
                    }
                    fullWidth
                    size="small"
                    placeholder="e.g., Reduced API response time by 40%"
                  />
                  {(highlights ?? []).length > 1 && (
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveHighlight(index)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              ))}
            </Box>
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
            {isSubmitting ? "Saving..." : editingProject ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
