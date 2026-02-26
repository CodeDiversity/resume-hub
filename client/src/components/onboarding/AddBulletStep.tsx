import { Box, Typography } from '@mui/material';
import BulletForm from '../../features/bullets/components/BulletForm';
import { createBullet } from '../../services/bullets';
import type { CreateBulletDto } from '../../services/bullets';

interface AddBulletStepProps {
  onNext: () => void;
  onSkip: () => void;
}

export default function AddBulletStep({ onNext, onSkip }: AddBulletStepProps) {
  const handleSubmit = async (data: CreateBulletDto) => {
    await createBullet(data);
    onNext();
  };

  const handleClose = () => {
    // Treat close as skipping or completing
    onNext();
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 600, mb: 1 }}>
        Create Your First Bullet
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 600 }}>
        Bullets are the building blocks of your resume. Each bullet describes an
        accomplishment, skill, or responsibility. Start with one that showcases
        something you're proud of!
      </Typography>

      <BulletForm
        open={true}
        onClose={handleClose}
        onSubmit={handleSubmit}
      />

      <Box sx={{ mt: 2, textAlign: 'center' }}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
          onClick={onSkip}
        >
          Skip this step
        </Typography>
      </Box>
    </Box>
  );
}
