import React from "react";
import {
  Box,
  Typography,
  Grid,
  Checkbox,
  FormControlLabel,
  Chip,
  Divider,
} from "@mui/material";
import type { Skill } from "@/services/skills";

interface SelectSkillsStepProps {
  skills: Skill[];
  selectedSkillIds: string[];
  onSelectedSkillIdsChange: (ids: string[]) => void;
}

export const SelectSkillsStep: React.FC<SelectSkillsStepProps> = ({
  skills,
  selectedSkillIds,
  onSelectedSkillIdsChange,
}) => {
  const groupedSkills = skills.reduce(
    (acc, skill) => {
      if (!acc[skill.category]) {
        acc[skill.category] = [];
      }
      acc[skill.category].push(skill);
      return acc;
    },
    {} as Record<string, Skill[]>,
  );

  const handleToggleSkill = (skillId: string) => {
    const nextIds = selectedSkillIds.includes(skillId)
      ? selectedSkillIds.filter((id) => id !== skillId)
      : [...selectedSkillIds, skillId];
    onSelectedSkillIdsChange(nextIds);
  };

  return (
    <Box>
      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 700 }}>
        Select Skills
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Choose the skills you want to highlight on this resume.
      </Typography>

      {Object.entries(groupedSkills).map(([category, categorySkills]) => (
        <Box key={category} sx={{ mb: 4 }}>
          <Typography
            variant="subtitle2"
            color="primary"
            gutterBottom
            sx={{
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            {category}
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={1}>
            {categorySkills.map((skill) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={skill.id}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selectedSkillIds.includes(skill.id)}
                      onChange={() => handleToggleSkill(skill.id)}
                      size="small"
                    />
                  }
                  label={
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography variant="body2">{skill.name}</Typography>
                      <Chip
                        label={skill.proficiency.toLowerCase()}
                        size="small"
                        variant="outlined"
                        sx={{ height: 18, fontSize: "0.65rem" }}
                      />
                    </Box>
                  }
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      ))}

      {skills.length === 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontStyle: "italic" }}
        >
          No skills found in your profile. Add some in the Skills section.
        </Typography>
      )}
    </Box>
  );
};
