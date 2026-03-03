import { Button, Paper, Stack } from '@mui/material';

interface StepFooterActionsProps {
  disableBack: boolean;
  disableNext: boolean;
  onBack: () => void;
  onNext: () => void;
}

export default function StepFooterActions({
  disableBack,
  disableNext,
  onBack,
  onNext,
}: StepFooterActionsProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack
        direction={{ xs: 'column-reverse', sm: 'row' }}
        spacing={1.5}
        justifyContent="space-between"
      >
        <Button variant="outlined" onClick={onBack} disabled={disableBack}>
          Back
        </Button>
        <Button variant="contained" onClick={onNext} disabled={disableNext}>
          Next
        </Button>
      </Stack>
    </Paper>
  );
}
