import { Box, Typography, Alert } from "@mui/material";
import OrganizeSectionsStep from "@/features/resumes/components/build-resume/steps/OrganizeSectionsStep";
import type { ResumeSectionNode } from "@/features/resumes/components/build-resume/types";
import type { WorkHistoryWithBullets } from "@/services/workHistory";

interface EducationStepProps {
  sections: ResumeSectionNode[];
  selectedWorkHistoryBulletIds: string[];
  onSectionsChange: (sections: ResumeSectionNode[]) => void;
  onSelectedWorkHistoryBulletIdsChange: (ids: string[]) => void;
  workHistory?: WorkHistoryWithBullets[];
}

export default function EducationStep({
  sections,
  selectedWorkHistoryBulletIds,
  onSectionsChange,
  onSelectedWorkHistoryBulletIdsChange,
  workHistory,
}: EducationStepProps) {
  const visibleSectionCount = sections.filter((section) => section.visible !== false).length;

  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary })}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 0.75 }}>
        Organize & Refine
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Finalize section order and visibility for your document.
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        {visibleSectionCount} sections will be visible in the final export.
      </Alert>

      <OrganizeSectionsStep
        sections={sections}
        selectedWorkHistoryBulletIds={selectedWorkHistoryBulletIds}
        onSectionsChange={onSectionsChange}
        onSelectedWorkHistoryBulletIdsChange={onSelectedWorkHistoryBulletIdsChange}
        workHistory={workHistory}
      />
    </Box>
  );
}
