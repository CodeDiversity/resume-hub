import { Box, Typography, Alert, Button, Stack } from "@mui/material";
import { SelectProjectsStep } from "@/features/resumes/components/build-resume/steps/SelectProjectsStep";
import type { Project } from "@/services/projects";

interface ProjectsStepProps {
  projects: Project[];
  selectedProjectIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

export default function ProjectsStep({
  projects,
  selectedProjectIds,
  onSelectionChange,
}: ProjectsStepProps) {
  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary })}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 0.75 }}>
        Projects
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Select key projects to showcase your practical experience.
      </Typography>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <Button
          component="a"
          href="/projects"
          target="_blank"
          rel="noreferrer"
          size="small"
          variant="outlined"
        >
          Manage Projects
        </Button>
      </Stack>

      <Alert severity={selectedProjectIds.length > 0 ? "info" : "warning"} sx={{ mb: 3 }}>
        {selectedProjectIds.length > 0
          ? `Selected ${selectedProjectIds.length} projects.`
          : "Select some projects to include on your resume."}
      </Alert>

      <SelectProjectsStep
        projects={projects}
        selectedProjectIds={selectedProjectIds}
        onSelectedProjectIdsChange={onSelectionChange}
      />
    </Box>
  );
}
