import { Button, Paper, Stack, Typography } from '@mui/material';

interface StepFooterActionsProps {
  disableBack: boolean;
  disableNext: boolean;
  modalNavigationLocked?: boolean;
  onBack: () => void;
  onNext: () => void;
}

export default function StepFooterActions({
  disableBack,
  disableNext,
  modalNavigationLocked = false,
  onBack,
  onNext,
}: StepFooterActionsProps) {
  const backHintId = 'step-footer-back-disabled-hint';
  const nextHintId = 'step-footer-next-disabled-hint';

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack
        direction={{ xs: 'column-reverse', sm: 'row' }}
        spacing={1.5}
        justifyContent="space-between"
      >
        <Stack spacing={0.5}>
          <Button
            className="workflow-footer-back"
            variant="outlined"
            onClick={onBack}
            disabled={disableBack}
            aria-disabled={disableBack ? 'true' : undefined}
            aria-describedby={disableBack ? backHintId : undefined}
          >
            Back
          </Button>
          {disableBack && (
            <Typography id={backHintId} variant="caption" color="text.secondary">
              {modalNavigationLocked
                ? 'Back is unavailable while bullet creation is open.'
                : 'Back is unavailable on the first step.'}
            </Typography>
          )}
        </Stack>
        <Stack spacing={0.5} alignItems={{ xs: 'flex-start', sm: 'flex-end' }}>
          <Button
            className="workflow-footer-next"
            variant="contained"
            onClick={onNext}
            disabled={disableNext}
            aria-disabled={disableNext ? 'true' : undefined}
            aria-describedby={disableNext ? nextHintId : undefined}
          >
            Next
          </Button>
          {disableNext && (
            <Typography id={nextHintId} variant="caption" color="text.secondary">
              {modalNavigationLocked
                ? 'Next is unavailable while bullet creation is open.'
                : 'Next is unavailable on the final step.'}
            </Typography>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
