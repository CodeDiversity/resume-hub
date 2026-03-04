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
  Autocomplete,
} from "@mui/material";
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
  const [institution, setInstitution] = useState("");
  const [degree, setDegree] = useState("");
  const [degreeInput, setDegreeInput] = useState("");
  const [fieldOfStudy, setFieldOfStudy] = useState("");
  const [startDate, setStartDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [endDate, setEndDate] = useState("");
  const [gpa, setGpa] = useState("");
  const [honors, setHonors] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (editingEducation) {
      setInstitution(editingEducation.institution);
      setDegree(editingEducation.degree);
      setDegreeInput(editingEducation.degree);
      setFieldOfStudy(editingEducation.fieldOfStudy);
      setStartDate(editingEducation.startDate.split("T")[0]);
      setIsCurrent(!editingEducation.endDate);
      setEndDate(
        editingEducation.endDate ? editingEducation.endDate.split("T")[0] : "",
      );
      setGpa(editingEducation.gpa?.toString() || "");
      setHonors(editingEducation.honors || "");
      setDescription(editingEducation.description || "");
    } else {
      setInstitution("");
      setDegree("");
      setDegreeInput("");
      setFieldOfStudy("");
      setStartDate("");
      setIsCurrent(false);
      setEndDate("");
      setGpa("");
      setHonors("");
      setDescription("");
    }
    setErrors({});
  }, [editingEducation, open]);

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!institution.trim()) {
      newErrors.institution = "Institution is required";
    }
    if (!degree.trim() && !degreeInput.trim()) {
      newErrors.degree = "Degree is required";
    }
    if (!fieldOfStudy.trim()) {
      newErrors.fieldOfStudy = "Field of study is required";
    }
    if (!startDate) {
      newErrors.startDate = "Start date is required";
    }
    if (gpa && (isNaN(Number(gpa)) || Number(gpa) < 0 || Number(gpa) > 4.0)) {
      newErrors.gpa = "GPA must be between 0 and 4.0";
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
        institution: institution.trim(),
        degree: degree || degreeInput,
        fieldOfStudy: fieldOfStudy.trim(),
        startDate: new Date(startDate).toISOString(),
        endDate: isCurrent
          ? null
          : endDate
            ? new Date(endDate).toISOString()
            : null,
        gpa: gpa ? parseFloat(gpa) : undefined,
        honors: honors.trim() || undefined,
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
    institution.trim() &&
    (degree.trim() || degreeInput.trim()) &&
    fieldOfStudy.trim() &&
    startDate &&
    (isCurrent || endDate);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {editingEducation ? "Edit Education" : "Add Education"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Institution"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              error={!!errors.institution}
              helperText={errors.institution}
              required
              fullWidth
              autoFocus
            />
            <Autocomplete
              freeSolo
              options={DEGREE_OPTIONS}
              value={degree}
              onChange={(_, newValue) => setDegree(newValue || "")}
              onInputChange={(_, newInputValue) =>
                setDegreeInput(newInputValue)
              }
              inputValue={degreeInput}
              onChangeCapture={(e) =>
                setDegreeInput((e.target as HTMLInputElement).value)
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Degree"
                  error={!!errors.degree}
                  helperText={errors.degree || "Select or type a degree"}
                  required
                />
              )}
            />
            <TextField
              label="Field of Study"
              value={fieldOfStudy}
              onChange={(e) => setFieldOfStudy(e.target.value)}
              error={!!errors.fieldOfStudy}
              helperText={errors.fieldOfStudy}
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
              label="Currently studying here"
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
              label="GPA (0-4.0)"
              type="number"
              value={gpa}
              onChange={(e) => setGpa(e.target.value)}
              error={!!errors.gpa}
              helperText={errors.gpa || "Optional - e.g., 3.8"}
              fullWidth
              inputProps={{ min: 0, max: 4.0, step: 0.01 }}
            />
            <TextField
              label="Honors"
              value={honors}
              onChange={(e) => setHonors(e.target.value)}
              fullWidth
              placeholder="e.g., Magna Cum Laude, Dean's List"
            />
            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              multiline
              rows={3}
              placeholder="Additional details about your education"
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
            {submitting ? "Saving..." : editingEducation ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
