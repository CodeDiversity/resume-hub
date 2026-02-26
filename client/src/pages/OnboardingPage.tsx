import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Paper } from '@mui/material';
import OnboardingStepper from '../components/onboarding/OnboardingStepper';
import WelcomeStep from '../components/onboarding/WelcomeStep';
import AddBulletStep from '../components/onboarding/AddBulletStep';
import AddJobStep from '../components/onboarding/AddJobStep';
import { useOnboarding } from '../hooks/useOnboarding';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const { setOnboardingCompleted } = useOnboarding();

  // Get user ID from localStorage (set by auth service)
  const getUserId = (): string | null => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      const user = JSON.parse(userStr);
      return user.id || user.userId || null;
    } catch {
      return null;
    }
  };

  const handleSkip = () => {
    const userId = getUserId();
    if (userId) {
      setOnboardingCompleted(userId);
    }
    navigate('/dashboard');
  };

  const handleComplete = () => {
    const userId = getUserId();
    if (userId) {
      setOnboardingCompleted(userId);
    }
    navigate('/dashboard');
  };

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return <WelcomeStep onNext={handleNext} onSkip={handleSkip} />;
      case 1:
        return <AddBulletStep onNext={handleNext} onSkip={handleSkip} />;
      case 2:
        return <AddJobStep onComplete={handleComplete} onSkip={handleSkip} />;
      default:
        return <WelcomeStep onNext={handleNext} onSkip={handleSkip} />;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f5f5f5',
        p: 2,
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: '100%',
          maxWidth: 900,
          minHeight: 600,
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <OnboardingStepper activeStep={activeStep} onSkip={handleSkip}>
          {renderStep()}
        </OnboardingStepper>
      </Paper>
    </Box>
  );
}
