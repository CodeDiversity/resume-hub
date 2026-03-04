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
  FormHelperText,
} from "@mui/material";
import type { Skill, CreateSkillDto, UpdateSkillDto } from "@/services/skills";
import { SkillCategory, Proficiency } from "@/services/skills";

interface SkillEditModalProps {
  skill?: Partial<Skill>;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateSkillDto | UpdateSkillDto) => void;
}

const categoryOptions: { value: SkillCategory; label: string }[] = [
  { value: "TECHNICAL", label: "Technical" },
  { value: "SOFT", label: "Soft Skill" },
  { value: "LANGUAGE", label: "Language" },
  { value: "TOOL", label: "Tool" },
];

const proficiencyOptions: { value: Proficiency; label: string }[] = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
  { value: "EXPERT", label: "Expert" },
];

export default function SkillEditModal({
  skill,
  isOpen,
  onClose,
  onSave,
}: SkillEditModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <SkillEditDialog
      key={skill?.id ?? `new-${skill?.name ?? ""}`}
      skill={skill}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

interface SkillEditDialogProps {
  skill?: Partial<Skill>;
  onClose: () => void;
  onSave: (data: CreateSkillDto | UpdateSkillDto) => void;
}

function SkillEditDialog({ skill, onClose, onSave }: SkillEditDialogProps) {
  const [name, setName] = useState(() => skill?.name ?? "");
  const [category, setCategory] = useState<SkillCategory>(
    () => skill?.category ?? "TECHNICAL",
  );
  const [proficiency, setProficiency] = useState<Proficiency>(
    () => skill?.proficiency ?? "INTERMEDIATE",
  );
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!name.trim()) {
      setError("Skill name is required");
      return;
    }

    onSave({
      name: name.trim(),
      category,
      proficiency,
    });
    onClose();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{skill?.id ? "Edit Skill" : "Add Skill"}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            fullWidth
            label="Skill Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            error={!!error}
            helperText={error}
            autoFocus
          />
          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select
              value={category}
              label="Category"
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
            >
              {categoryOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Proficiency</InputLabel>
            <Select
              value={proficiency}
              label="Proficiency"
              onChange={(e) => setProficiency(e.target.value as Proficiency)}
            >
              {proficiencyOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>
              How proficient are you with this skill?
            </FormHelperText>
          </FormControl>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained">
          {skill?.id ? "Save Changes" : "Add Skill"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
