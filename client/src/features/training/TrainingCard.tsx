import { Card, CardContent, Typography, Box, IconButton, Chip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import type { Training } from '../../services/training';

interface TrainingCardProps {
  training: Training;
  onEdit: (training: Training) => void;
  onDelete: (id: string) => void;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return 'Present';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function TrainingCard({ training, onEdit, onDelete }: TrainingCardProps) {
  const dateRange = `${formatDate(training.startDate)} - ${formatDate(training.endDate)}`;

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent sx={{ pb: '16px !important' }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box flex={1}>
            <Typography variant="h6" component="h3" gutterBottom>
              {training.courseName}
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              {training.provider}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {dateRange}
            </Typography>
            {training.credential && (
              <Box sx={{ mt: 1 }}>
                <Chip
                  label={`Credential: ${training.credential}`}
                  size="small"
                  variant="outlined"
                />
              </Box>
            )}
            {training.description && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                {training.description}
              </Typography>
            )}
          </Box>
          <Box>
            <IconButton
              size="small"
              onClick={() => onEdit(training)}
              aria-label="Edit training"
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => onDelete(training.id)}
              aria-label="Delete training"
              color="error"
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
