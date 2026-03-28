import { Box, Chip, Paper, Stack, Typography } from '@mui/material';

import type { ResumeBuilderStageId } from '@/features/resumes/components/build-resume/types';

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
  const getUpcomingHintId = (stepId: ResumeBuilderStageId) => `workflow-step-${stepId}-hint`;

  return (
    <Paper
      variant="outlined"
      sx={{
        position: { md: 'sticky' },
        top: { md: 88 },
        p: 1.5,
      }}
    >
      <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700, mb: 1.5 }}>
        Workflow
      </Typography>

      <Stack spacing={0.75}>
        {stages.map((stage, index) => {
          const isCurrent = stage.id === currentStep;
          const isCompleted = completedSteps.has(stage.id);
          const isSelectable = isCurrent || isCompleted;
          const hintId = getUpcomingHintId(stage.id);

          return (
            <Box key={stage.id}>
              <Box
                component="button"
                className="workflow-step-control"
                onClick={() => onSelectStep(stage.id)}
                disabled={!isSelectable}
                aria-disabled={!isSelectable ? 'true' : undefined}
                aria-describedby={!isSelectable ? hintId : undefined}
                sx={(theme) => ({
                  width: '100%',
                  border: '1px solid',
                  borderColor: isCurrent ? theme.palette.primary.main : theme.palette.divider,
                  backgroundColor: isCurrent
                    ? theme.palette.semantic?.action?.selected ?? theme.palette.action.selected
                    : theme.palette.background.paper,
                  borderRadius: 1.5,
                  px: 1.25,
                  py: 0.5,
                  textAlign: 'left',
                  cursor: isSelectable ? 'pointer' : 'not-allowed',
                  color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary,
                  '&:hover': isSelectable
                    ? {
                        backgroundColor: theme.palette.semantic?.action?.hover ?? theme.palette.action.hover,
                        borderColor: theme.palette.semantic?.action?.primary ?? theme.palette.primary.main,
                      }
                    : undefined,
                  '&:focus-visible': {
                    outline: `3px solid ${theme.palette.semantic?.action?.focusRing ?? theme.palette.primary.main}`,
                    outlineOffset: 2,
                  },
                  '&:disabled': {
                    backgroundColor: theme.palette.semantic?.action?.disabledFill ?? theme.palette.action.disabledBackground,
                    color: theme.palette.semantic?.action?.disabledText ?? theme.palette.text.disabled,
                    borderColor: theme.palette.divider,
                    opacity: 1,
                  },
                })}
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
              {!isSelectable && (
                <Typography id={hintId} variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                  {`Complete previous steps to unlock ${stage.label}.`}
                </Typography>
              )}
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
