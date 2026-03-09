import React, { useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  Checkbox,
  FormControlLabel,
  Chip,
  Divider,
  Button,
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

  // Compute per-category selected counts for button labels
  const categoryStats = useMemo(() => {
    const stats: Record<string, { total: number; selected: number }> = {};
    for (const [category, categorySkills] of Object.entries(groupedSkills)) {
      const selectedCount = categorySkills.filter((s) =>
        selectedSkillIds.includes(s.id)
      ).length;
      stats[category] = {
        total: categorySkills.length,
        selected: selectedCount,
      };
    }
    return stats;
  }, [groupedSkills, selectedSkillIds]);

  const handleSelectAllCategory = (category: string) => {
    const categorySkillIds = groupedSkills[category]?.map((s) => s.id) || [];
    const existingSelected = categorySkillIds.filter((id) =>
      selectedSkillIds.includes(id)
    );

    let nextIds: string[];
    if (existingSelected.length === 0) {
      // No skills selected in category - select all
      nextIds = [...new Set([...selectedSkillIds, ...categorySkillIds])];
    } else if (existingSelected.length === categorySkillIds.length) {
      // All selected - deselect all in category
      nextIds = selectedSkillIds.filter((id) => !categorySkillIds.includes(id));
    } else {
      // Some selected - select remaining to get all
      const remainingIds = categorySkillIds.filter(
        (id) => !selectedSkillIds.includes(id)
      );
      nextIds = [...new Set([...selectedSkillIds, ...remainingIds])];
    }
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
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Typography
              variant="subtitle2"
              color="primary"
              sx={{
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              {category}
            </Typography>
            <Button
              size="small"
              variant="text"
              onClick={() => handleSelectAllCategory(category)}
              sx={{ textTransform: "none", fontSize: "0.75rem" }}
            >
              {categoryStats[category]?.selected === categoryStats[category]?.total
                ? "All Selected"
                : `Select All (${(categoryStats[category]?.total || 0) - (categoryStats[category]?.selected || 0)})`}
            </Button>
          </Box>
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
