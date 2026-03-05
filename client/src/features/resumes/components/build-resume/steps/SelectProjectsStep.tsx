import React from "react";
import {
  Box,
  Typography,
  Grid,
  Checkbox,
  FormControlLabel,
  Paper,
} from "@mui/material";
import type { Project } from "@/services/projects";
import { formatDate } from "@/utils/dateFormatter";

interface SelectProjectsStepProps {
  projects: Project[];
  selectedProjectIds: string[];
  onSelectedProjectIdsChange: (ids: string[]) => void;
}

export const SelectProjectsStep: React.FC<SelectProjectsStepProps> = ({
  projects,
  selectedProjectIds,
  onSelectedProjectIdsChange,
}) => {
  const handleToggleProject = (projectId: string) => {
    const nextIds = selectedProjectIds.includes(projectId)
      ? selectedProjectIds.filter((id) => id !== projectId)
      : [...selectedProjectIds, projectId];
    onSelectedProjectIdsChange(nextIds);
  };

  return (
    <Box>
      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 700 }}>
        Select Projects
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Choose the projects you want to include on this resume.
      </Typography>

      <Grid container spacing={2}>
        {projects.map((project) => (
          <Grid size={{ xs: 12 }} key={project.id}>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: selectedProjectIds.includes(project.id)
                  ? "action.selected"
                  : "background.paper",
                borderColor: selectedProjectIds.includes(project.id)
                  ? "primary.main"
                  : "divider",
              }}
            >
              <FormControlLabel
                sx={{ width: "100%", m: 0 }}
                control={
                  <Checkbox
                    checked={selectedProjectIds.includes(project.id)}
                    onChange={() => handleToggleProject(project.id)}
                  />
                }
                label={
                  <Box sx={{ ml: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {project.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(project.startDate)} -{" "}
                      {project.endDate
                        ? formatDate(project.endDate)
                        : "Present"}
                    </Typography>
                    {project.description && (
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {project.description}
                      </Typography>
                    )}
                  </Box>
                }
              />
            </Paper>
          </Grid>
        ))}
      </Grid>

      {projects.length === 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontStyle: "italic" }}
        >
          No projects found in your profile. Add some in the Projects section.
        </Typography>
      )}
    </Box>
  );
};
