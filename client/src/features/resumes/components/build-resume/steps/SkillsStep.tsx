import { Box, Typography, Alert, Button, Stack } from "@mui/material";
import { SelectSkillsStep } from "@/features/resumes/components/build-resume/steps/SelectSkillsStep";
import type { Skill } from "@/services/skills";

interface SkillsStepProps {
  skills: Skill[];
  selectedSkillIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

export default function SkillsStep({
  skills,
  selectedSkillIds,
  onSelectionChange,
}: SkillsStepProps) {
  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary })}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 0.75 }}>
        Skills
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Highlight your core competencies and technical expertise.
      </Typography>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <Button
          component="a"
          href="/skills"
          target="_blank"
          rel="noreferrer"
          size="small"
          variant="outlined"
        >
          Manage Skills
        </Button>
      </Stack>

      <Alert severity={selectedSkillIds.length > 0 ? "info" : "warning"} sx={{ mb: 3 }}>
        {selectedSkillIds.length > 0
          ? `Selected ${selectedSkillIds.length} skills across various categories.`
          : "Select some skills to showcase your expertise."}
      </Alert>

      <SelectSkillsStep
        skills={skills}
        selectedSkillIds={selectedSkillIds}
        onSelectedSkillIdsChange={onSelectionChange}
      />
    </Box>
  );
}
