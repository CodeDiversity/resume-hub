import { Box } from '@mui/material';
import TrainingCard from '@/features/training/TrainingCard';
import type { Training } from '@/services/training';

interface TrainingListProps {
  training: Training[];
  onEdit: (training: Training) => void;
  onDelete: (id: string) => void;
}

export default function TrainingList({ training, onEdit, onDelete }: TrainingListProps) {
  if (training.length === 0) {
    return null;
  }

  return (
    <Box>
      {training.map((t) => (
        <TrainingCard
          key={t.id}
          training={t}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </Box>
  );
}
