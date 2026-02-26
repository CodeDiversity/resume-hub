import { Box, Stepper, Step, StepLabel, Button, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface OnboardingStepperProps {
  activeStep: number;
  onSkip: () => void;
  children: ReactNode;
}

const STEPS = [
  'Welcome',
  'Add Your First Bullet',
  'Add Your First Job',
];

export default function OnboardingStepper({
  activeStep,
  onSkip,
  children,
}: OnboardingStepperProps) {
  return (
    <Box sx={{ width: '100%', maxWidth: 800, mx: 'auto', p: 3 }}>
      {/* Header with skip button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="text" onClick={onSkip} color="inherit">
          Skip
        </Button>
      </Box>

      {/* Stepper */}
      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
        {STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Current step indicator */}
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mb: 3 }}>
        Step {activeStep + 1} of {STEPS.length}
      </Typography>

      {/* Step content */}
      <Box sx={{ minHeight: 300 }}>{children}</Box>
    </Box>
  );
}
