import { Box, Typography, Alert } from "@mui/material";
import WorkHistorySelector from "@/features/resumes/components/WorkHistorySelector";

interface ExperienceStepProps {
  selectedBulletIds: string[];
  onSelectionChange: (ids: string[]) => void;
  highlightedBulletId?: string | null;
  expandedWorkHistoryId?: string | null;
  onAiRewrite?: (bulletId: string, originalText: string) => void;
  bulletOverrides?: import("@/features/resumes/components/build-resume/types").BulletOverrideMap;
  workHistory: import("@/services/workHistory").WorkHistoryWithBullets[];
  onWorkHistoryChange: (wh: import("@/services/workHistory").WorkHistoryWithBullets[]) => void;
}

export default function ExperienceStep({
  selectedBulletIds,
  onSelectionChange,
  highlightedBulletId,
  expandedWorkHistoryId,
  onAiRewrite,
  bulletOverrides = {},
  workHistory,
  onWorkHistoryChange,
}: ExperienceStepProps) {
  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary })}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 0.75 }}>
        Work Experience
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Select the roles and specific achievements you want to highlight.
      </Typography>

      <Alert severity={selectedBulletIds.length > 0 ? "info" : "warning"} sx={{ mb: 3 }}>
        {selectedBulletIds.length > 0
          ? `Selected ${selectedBulletIds.length} bullets across your work history.`
          : "Select some achievements from your work history to include."}
      </Alert>

      <WorkHistorySelector
        selectedBulletIds={selectedBulletIds}
        onSelectionChange={onSelectionChange}
        highlightedBulletId={highlightedBulletId}
        expandedWorkHistoryId={expandedWorkHistoryId}
        sectionVisible
        onAiRewrite={onAiRewrite}
        bulletOverrides={bulletOverrides}
        workHistory={workHistory}
        onWorkHistoryChange={onWorkHistoryChange}
      />
    </Box>
  );
}
