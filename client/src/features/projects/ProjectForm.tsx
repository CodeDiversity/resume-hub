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
  IconButton,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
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
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [endDate, setEndDate] = useState("");
  const [url, setUrl] = useState("");
  const [highlights, setHighlights] = useState<string[]>([""]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (editingProject) {
      setName(editingProject.name);
      setDescription(editingProject.description || "");
      setStartDate(editingProject.startDate.split("T")[0]);
      setIsCurrent(!editingProject.endDate);
      setEndDate(
        editingProject.endDate ? editingProject.endDate.split("T")[0] : "",
      );
      setUrl(editingProject.url || "");
      setHighlights(
        editingProject.highlights && editingProject.highlights.length > 0
          ? editingProject.highlights
          : [""],
      );
    } else {
      setName("");
      setDescription("");
      setStartDate("");
      setIsCurrent(false);
      setEndDate("");
      setUrl("");
      setHighlights([""]);
    }
    setErrors({});
  }, [editingProject, open]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) {
      newErrors.name = "Project name is required";
    }
    if (!startDate) {
      newErrors.startDate = "Start date is required";
    }
    if (url && !isValidUrl(url)) {
      newErrors.url = "Please enter a valid URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (urlString: string): boolean => {
    try {
      new URL(urlString);
      return true;
    } catch {
      return false;
    }
  };

  const handleAddHighlight = () => {
    setHighlights([...highlights, ""]);
  };

  const handleRemoveHighlight = (index: number) => {
    const newHighlights = highlights.filter((_, i) => i !== index);
    setHighlights(newHighlights.length > 0 ? newHighlights : [""]);
  };

  const handleHighlightChange = (index: number, value: string) => {
    const newHighlights = [...highlights];
    newHighlights[index] = value;
    setHighlights(newHighlights);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || undefined,
        startDate: new Date(startDate).toISOString(),
        endDate: isCurrent
          ? null
          : endDate
            ? new Date(endDate).toISOString()
            : null,
        url: url.trim() || undefined,
        highlights:
          highlights.filter((h) => h.trim()).length > 0
            ? highlights.filter((h) => h.trim())
            : undefined,
      });
      onClose();
    } catch {
      // Error is handled by parent component
    } finally {
      setSubmitting(false);
    }
  };

  const isValid = name.trim() && startDate && (isCurrent || endDate);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {editingProject ? "Edit Project" : "Add Project"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Project Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={!!errors.name}
              helperText={errors.name}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              multiline
              rows={3}
              placeholder="Brief description of the project"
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
              label="Currently working on this project"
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
              label="Project URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              error={!!errors.url}
              helperText={
                errors.url || "e.g., https://github.com/username/project"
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
              {highlights.map((highlight, index) => (
                <Box
                  key={index}
                  display="flex"
                  alignItems="center"
                  gap={1}
                  mb={1}
                >
                  <TextField
                    value={highlight}
                    onChange={(e) =>
                      handleHighlightChange(index, e.target.value)
                    }
                    fullWidth
                    size="small"
                    placeholder="e.g., Reduced API response time by 40%"
                  />
                  {highlights.length > 1 && (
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
          <Button onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting || !isValid}
          >
            {submitting ? "Saving..." : editingProject ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
