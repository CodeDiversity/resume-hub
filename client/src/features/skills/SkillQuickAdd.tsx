import { useState, type KeyboardEvent } from "react";
import {
  Box,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import type { CreateSkillDto } from "../../services/skills";
import { SkillCategory, Proficiency } from "../../services/skills";

interface SkillQuickAddProps {
  category: SkillCategory;
  onAdd: (data: CreateSkillDto) => void;
}

const proficiencyOptions: { value: Proficiency; label: string }[] = [
  { value: Proficiency.BEGINNER, label: "Beginner" },
  { value: Proficiency.INTERMEDIATE, label: "Intermediate" },
  { value: Proficiency.ADVANCED, label: "Advanced" },
  { value: Proficiency.EXPERT, label: "Expert" },
];

export default function SkillQuickAdd({ category, onAdd }: SkillQuickAddProps) {
  const [name, setName] = useState("");
  const [proficiency, setProficiency] = useState<Proficiency>(
    Proficiency.INTERMEDIATE,
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && name.trim()) {
      onAdd({
        name: name.trim(),
        category,
        proficiency,
      });
      setName("");
      setProficiency(Proficiency.INTERMEDIATE);
    }
  };

  const handleProficiencyChange = (e: { target: { value: string } }) => {
    setProficiency(e.target.value as Proficiency);
  };

  return (
    <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
      <TextField
        fullWidth
        size="small"
        placeholder={`Add ${category.toLowerCase()} skill and press Enter`}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={handleKeyDown}
        sx={{
          "& .MuiOutlinedInput-root": {
            backgroundColor: "background.paper",
          },
        }}
      />
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel>Level</InputLabel>
        <Select
          value={proficiency}
          label="Level"
          onChange={handleProficiencyChange}
        >
          {proficiencyOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}
