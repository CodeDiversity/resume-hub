import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Button,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import {
  getTraining,
  createTraining,
  updateTraining,
  deleteTraining,
} from '@/services/training';
import type { Training, CreateTrainingDto } from '@/services/training';
import TrainingList from '@/features/training/TrainingList';
import TrainingForm from '@/features/training/TrainingForm';

export default function TrainingPage() {
  const [training, setTraining] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTraining, setEditingTraining] = useState<Training | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchTraining = useCallback(async () => {
    try {
      setError(null);
      const data = await getTraining();
      setTraining(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load training');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTraining();
  }, [fetchTraining]);

  const handleAdd = () => {
    setEditingTraining(null);
    setFormError(null);
    setFormOpen(true);
  };

  const handleEdit = (t: Training) => {
    setEditingTraining(t);
    setFormError(null);
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this training entry?')) {
      return;
    }

    try {
      await deleteTraining(id);
      setTraining(training.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete training');
    }
  };

  const handleFormSubmit = async (data: CreateTrainingDto) => {
    try {
      setFormError(null);
      if (editingTraining) {
        const updated = await updateTraining(editingTraining.id, data);
        setTraining(training.map((t) => (t.id === editingTraining.id ? updated : t)));
      } else {
        const created = await createTraining(data);
        setTraining([created, ...training]);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save training');
      throw err;
    }
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingTraining(null);
    setFormError(null);
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Training
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
        >
          Add Training
        </Button>
      </Box>

      {training.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4, mb: 2 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No training entries yet
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Add your training and certifications to showcase your professional development
          </Typography>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <TrainingList
        training={training}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <TrainingForm
        open={formOpen}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        editingTraining={editingTraining}
        error={formError || undefined}
      />
    </Container>
  );
}
