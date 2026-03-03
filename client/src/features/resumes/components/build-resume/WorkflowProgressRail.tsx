import { Box, Chip, Paper, Stack, Typography } from '@mui/material';

import type { ResumeBuilderStageId } from './types';

interface StageOption {
  id: ResumeBuilderStageId;
  label: string;
}

interface WorkflowProgressRailProps {
  stages: StageOption[];
  currentStep: ResumeBuilderStageId;
  completedSteps: Set<ResumeBuilderStageId>;
  selectedBulletCount: number;
  selectedJobCount: number;
  onSelectStep: (step: ResumeBuilderStageId) => void;
}

export default function WorkflowProgressRail({
  stages,
  currentStep,
  completedSteps,
  selectedBulletCount,
  selectedJobCount,
  onSelectStep,
}: WorkflowProgressRailProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        position: { md: 'sticky' },
        top: { md: 88 },
        p: 2,
      }}
    >
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
        Workflow
      </Typography>

      <Stack spacing={1.25}>
        {stages.map((stage, index) => {
          const isCurrent = stage.id === currentStep;
          const isCompleted = completedSteps.has(stage.id);
          const isSelectable = isCurrent || isCompleted;

          return (
            <Box
              key={stage.id}
              component="button"
              onClick={() => onSelectStep(stage.id)}
              disabled={!isSelectable}
              sx={{
                border: '1px solid',
                borderColor: isCurrent ? 'primary.main' : 'divider',
                backgroundColor: isCurrent ? 'primary.50' : 'background.paper',
                borderRadius: 1.5,
                px: 1.25,
                py: 1,
                textAlign: 'left',
                cursor: isSelectable ? 'pointer' : 'not-allowed',
                opacity: isSelectable ? 1 : 0.65,
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Step {index + 1}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {stage.label}
              </Typography>
              <Typography variant="caption" color={isCurrent ? 'primary.main' : 'text.secondary'}>
                {isCurrent ? 'Current' : isCompleted ? 'Completed' : 'Upcoming'}
              </Typography>
            </Box>
          );
        })}
      </Stack>

      <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
        <Chip label={`${selectedBulletCount} bullets`} size="small" />
        <Chip label={`${selectedJobCount} jobs`} size="small" />
      </Stack>
    </Paper>
  );
}
